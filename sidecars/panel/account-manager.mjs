// Local manual multi-account switcher backed by OS keychain and AES-256-GCM vault.
// Compliance invariants:
// 1. Zero direct OAuth/API network requests from this plugin.
// 2. Manual user-triggered switches only (never auto-rotates on quota/errors).
// 3. Preserves native Antigravity credential JSON verbatim; zero raw tokens/emails in public DTOs.
import { spawn } from 'node:child_process';
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { chmod, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { delimiter, join } from 'node:path';
import {
  createOsKeychainAdapter,
  validateWindowsCredentialSize,
} from './account-keychain.mjs';
import { maskAccountEmail } from './quota-snapshots.mjs';

const VAULT_SCHEMA = 1;
const VAULT_ALG = 'aes-256-gcm';
const VAULT_AAD = Buffer.from('antigravity-pulse:accounts-vault:v1', 'utf8');
const MAX_ACCOUNTS = 16;
const MAX_DISMISSED = 64;
const MAX_PASTE_CHARS = 2048;
const DEFAULT_LOGIN_URL_TIMEOUT_MS = 10_000;
const DEFAULT_PASTE_WAIT_MS = 10_000;
const DEFAULT_LOGIN_TTL_MS = 5 * 60 * 1000;

const ACCOUNT_ID_RE = /^[a-f0-9]{16}$/;
const FLOW_ID_RE = /^[a-f0-9-]{8,64}$/i;
// Strips SGR/CSI ANSI escape sequences before matching OAuth URLs printed by agy CLI.
const ANSI_RE = /\x1b\[[0-9;?]*[ -/]*[@-~]/g;

const sha256Hex = value => createHash('sha256').update(value, 'utf8').digest('hex');

function makeCodedError(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}

function cleanSingleLine(value, max = 256) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, max);
}

function decodeJwtPayload(jwt) {
  if (typeof jwt !== 'string') return null;
  const parts = jwt.split('.');
  if (parts.length !== 3 || !parts[1]) return null;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const parsed = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function parseCredentialIdentity(rawJson) {
  if (typeof rawJson !== 'string' || !rawJson.trim()) return null;
  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const token = parsed.token && typeof parsed.token === 'object' && !Array.isArray(parsed.token)
    ? parsed.token
    : null;
  const accessToken = typeof token?.access_token === 'string' ? token.access_token.trim() : '';
  const refreshToken = typeof token?.refresh_token === 'string' ? token.refresh_token.trim() : '';
  if (!accessToken && !refreshToken) return null;

  const claims = decodeJwtPayload(parsed.id_token);
  const sub = cleanSingleLine(claims?.sub, 128) || null;
  const emailRaw = cleanSingleLine(claims?.email || parsed.id_token_email, 256) || null;
  const nameRaw = cleanSingleLine(claims?.name, 128) || null;
  const emailLower = emailRaw ? emailRaw.toLowerCase() : null;

  let idSource;
  if (sub) idSource = `sub:${sub}`;
  else if (emailLower) idSource = `email:${emailLower}`;
  else if (refreshToken) idSource = `rt:${refreshToken}`;
  else idSource = `at:${accessToken}`;

  const id = sha256Hex(idSource).slice(0, 16);
  const emailHash = emailRaw ? sha256Hex(emailRaw) : null;
  const emailLowerHash = emailLower ? sha256Hex(emailLower) : null;
  const maskedLabel = maskAccountEmail(emailRaw)
    || (nameRaw ? `${[...nameRaw][0] || '*'}***` : `Account ${id.slice(0, 6)}`);

  return {
    id,
    sub,
    emailHash,
    emailLowerHash,
    maskedLabel,
  };
}

export function encryptVaultPayload(payload, key) {
  if (!Buffer.isBuffer(key) || key.length !== 32) {
    throw makeCodedError('INVALID_VAULT_KEY', 'Vault encryption key must be 32 bytes');
  }
  const iv = randomBytes(12);
  const cipher = createCipheriv(VAULT_ALG, key, iv);
  cipher.setAAD(VAULT_AAD);
  const plaintext = Buffer.from(JSON.stringify(payload), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    schema: VAULT_SCHEMA,
    alg: VAULT_ALG,
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    ciphertext: encrypted.toString('base64'),
  };
}

export function decryptVaultPayload(envelope, key) {
  if (!Buffer.isBuffer(key) || key.length !== 32) {
    throw makeCodedError('INVALID_VAULT_KEY', 'Vault encryption key must be 32 bytes');
  }
  if (!envelope || typeof envelope !== 'object' || envelope.schema !== VAULT_SCHEMA || envelope.alg !== VAULT_ALG) {
    throw makeCodedError('VAULT_CORRUPT', 'Unsupported encrypted vault envelope');
  }
  const iv = Buffer.from(String(envelope.iv || ''), 'base64');
  const tag = Buffer.from(String(envelope.tag || ''), 'base64');
  const ciphertext = Buffer.from(String(envelope.ciphertext || ''), 'base64');
  if (iv.length !== 12 || tag.length !== 16) {
    throw makeCodedError('VAULT_CORRUPT', 'Malformed encrypted vault parameters');
  }
  const decipher = createDecipheriv(VAULT_ALG, key, iv);
  decipher.setAAD(VAULT_AAD);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
  const parsed = JSON.parse(plaintext);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw makeCodedError('VAULT_CORRUPT', 'Decrypted vault root is not an object');
  }
  return parsed;
}

export function extractOAuthUrl(text) {
  if (typeof text !== 'string' || !text) return null;
  const clean = text.replace(ANSI_RE, '');
  const match = clean.match(/https:\/\/accounts\.google\.com\/[^\s"'<>)\]]+/);
  if (!match) return null;
  try {
    const parsed = new URL(match[0]);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'accounts.google.com') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function resolveAgyCli({
  platform = process.platform,
  home = homedir(),
  env = process.env,
  existsSyncImpl = existsSync,
} = {}) {
  if (typeof env?.ANTIGRAVITY_CLI_EXE === 'string' && env.ANTIGRAVITY_CLI_EXE.trim()) {
    const explicit = env.ANTIGRAVITY_CLI_EXE.trim();
    if (existsSyncImpl(explicit)) return explicit;
  }
  const names = platform === 'win32' ? ['agy.exe', 'agy.cmd'] : ['agy'];
  const pathDirs = String(env?.PATH || env?.Path || '').split(delimiter).filter(Boolean);
  const extraDirs = platform === 'win32'
    ? [
        join(env?.LOCALAPPDATA || join(home, 'AppData', 'Local'), 'Programs', 'antigravity', 'resources', 'bin'),
        join(home, '.local', 'bin'),
      ]
    : [
        join(home, '.local', 'bin'),
        '/opt/homebrew/bin',
        '/usr/local/bin',
        join(home, '.antigravity', 'bin'),
        ...(platform === 'darwin' ? ['/Applications/Antigravity.app/Contents/Resources/bin'] : []),
      ];
  const seen = new Set();
  for (const dir of [...pathDirs, ...extraDirs]) {
    if (!dir || seen.has(dir)) continue;
    seen.add(dir);
    for (const name of names) {
      const candidate = join(dir, name);
      try {
        if (existsSyncImpl(candidate)) return candidate;
      } catch {}
    }
  }
  return null;
}

function buildSanitizedLoginEnv(env = process.env) {
  const clean = {};
  for (const [key, value] of Object.entries(env || {})) {
    if (value === undefined) continue;
    const upper = key.toUpperCase();
    // Strip SSH/host overrides so agy writes directly to the local OS keychain.
    if (
      upper === 'ELECTRON_RUN_AS_NODE' ||
      upper.startsWith('ANTIGRAVITY_') ||
      upper === 'SSH_CONNECTION' ||
      upper === 'SSH_CLIENT' ||
      upper === 'SSH_TTY'
    ) continue;
    clean[key] = value;
  }
  return clean;
}

function emptyVault() {
  return {
    accounts: [],
    loginStash: null,
    dismissed: [],
    switchIncomplete: false,
    lastSwitchedTo: null,
    lastSwitchedAt: null,
  };
}

function normalizeVault(raw) {
  const base = emptyVault();
  if (!raw || typeof raw !== 'object') return base;
  if (Array.isArray(raw.accounts)) {
    for (const item of raw.accounts) {
      if (!item || typeof item !== 'object') continue;
      if (typeof item.id !== 'string' || !ACCOUNT_ID_RE.test(item.id)) continue;
      if (typeof item.rawCredential !== 'string' || !item.rawCredential) continue;
      base.accounts.push({
        id: item.id,
        sub: typeof item.sub === 'string' && item.sub ? item.sub : null,
        emailHash: typeof item.emailHash === 'string' && item.emailHash ? item.emailHash : null,
        emailLowerHash: typeof item.emailLowerHash === 'string' && item.emailLowerHash ? item.emailLowerHash : null,
        maskedLabel: cleanSingleLine(item.maskedLabel, 80) || `Account ${item.id.slice(0, 6)}`,
        addedAt: typeof item.addedAt === 'string' ? item.addedAt : new Date().toISOString(),
        updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
        rawCredential: item.rawCredential,
      });
      if (base.accounts.length >= MAX_ACCOUNTS) break;
    }
  }
  if (
    raw.loginStash &&
    typeof raw.loginStash === 'object' &&
    typeof raw.loginStash.rawCredential === 'string' &&
    raw.loginStash.rawCredential
  ) {
    const parsed = parseCredentialIdentity(raw.loginStash.rawCredential);
    if (parsed) {
      base.loginStash = {
        id: parsed.id,
        sub: parsed.sub,
        emailHash: parsed.emailHash,
        emailLowerHash: parsed.emailLowerHash,
        maskedLabel: parsed.maskedLabel,
        capturedAt: typeof raw.loginStash.capturedAt === 'string' ? raw.loginStash.capturedAt : new Date().toISOString(),
        rawCredential: raw.loginStash.rawCredential,
      };
    }
  }
  if (Array.isArray(raw.dismissed)) {
    for (const item of raw.dismissed) {
      if (!item || typeof item !== 'object') continue;
      if (typeof item.id !== 'string' || !ACCOUNT_ID_RE.test(item.id)) continue;
      base.dismissed.push({
        id: item.id,
        emailLowerHash: typeof item.emailLowerHash === 'string' ? item.emailLowerHash : null,
        dismissedAt: typeof item.dismissedAt === 'string' ? item.dismissedAt : new Date().toISOString(),
      });
      if (base.dismissed.length >= MAX_DISMISSED) break;
    }
  }
  base.switchIncomplete = raw.switchIncomplete === true;
  base.lastSwitchedTo = typeof raw.lastSwitchedTo === 'string' && ACCOUNT_ID_RE.test(raw.lastSwitchedTo) ? raw.lastSwitchedTo : null;
  base.lastSwitchedAt = typeof raw.lastSwitchedAt === 'string' ? raw.lastSwitchedAt : null;
  return base;
}

function matchesIdentity(entry, identity) {
  if (!entry || !identity) return false;
  if (entry.id === identity.id) return true;
  if (entry.sub && identity.sub && entry.sub === identity.sub) return true;
  if (entry.emailLowerHash && identity.emailLowerHash && entry.emailLowerHash === identity.emailLowerHash) return true;
  return false;
}

function credentialsEquivalent(a, b) {
  if (a === b) return true;
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  return a.trim() === b.trim();
}

export class AccountManager {
  constructor({
    dataDir,
    profileDir = null,
    home = homedir(),
    platform = process.platform,
    env = process.env,
    keychain = null,
    quotaSnapshots = null,
    owns = () => true,
    relaunch = null,
    spawnImpl = spawn,
    existsSyncImpl = existsSync,
    now = () => Date.now(),
    loginUrlTimeoutMs = DEFAULT_LOGIN_URL_TIMEOUT_MS,
    pasteWaitMs = DEFAULT_PASTE_WAIT_MS,
    loginTtlMs = DEFAULT_LOGIN_TTL_MS,
  } = {}) {
    this.dataDir = dataDir;
    this.vaultDir = join(dataDir, 'accounts');
    this.vaultFile = join(this.vaultDir, 'accounts-vault-v1.json');
    this.home = home;
    this.platform = platform;
    this.env = env;
    this.keychain = keychain || createOsKeychainAdapter({ platform, home, env, profileDir });
    this.quotaSnapshots = quotaSnapshots;
    this.owns = () => owns() === true;
    this.relaunch = relaunch;
    this.spawnImpl = spawnImpl;
    this.existsSyncImpl = existsSyncImpl;
    this.now = now;
    this.loginUrlTimeoutMs = loginUrlTimeoutMs;
    this.pasteWaitMs = pasteWaitMs;
    this.loginTtlMs = loginTtlMs;

    this.opQueue = Promise.resolve();
    this.restartRequired = false;
    this.activeLogin = null;
    this.lastLoginOutcome = null;
    this.disposed = false;
  }

  enqueue(fn) {
    const run = this.opQueue.catch(() => {}).then(fn);
    this.opQueue = run.catch(() => {});
    return run;
  }

  resolveCli() {
    return resolveAgyCli({
      platform: this.platform,
      home: this.home,
      env: this.env,
      existsSyncImpl: this.existsSyncImpl,
    });
  }

  async readVault() {
    let rawText;
    try {
      rawText = await readFile(this.vaultFile, 'utf8');
    } catch (err) {
      if (err?.code === 'ENOENT') return emptyVault();
      throw err;
    }
    const key = await this.keychain.readOrCreateVaultKey();
    const envelope = JSON.parse(rawText);
    return normalizeVault(decryptVaultPayload(envelope, key));
  }

  async writeVault(vault) {
    if (!this.owns()) throw makeCodedError('NOT_OWNER', 'Sidecar ownership changed');
    const key = await this.keychain.readOrCreateVaultKey();
    const envelope = encryptVaultPayload(normalizeVault(vault), key);
    await mkdir(this.vaultDir, { recursive: true, mode: 0o700 });
    if (this.platform !== 'win32') await chmod(this.vaultDir, 0o700).catch(() => {});
    const tmp = `${this.vaultFile}.${randomUUID()}.tmp`;
    const payload = JSON.stringify(envelope);
    try {
      await writeFile(tmp, payload, { encoding: 'utf8', mode: 0o600 });
      if (this.platform !== 'win32') await chmod(tmp, 0o600).catch(() => {});
      await rename(tmp, this.vaultFile);
    } catch (err) {
      await unlink(tmp).catch(() => {});
      throw err;
    }
  }

  async loadQuotaSnapshotIndex() {
    const byShortId = new Map();
    if (!this.quotaSnapshots || typeof this.quotaSnapshots.list !== 'function') return byShortId;
    try {
      const items = await this.quotaSnapshots.list();
      for (const item of items || []) {
        if (item?.id) byShortId.set(item.id, item);
      }
    } catch {}
    return byShortId;
  }

  findQuotaSnapshot(index, entry) {
    for (const hash of [entry?.emailHash, entry?.emailLowerHash]) {
      if (!hash) continue;
      const hit = index.get(hash.slice(0, 12));
      if (hit) return hit;
    }
    return null;
  }

  formatActiveLogin() {
    if (!this.activeLogin) return null;
    const { flowId, status, authUrl, error, startedAt } = this.activeLogin;
    return { flowId, status, authUrl, error, startedAt };
  }

  async buildStatus() {
    const cliAvailable = Boolean(this.resolveCli());
    if (!this.keychain?.supported) {
      return {
        ok: true,
        supported: false,
        unavailableReason: 'keychain-unsupported',
        platform: this.platform,
        cliAvailable,
        currentAccountId: null,
        restartRequired: this.restartRequired,
        switchIncomplete: false,
        accounts: [],
        uncollectedLogin: null,
        stashedLogin: null,
        activeLogin: this.formatActiveLogin(),
        lastLoginOutcome: this.lastLoginOutcome,
      };
    }

    let liveRaw = null;
    let vault = emptyVault();
    try {
      liveRaw = await this.keychain.readAntigravityCredential();
      vault = await this.readVault();
    } catch (err) {
      const code = err?.code || 'KEYCHAIN_ERROR';
      if (code === 'KEYCHAIN_UNAVAILABLE' || code === 'KEYCHAIN_UNSUPPORTED') {
        return {
          ok: true,
          supported: false,
          unavailableReason: code.toLowerCase(),
          platform: this.platform,
          cliAvailable,
          currentAccountId: null,
          restartRequired: this.restartRequired,
          switchIncomplete: false,
          accounts: [],
          uncollectedLogin: null,
          stashedLogin: null,
          activeLogin: this.formatActiveLogin(),
          lastLoginOutcome: this.lastLoginOutcome,
        };
      }
      throw err;
    }

    const liveIdentity = liveRaw ? parseCredentialIdentity(liveRaw) : null;
    const quotaIndex = await this.loadQuotaSnapshotIndex();
    let currentAccountId = null;

    const accounts = vault.accounts.map(entry => {
      const active = Boolean(liveIdentity && matchesIdentity(entry, liveIdentity));
      if (active) currentAccountId = entry.id;
      const snap = this.findQuotaSnapshot(quotaIndex, entry);
      return {
        id: entry.id,
        maskedLabel: entry.maskedLabel,
        active,
        addedAt: entry.addedAt,
        updatedAt: entry.updatedAt,
        planTag: snap?.planTag || null,
        quotaUpdatedAt: snap?.quotaUpdatedAt || null,
        groups: Array.isArray(snap?.groups) ? snap.groups : [],
      };
    });
    accounts.sort((a, b) => (a.active ? -1 : b.active ? 1 : Date.parse(b.updatedAt) - Date.parse(a.updatedAt)));

    let uncollectedLogin = null;
    if (liveIdentity && !currentAccountId) {
      const dismissed = vault.dismissed.some(d => d.id === liveIdentity.id || (d.emailLowerHash && d.emailLowerHash === liveIdentity.emailLowerHash));
      if (!dismissed) {
        const snap = this.findQuotaSnapshot(quotaIndex, liveIdentity);
        uncollectedLogin = {
          id: liveIdentity.id,
          maskedLabel: liveIdentity.maskedLabel,
          planTag: snap?.planTag || null,
        };
      }
    }

    const stashedLogin = vault.loginStash
      ? {
          id: vault.loginStash.id,
          maskedLabel: vault.loginStash.maskedLabel,
          capturedAt: vault.loginStash.capturedAt,
        }
      : null;

    return {
      ok: true,
      supported: true,
      unavailableReason: null,
      platform: this.platform,
      cliAvailable,
      currentAccountId,
      restartRequired: this.restartRequired,
      switchIncomplete: vault.switchIncomplete,
      accounts,
      uncollectedLogin,
      stashedLogin,
      activeLogin: this.formatActiveLogin(),
      lastLoginOutcome: this.lastLoginOutcome,
    };
  }

  getStatus() {
    return this.buildStatus();
  }

  upsertAccountInVault(vault, rawCredential, identity) {
    const nowIso = new Date(this.now()).toISOString();
    vault.dismissed = vault.dismissed.filter(
      d => d.id !== identity.id && (!identity.emailLowerHash || d.emailLowerHash !== identity.emailLowerHash),
    );
    const existing = vault.accounts.find(a => matchesIdentity(a, identity));
    if (existing) {
      existing.sub = identity.sub || existing.sub;
      existing.emailHash = identity.emailHash || existing.emailHash;
      existing.emailLowerHash = identity.emailLowerHash || existing.emailLowerHash;
      existing.maskedLabel = identity.maskedLabel || existing.maskedLabel;
      existing.updatedAt = nowIso;
      existing.rawCredential = rawCredential;
    } else {
      if (vault.accounts.length >= MAX_ACCOUNTS) {
        throw makeCodedError('ACCOUNT_LIMIT_REACHED', `Maximum of ${MAX_ACCOUNTS} saved accounts reached`);
      }
      vault.accounts.push({
        id: identity.id,
        sub: identity.sub,
        emailHash: identity.emailHash,
        emailLowerHash: identity.emailLowerHash,
        maskedLabel: identity.maskedLabel,
        addedAt: nowIso,
        updatedAt: nowIso,
        rawCredential,
      });
    }
    if (vault.loginStash && matchesIdentity(vault.loginStash, identity)) {
      vault.loginStash = null;
    }
  }

  captureLiveIntoVault(vault, liveRaw) {
    if (!liveRaw) return null;
    const identity = parseCredentialIdentity(liveRaw);
    if (!identity) return null;
    const existing = vault.accounts.find(a => matchesIdentity(a, identity));
    if (existing) {
      existing.rawCredential = liveRaw;
      existing.updatedAt = new Date(this.now()).toISOString();
      if (identity.maskedLabel) existing.maskedLabel = identity.maskedLabel;
      return identity;
    }
    vault.loginStash = {
      id: identity.id,
      sub: identity.sub,
      emailHash: identity.emailHash,
      emailLowerHash: identity.emailLowerHash,
      maskedLabel: identity.maskedLabel,
      capturedAt: new Date(this.now()).toISOString(),
      rawCredential: liveRaw,
    };
    return identity;
  }

  importCurrent() {
    return this.enqueue(async () => {
      if (!this.keychain?.supported) return { ok: false, code: 'KEYCHAIN_UNSUPPORTED', error: 'OS keychain unsupported' };
      const liveRaw = await this.keychain.readAntigravityCredential();
      if (!liveRaw) return { ok: false, code: 'NO_ACTIVE_LOGIN', error: 'No active Antigravity login found in OS keychain' };
      const identity = parseCredentialIdentity(liveRaw);
      if (!identity) return { ok: false, code: 'INVALID_CREDENTIAL', error: 'Current OS keychain credential format is unrecognized' };

      const vault = await this.readVault();
      this.upsertAccountInVault(vault, liveRaw, identity);
      await this.writeVault(vault);
      return { ok: true, accountId: identity.id, status: await this.buildStatus() };
    });
  }

  restoreStashed() {
    return this.enqueue(async () => {
      if (!this.keychain?.supported) return { ok: false, code: 'KEYCHAIN_UNSUPPORTED', error: 'OS keychain unsupported' };
      const vault = await this.readVault();
      if (!vault.loginStash) return { ok: false, code: 'NO_STASH', error: 'No stashed login available' };
      const identity = parseCredentialIdentity(vault.loginStash.rawCredential);
      if (!identity) {
        vault.loginStash = null;
        await this.writeVault(vault);
        return { ok: false, code: 'INVALID_CREDENTIAL', error: 'Stashed login payload was invalid' };
      }
      this.upsertAccountInVault(vault, vault.loginStash.rawCredential, identity);
      vault.loginStash = null;
      await this.writeVault(vault);
      return { ok: true, accountId: identity.id, status: await this.buildStatus() };
    });
  }

  switchAccount(accountId) {
    return this.enqueue(async () => {
      if (typeof accountId !== 'string' || !ACCOUNT_ID_RE.test(accountId)) {
        return { ok: false, code: 'INVALID_ACCOUNT_ID', error: 'Invalid account identifier' };
      }
      if (this.activeLogin && ['starting', 'awaiting_paste', 'completing'].includes(this.activeLogin.status)) {
        return { ok: false, code: 'LOGIN_IN_PROGRESS', error: 'Finish or cancel the active add-account flow before switching' };
      }
      if (!this.keychain?.supported) return { ok: false, code: 'KEYCHAIN_UNSUPPORTED', error: 'OS keychain unsupported' };

      const vault = await this.readVault();
      const target = vault.accounts.find(a => a.id === accountId);
      if (!target) return { ok: false, code: 'ACCOUNT_NOT_FOUND', error: 'Account not found in local vault' };

      if (this.platform === 'win32') validateWindowsCredentialSize(target.rawCredential);

      // Step 1: Capture current live keychain login so no token refresh or unknown login is lost.
      const liveRaw = await this.keychain.readAntigravityCredential();
      this.captureLiveIntoVault(vault, liveRaw);

      // Step 2: Persist switchIncomplete marker before mutating OS keychain.
      vault.switchIncomplete = true;
      await this.writeVault(vault);

      // Step 3: Write target credential verbatim and verify by reading back from OS keychain.
      try {
        await this.keychain.writeAntigravityCredential(target.rawCredential);
        const verified = await this.keychain.readAntigravityCredential();
        if (!credentialsEquivalent(verified, target.rawCredential)) {
          throw makeCodedError('KEYCHAIN_VERIFY_FAILED', 'Keychain read-back did not match target credential');
        }
      } catch (writeErr) {
        if (liveRaw) {
          try {
            await this.keychain.writeAntigravityCredential(liveRaw);
            const restored = await this.keychain.readAntigravityCredential();
            if (credentialsEquivalent(restored, liveRaw)) {
              vault.switchIncomplete = false;
              await this.writeVault(vault).catch(() => {});
            }
          } catch {}
        }
        return {
          ok: false,
          code: writeErr?.code || 'SWITCH_FAILED',
          error: writeErr?.message || 'Failed to write target credential to OS keychain',
          status: await this.buildStatus().catch(() => null),
        };
      }

      // Step 4: Only after verified keychain write, sync standalone fallback (if present) and clear Desktop scope.
      const fallbackSync = await this.keychain.syncStandaloneFallbackFile(target.rawCredential).catch(err => ({
        synced: false,
        error: err?.message || 'fallback-sync-failed',
      }));
      const scopeClear = await this.keychain.clearDesktopUserScope().catch(err => ({
        cleared: false,
        error: err?.message || 'scope-clear-failed',
      }));

      // Step 5: Clear switchIncomplete and mark restartRequired.
      vault.switchIncomplete = false;
      vault.lastSwitchedTo = target.id;
      vault.lastSwitchedAt = new Date(this.now()).toISOString();
      await this.writeVault(vault);
      this.restartRequired = true;

      return {
        ok: true,
        accountId: target.id,
        restartRequired: true,
        fallbackSynced: fallbackSync?.synced === true,
        scopeCleared: scopeClear?.cleared === true,
        status: await this.buildStatus(),
      };
    });
  }

  removeAccount(accountId) {
    return this.enqueue(async () => {
      if (typeof accountId !== 'string' || !ACCOUNT_ID_RE.test(accountId)) {
        return { ok: false, code: 'INVALID_ACCOUNT_ID', error: 'Invalid account identifier' };
      }
      if (!this.keychain?.supported) return { ok: false, code: 'KEYCHAIN_UNSUPPORTED', error: 'OS keychain unsupported' };
      const vault = await this.readVault();
      const idx = vault.accounts.findIndex(a => a.id === accountId);
      if (idx < 0) return { ok: false, code: 'ACCOUNT_NOT_FOUND', error: 'Account not found in local vault' };

      const [removed] = vault.accounts.splice(idx, 1);
      vault.dismissed = [
        {
          id: removed.id,
          emailLowerHash: removed.emailLowerHash || null,
          dismissedAt: new Date(this.now()).toISOString(),
        },
        ...vault.dismissed.filter(d => d.id !== removed.id),
      ].slice(0, MAX_DISMISSED);

      // Local-only deletion: never modifies or clears OS keychain.
      await this.writeVault(vault);
      return { ok: true, removedId: removed.id, status: await this.buildStatus() };
    });
  }

  async restoreLoginBackup(flow) {
    if (!flow || flow.backupRestored || !flow.backupCredential) return;
    flow.backupRestored = true;
    try {
      const current = await this.keychain.readAntigravityCredential();
      if (!credentialsEquivalent(current, flow.backupCredential)) {
        await this.keychain.writeAntigravityCredential(flow.backupCredential);
      }
    } catch {}
  }

  async cleanupActiveLogin({ restoreBackup = true } = {}) {
    const flow = this.activeLogin;
    if (!flow) return;
    clearTimeout(flow.ttlTimer);
    try {
      if (flow.child && !flow.child.killed && flow.child.exitCode === null) {
        flow.child.kill('SIGTERM');
      }
    } catch {}
    if (restoreBackup) await this.restoreLoginBackup(flow);
    if (this.activeLogin === flow) this.activeLogin = null;
  }

  startAcpLogin() {
    return this.enqueue(async () => {
      if (!this.keychain?.supported) {
        return { ok: false, code: 'KEYCHAIN_UNSUPPORTED', error: 'OS keychain unsupported', status: await this.buildStatus() };
      }
      if (this.activeLogin) {
        await this.cleanupActiveLogin({ restoreBackup: true });
      }
      const cliPath = this.resolveCli();
      if (!cliPath) {
        return {
          ok: false,
          code: 'CLI_NOT_FOUND',
          cliAvailable: false,
          error: 'Antigravity CLI (agy) was not found; sign in natively and click Collect current account.',
          status: await this.buildStatus(),
        };
      }

      // Backup current active login before spawning official agy acp --login.
      const backupCredential = await this.keychain.readAntigravityCredential();
      const priorIdentity = backupCredential ? parseCredentialIdentity(backupCredential) : null;
      if (backupCredential) {
        const vault = await this.readVault();
        this.captureLiveIntoVault(vault, backupCredential);
        await this.writeVault(vault);
      }

      const flowId = randomUUID();
      this.lastLoginOutcome = null;
      const flow = {
        flowId,
        status: 'starting',
        authUrl: null,
        error: null,
        startedAt: new Date(this.now()).toISOString(),
        backupCredential,
        priorAccountId: priorIdentity?.id || null,
        backupRestored: false,
        child: null,
        ttlTimer: null,
        exitPromise: null,
        completionDone: null,
      };
      this.activeLogin = flow;

      let resolveUrl;
      const urlPromise = new Promise(r => { resolveUrl = r; });
      let resolveExit;
      flow.exitPromise = new Promise(r => { resolveExit = r; });

      const child = this.spawnImpl(cliPath, ['acp', '--login'], {
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
        env: buildSanitizedLoginEnv(this.env),
      });
      flow.child = child;

      let buffer = '';
      const onOutput = chunk => {
        buffer += String(chunk);
        if (buffer.length > 16384) buffer = buffer.slice(-8192);
        if (!flow.authUrl) {
          const found = extractOAuthUrl(buffer);
          if (found) {
            flow.authUrl = found;
            flow.status = 'awaiting_paste';
            resolveUrl({ found: true, authUrl: found });
          }
        }
      };
      child.stdout?.setEncoding?.('utf8');
      child.stderr?.setEncoding?.('utf8');
      child.stdout?.on?.('data', onOutput);
      child.stderr?.on?.('data', onOutput);

      child.on?.('error', err => {
        flow.status = 'error';
        flow.error = err?.message || 'Failed to launch agy acp --login';
        resolveUrl({ found: false, error: flow.error });
        resolveExit({ code: -1, error: flow.error });
      });

      child.on?.('close', code => {
        resolveUrl({ found: Boolean(flow.authUrl), exited: true, code });
        resolveExit({ code });
      });

      flow.completionDone = flow.exitPromise.then(({ code, error }) => this.enqueue(async () => {
        clearTimeout(flow.ttlTimer);
        if (this.activeLogin !== flow) return { ok: false, cancelled: true };
        if (code === 0) {
          try {
            const freshRaw = await this.keychain.readAntigravityCredential();
            const freshId = freshRaw ? parseCredentialIdentity(freshRaw) : null;
            if (!freshRaw || !freshId) {
              throw makeCodedError('LOGIN_NO_CREDENTIAL', 'Official sign-in finished without writing a readable credential');
            }
            const vault = await this.readVault();
            this.upsertAccountInVault(vault, freshRaw, freshId);
            await this.writeVault(vault);
            await this.keychain.syncStandaloneFallbackFile(freshRaw).catch(() => {});
            await this.keychain.clearDesktopUserScope().catch(() => {});
            if (freshId.id !== flow.priorAccountId) this.restartRequired = true;
            flow.status = 'completed';
            flow.error = null;
            this.lastLoginOutcome = {
              flowId,
              status: 'completed',
              accountId: freshId.id,
              error: null,
              finishedAt: new Date(this.now()).toISOString(),
            };
            if (this.activeLogin === flow) this.activeLogin = null;
            return { ok: true, accountId: freshId.id };
          } catch (err) {
            await this.restoreLoginBackup(flow);
            flow.status = 'error';
            flow.error = err?.message || 'Could not enroll signed-in account';
            this.lastLoginOutcome = {
              flowId,
              status: 'error',
              accountId: null,
              error: flow.error,
              finishedAt: new Date(this.now()).toISOString(),
            };
            if (this.activeLogin === flow) this.activeLogin = null;
            return { ok: false, error: flow.error };
          }
        }
        await this.restoreLoginBackup(flow);
        flow.status = 'error';
        flow.error = error || `Official sign-in exited with code ${code}`;
        this.lastLoginOutcome = {
          flowId,
          status: 'error',
          accountId: null,
          error: flow.error,
          finishedAt: new Date(this.now()).toISOString(),
        };
        if (this.activeLogin === flow) this.activeLogin = null;
        return { ok: false, error: flow.error };
      }));

      flow.ttlTimer = setTimeout(() => {
        if (this.activeLogin === flow) {
          void this.cleanupActiveLogin({ restoreBackup: true });
        }
      }, this.loginTtlMs);
      flow.ttlTimer.unref?.();

      const waitTimer = new Promise(resolve => {
        const t = setTimeout(() => resolve({ timedOut: true }), this.loginUrlTimeoutMs);
        t.unref?.();
      });
      const outcome = await Promise.race([urlPromise, waitTimer]);

      if (outcome?.found && flow.authUrl) {
        return {
          ok: true,
          flowId,
          authUrl: flow.authUrl,
          status: await this.buildStatus(),
        };
      }
      if (outcome?.exited && outcome.code === 0) {
        return {
          ok: true,
          earlyCompleted: true,
          flow,
        };
      }
      await this.cleanupActiveLogin({ restoreBackup: true });
      return {
        ok: false,
        code: outcome?.timedOut ? 'LOGIN_START_TIMEOUT' : 'LOGIN_START_FAILED',
        error: outcome?.error || 'Official CLI did not emit a sign-in link in time',
        status: await this.buildStatus(),
      };
    }).then(async initial => {
      if (!initial?.earlyCompleted || !initial.flow) return initial;
      const done = await initial.flow.completionDone;
      return {
        ok: Boolean(done?.ok),
        completed: Boolean(done?.ok),
        ...(done?.accountId ? { accountId: done.accountId } : {}),
        ...(done?.error ? { error: done.error } : {}),
        status: await this.buildStatus(),
      };
    });
  }

  async submitAcpLoginPaste(flowId, rawInput) {
    const prep = await this.enqueue(async () => {
      if (typeof flowId !== 'string' || !FLOW_ID_RE.test(flowId)) {
        return { ok: false, code: 'INVALID_FLOW_ID', error: 'Invalid login flow identifier' };
      }
      const flow = this.activeLogin;
      if (!flow || flow.flowId !== flowId) {
        return { ok: false, code: 'FLOW_NOT_FOUND', error: 'No matching active login flow', status: await this.buildStatus() };
      }
      const cleaned = cleanSingleLine(rawInput, MAX_PASTE_CHARS);
      if (!cleaned) {
        return { ok: false, code: 'EMPTY_PASTE', error: 'Paste the callback URL or authorization code first' };
      }
      flow.status = 'completing';
      try {
        flow.child?.stdin?.write?.(`${cleaned}\n`, 'utf8');
        flow.child?.stdin?.end?.();
      } catch (err) {
        await this.cleanupActiveLogin({ restoreBackup: true });
        return { ok: false, code: 'STDIN_WRITE_FAILED', error: err?.message || 'Failed to deliver authorization code', status: await this.buildStatus() };
      }
      return { ok: true, flow };
    });
    if (!prep?.ok || !prep.flow) return prep;

    const waitTimer = new Promise(resolve => {
      const t = setTimeout(() => resolve({ pending: true }), this.pasteWaitMs);
      t.unref?.();
    });
    const outcome = await Promise.race([prep.flow.completionDone, waitTimer]);
    if (outcome?.pending) {
      return { ok: true, pending: true, completed: false, flowId, status: await this.buildStatus() };
    }
    return {
      ok: Boolean(outcome?.ok),
      completed: Boolean(outcome?.ok),
      ...(outcome?.accountId ? { accountId: outcome.accountId } : {}),
      ...(outcome?.error ? { error: outcome.error } : {}),
      status: await this.buildStatus(),
    };
  }

  cancelAcpLogin(flowId = null) {
    return this.enqueue(async () => {
      if (flowId && this.activeLogin && this.activeLogin.flowId !== flowId) {
        return { ok: true, status: await this.buildStatus() };
      }
      await this.cleanupActiveLogin({ restoreBackup: true });
      return { ok: true, cancelled: true, status: await this.buildStatus() };
    });
  }

  async relaunchHost() {
    if (typeof this.relaunch !== 'function') {
      return { ok: false, scheduled: false, reason: 'relaunch-unavailable' };
    }
    const result = await this.relaunch();
    if (result?.scheduled) this.restartRequired = false;
    return { ok: Boolean(result?.scheduled), ...result };
  }

  async request(input = {}) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, code: 'INVALID_REQUEST', error: 'Invalid account request' };
    }
    const action = typeof input.action === 'string' ? input.action : 'status';
    const handlers = {
      status: () => this.getStatus(),
      'import-current': () => this.importCurrent(),
      'restore-stashed': () => this.restoreStashed(),
      switch: () => this.switchAccount(input.accountId),
      remove: () => this.removeAccount(input.accountId),
      'login-start': () => this.startAcpLogin(),
      'login-paste': () => this.submitAcpLoginPaste(input.flowId, input.input),
      'login-cancel': () => this.cancelAcpLogin(input.flowId || null),
      relaunch: () => this.relaunchHost(),
    };
    const handler = handlers[action];
    if (!handler) {
      return { ok: false, code: 'UNKNOWN_ACTION', error: `Unknown account action: ${action}` };
    }
    return await handler();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    void this.cleanupActiveLogin({ restoreBackup: true });
    this.keychain?.clearCachedVaultKey?.();
  }
}

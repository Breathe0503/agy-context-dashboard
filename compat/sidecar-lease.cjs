// Shared window-lease registry and active-sidecar reader for multi-window hosts.
// Authored as CommonJS so both CJS extensions (ide/extension.cjs) and ESM
// collectors (ide/main.mjs) can share one implementation without duplication.
'use strict';

const { createHash } = require('node:crypto');
const {
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  unlinkSync,
  watch: watchDirectory,
  writeFileSync,
} = require('node:fs');
const { join, resolve } = require('node:path');

const LEASE_DIR = 'leases';
const TOKEN_RE = /^[0-9a-f-]{8,64}$/i;
const CORRUPT_GRACE_MS = 5000;

function isProcessAlive(pid) {
  if (!Number.isSafeInteger(pid) || pid < 1) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return Boolean(error && error.code === 'EPERM');
  }
}

function validOwnerRecord(record) {
  return Boolean(
    record
    && Number.isSafeInteger(record.pid)
    && record.pid > 0
    && Number.isFinite(record.startedAt)
    && typeof record.token === 'string'
    && record.token.length > 0
  );
}

function validLeaseRecord(record) {
  return Boolean(
    record
    && Number.isSafeInteger(record.pid)
    && record.pid > 0
    && Number.isFinite(record.startedAt)
    && typeof record.token === 'string'
    && TOKEN_RE.test(record.token)
  );
}

function readActiveSidecar(dataDir, { isAlive = isProcessAlive } = {}) {
  try {
    const record = JSON.parse(readFileSync(join(dataDir, 'active-sidecar.json'), 'utf8'));
    if (!validOwnerRecord(record)) return null;
    return {
      pid: record.pid,
      startedAt: record.startedAt,
      token: record.token,
      fingerprint: typeof record.fingerprint === 'string' && record.fingerprint ? record.fingerprint : null,
      alive: Boolean(isAlive(record.pid)),
    };
  } catch {
    return null;
  }
}

function computeExtensionFingerprint({ version = '', extensionPath = '', entryFile = '' } = {}) {
  const normalizedVersion = typeof version === 'string' ? version.trim() : '';
  const normalizedPath = typeof extensionPath === 'string' && extensionPath ? resolve(extensionPath) : '';
  let entryMeta = '';
  if (typeof entryFile === 'string' && entryFile) {
    try {
      const stat = statSync(entryFile);
      entryMeta = `${Math.trunc(stat.mtimeMs)}:${stat.size}`;
    } catch {}
  }
  const digest = createHash('sha256')
    .update(`${normalizedVersion}\0${normalizedPath}\0${entryMeta}`)
    .digest('hex')
    .slice(0, 16);
  return `v${normalizedVersion || '0'}:${digest}`;
}

function leasePath(dataDir, token) {
  if (typeof token !== 'string' || !TOKEN_RE.test(token)) {
    throw new Error('Invalid sidecar lease token');
  }
  return join(dataDir, LEASE_DIR, `${token}.json`);
}

function acquireLease(dataDir, { token, pid = process.pid, fingerprint = null, startedAt = Date.now() } = {}) {
  const file = leasePath(dataDir, token);
  const dir = join(dataDir, LEASE_DIR);
  mkdirSync(dir, { recursive: true });
  const record = {
    pid,
    token,
    startedAt,
    ...(typeof fingerprint === 'string' && fingerprint ? { fingerprint } : {}),
  };
  const temporary = `${file}.${process.pid}.tmp`;
  try {
    writeFileSync(temporary, `${JSON.stringify(record)}\n`, { mode: 0o600 });
    renameSync(temporary, file);
  } catch (error) {
    try { unlinkSync(temporary); } catch {}
    // Fall back to direct write if Windows briefly blocks atomic rename on a
    // unique per-window lease file.
    if (error && (error.code === 'EPERM' || error.code === 'EACCES' || error.code === 'EBUSY')) {
      writeFileSync(file, `${JSON.stringify(record)}\n`, { mode: 0o600 });
    } else {
      throw error;
    }
  }
  return { ...record, file };
}

function releaseLease(dataDir, token) {
  try {
    unlinkSync(leasePath(dataDir, token));
    return true;
  } catch (error) {
    if (error && error.code === 'ENOENT') return false;
    return false;
  }
}

function listActiveLeases(dataDir, { isAlive = isProcessAlive, prune = true, now = Date.now() } = {}) {
  const dir = join(dataDir, LEASE_DIR);
  let entries;
  try {
    entries = readdirSync(dir);
  } catch (error) {
    if (error && error.code === 'ENOENT') return [];
    throw error;
  }
  const active = [];
  for (const name of entries) {
    if (!name.endsWith('.json')) continue;
    const file = join(dir, name);
    let record = null;
    try {
      record = JSON.parse(readFileSync(file, 'utf8'));
    } catch {
      if (prune) {
        try {
          const stat = statSync(file);
          if (now - stat.mtimeMs > CORRUPT_GRACE_MS) unlinkSync(file);
        } catch {}
      }
      continue;
    }
    if (validLeaseRecord(record) && isAlive(record.pid)) {
      active.push({
        pid: record.pid,
        token: record.token,
        startedAt: record.startedAt,
        fingerprint: typeof record.fingerprint === 'string' && record.fingerprint ? record.fingerprint : null,
      });
    } else if (prune) {
      try { unlinkSync(file); } catch {}
    }
  }
  return active;
}

function watchLeases(dataDir, onChange, { interval = 2000 } = {}) {
  const dir = join(dataDir, LEASE_DIR);
  try { mkdirSync(dir, { recursive: true }); } catch {}
  let stopped = false;
  let watcher = null;
  let scheduled = false;
  const trigger = () => {
    if (stopped || scheduled) return;
    scheduled = true;
    setTimeout(() => {
      scheduled = false;
      if (!stopped) onChange();
    }, 30).unref?.();
  };
  try {
    watcher = watchDirectory(dir, () => trigger());
    watcher.unref?.();
    watcher.on('error', () => {
      try { watcher?.close(); } catch {}
      watcher = null;
    });
  } catch {}
  const timer = setInterval(() => {
    if (!stopped) onChange();
  }, interval);
  timer.unref?.();
  return {
    stop() {
      stopped = true;
      clearInterval(timer);
      try { watcher?.close(); } catch {}
      watcher = null;
    },
  };
}

module.exports = {
  LEASE_DIR,
  isProcessAlive,
  readActiveSidecar,
  computeExtensionFingerprint,
  acquireLease,
  releaseLease,
  listActiveLeases,
  watchLeases,
};

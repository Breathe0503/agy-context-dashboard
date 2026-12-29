import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import leaseApi from '../../compat/sidecar-lease.cjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const IDE_MAIN = join(ROOT, 'ide', 'main.mjs');
const IDE_EXTENSION = join(ROOT, 'ide', 'extension.cjs');
const require = createRequire(import.meta.url);
const Module = require('node:module');

async function waitFor(predicate, { timeout = 8000, interval = 30, label = 'condition' } = {}) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const value = await predicate();
    if (value) return value;
    await new Promise(resolve => setTimeout(resolve, interval));
  }
  throw new Error(`Timed out waiting for ${label}`);
}

function spawnCollector({ profile, data, fingerprint, leaseMode = true, graceMs = 400, intervalMs = 60 }) {
  return spawn(process.execPath, [IDE_MAIN], {
    windowsHide: true,
    stdio: ['ignore', 'ignore', 'pipe'],
    env: {
      ...process.env,
      AG_PULSE_IDE_PROFILE: profile,
      AG_PULSE_IDE_DATA: data,
      ...(fingerprint ? { AG_PULSE_IDE_FINGERPRINT: fingerprint } : {}),
      ...(leaseMode ? { AG_PULSE_IDE_LEASE_MODE: '1' } : {}),
      AG_PULSE_IDE_LEASE_GRACE_MS: String(graceMs),
      AG_PULSE_IDE_LEASE_INTERVAL_MS: String(intervalMs),
    },
  });
}

async function killIfAlive(proc) {
  if (!proc || proc.exitCode !== null || proc.signalCode !== null) return;
  try { proc.kill(); } catch {}
  await new Promise(resolve => {
    const timer = setTimeout(resolve, 2000);
    proc.once('exit', () => { clearTimeout(timer); resolve(); });
  });
}

test('multi-window IDE collector stays alive when closing the last opened window and exits when all leases close', async t => {
  const root = await mkdtemp(join(tmpdir(), 'ag-ide-mw-'));
  const profile = join(root, 'profile');
  const data = join(profile, 'User', 'globalStorage', 'you-should-know-me.antigrative-dashboard-ide');
  await mkdir(data, { recursive: true });
  const procs = [];
  t.after(async () => {
    for (const p of procs) await killIfAlive(p);
    await rm(root, { recursive: true, force: true });
  });

  const fp = 'v1.0.39:samefingerprint01';
  const win1 = '11111111-1111-4111-8111-111111111111';
  const win2 = '22222222-2222-4222-8222-222222222222';
  leaseApi.acquireLease(data, { token: win1, pid: process.pid, fingerprint: fp });

  const first = spawnCollector({ profile, data, fingerprint: fp });
  procs.push(first);
  await waitFor(() => {
    const owner = leaseApi.readActiveSidecar(data);
    return owner && owner.pid === first.pid && owner.fingerprint === fp;
  }, { label: 'first collector ownership' });

  // Window 2 opens with identical fingerprint: second spawn must yield and exit 0.
  leaseApi.acquireLease(data, { token: win2, pid: process.pid, fingerprint: fp });
  const second = spawnCollector({ profile, data, fingerprint: fp });
  procs.push(second);
  const secondExit = await new Promise(resolve => second.once('exit', code => resolve(code)));
  assert.equal(secondExit, 0);
  assert.equal(first.exitCode, null, 'first collector must stay alive when second window opens');
  assert.equal(leaseApi.readActiveSidecar(data)?.pid, first.pid);

  // Closing Window 2 (last opened window) releases only win2's lease; collector stays alive.
  leaseApi.releaseLease(data, win2);
  await new Promise(resolve => setTimeout(resolve, 250));
  assert.equal(first.exitCode, null, 'closing last opened window must not kill shared collector');
  assert.equal(leaseApi.listActiveLeases(data, { prune: true }).length, 1);

  // Closing Window 1 (last remaining window) with no live CDP targets exits promptly.
  const firstExited = new Promise(resolve => first.once('exit', code => resolve(code)));
  leaseApi.releaseLease(data, win1);
  const code = await waitFor(async () => {
    const done = await Promise.race([firstExited.then(c => ({ c })), new Promise(r => setTimeout(() => r(null), 50))]);
    return done;
  }, { timeout: 5000, label: 'collector exit after last lease removed' });
  assert.equal(code.c, 0);
});

test('0-lease grace period survives single-window Reload Window when IDE targets remain alive, then exits on timeout', async t => {
  const root = await mkdtemp(join(tmpdir(), 'ag-ide-reload-'));
  const profile = join(root, 'profile');
  const data = join(profile, 'User', 'globalStorage', 'you-should-know-me.antigrative-dashboard-ide');
  await mkdir(data, { recursive: true });

  // Stub loopback DevTools discovery endpoint returning a live IDE workbench target.
  const server = createServer((req, res) => {
    if (req.url === '/json/list') {
      const { port } = server.address();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify([{
        type: 'page',
        url: 'vscode-file://vscode-app/d:/IDE/resources/app/out/vs/code/electron-browser/workbench/workbench.html',
        webSocketDebuggerUrl: `ws://127.0.0.1:${port}/devtools/page/1`,
      }]));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  await writeFile(join(profile, 'DevToolsActivePort'), `${port}\n/devtools/browser/test\n`);

  const procs = [];
  t.after(async () => {
    for (const p of procs) await killIfAlive(p);
    await new Promise(resolve => server.close(resolve));
    await rm(root, { recursive: true, force: true });
  });

  const fp = 'v1.0.39:reloadgrace01';
  const win1 = '33333333-3333-4333-8333-333333333333';
  const winReloaded = '44444444-4444-4444-8444-444444444444';
  leaseApi.acquireLease(data, { token: win1, pid: process.pid, fingerprint: fp });

  const proc = spawnCollector({ profile, data, fingerprint: fp, graceMs: 600, intervalMs: 50 });
  procs.push(proc);
  await waitFor(() => leaseApi.readActiveSidecar(data)?.pid === proc.pid, { label: 'collector boot' });

  // Simulate Reload Window: deactivate removes lease, then activate writes a new lease within graceMs.
  leaseApi.releaseLease(data, win1);
  await new Promise(resolve => setTimeout(resolve, 180));
  assert.equal(proc.exitCode, null, 'collector must stay alive during reload grace period');
  leaseApi.acquireLease(data, { token: winReloaded, pid: process.pid, fingerprint: fp });
  await new Promise(resolve => setTimeout(resolve, 650));
  assert.equal(proc.exitCode, null, 're-acquiring lease within grace period must cancel shutdown');

  // Permanently removing the lease should exit after the grace period elapses.
  const exited = new Promise(resolve => proc.once('exit', code => resolve(code)));
  leaseApi.releaseLease(data, winReloaded);
  const exitCode = await waitFor(async () => {
    const done = await Promise.race([exited.then(c => ({ c })), new Promise(r => setTimeout(() => r(null), 50))]);
    return done;
  }, { timeout: 5000, label: 'collector exit after grace timeout' });
  assert.equal(exitCode.c, 0);
});

test('upgraded extension fingerprint supersedes an older running collector cleanly', async t => {
  const root = await mkdtemp(join(tmpdir(), 'ag-ide-upgrade-'));
  const profile = join(root, 'profile');
  const data = join(profile, 'User', 'globalStorage', 'you-should-know-me.antigrative-dashboard-ide');
  await mkdir(data, { recursive: true });
  const procs = [];
  t.after(async () => {
    for (const p of procs) await killIfAlive(p);
    await rm(root, { recursive: true, force: true });
  });

  const win1 = '55555555-5555-4555-8555-555555555555';
  leaseApi.acquireLease(data, { token: win1, pid: process.pid, fingerprint: 'v1.0.39:old0001' });

  const oldProc = spawnCollector({ profile, data, fingerprint: 'v1.0.39:old0001' });
  procs.push(oldProc);
  await waitFor(() => leaseApi.readActiveSidecar(data)?.pid === oldProc.pid, { label: 'old collector boot' });

  const oldExited = new Promise(resolve => oldProc.once('exit', code => resolve(code)));
  const newProc = spawnCollector({ profile, data, fingerprint: 'v1.0.40:new0002' });
  procs.push(newProc);

  await waitFor(() => leaseApi.readActiveSidecar(data)?.pid === newProc.pid, { label: 'new collector takeover' });
  const oldCode = await waitFor(async () => {
    const done = await Promise.race([oldExited.then(c => ({ c })), new Promise(r => setTimeout(() => r(null), 50))]);
    return done;
  }, { timeout: 5000, label: 'old collector exit' });
  assert.equal(oldCode.c, 0);
  assert.equal(newProc.exitCode, null);
});

test('extension.cjs shares one collector across windows, reports health, respects per-workspace disable and recovers on crash', async t => {
  const root = await mkdtemp(join(tmpdir(), 'ag-ide-ext-'));
  const profile = join(root, 'profile');
  const data = join(profile, 'User', 'globalStorage', 'you-should-know-me.antigrative-dashboard-ide');
  await mkdir(data, { recursive: true });
  await writeFile(join(profile, 'DevToolsActivePort'), '0\n/devtools/browser/test\n');

  const origLoad = Module._load;
  const origWatchdog = process.env.AG_PULSE_IDE_WATCHDOG_MS;
  const origLeaseInterval = process.env.AG_PULSE_IDE_LEASE_INTERVAL_MS;
  process.env.AG_PULSE_IDE_WATCHDOG_MS = '120';
  process.env.AG_PULSE_IDE_LEASE_INTERVAL_MS = '60';

  const makeVscode = () => {
    const logs = [];
    const commands = new Map();
    const configListeners = [];
    let enabled = true;
    return {
      logs,
      commands,
      setEnabled(next) {
        enabled = next;
        for (const fn of configListeners) fn({ affectsConfiguration: key => key === 'antigrativeDashboard.ide.enabled' });
      },
      api: {
        env: { appName: 'Antigravity IDE', uiKind: 1 },
        window: {
          createOutputChannel: () => ({
            appendLine: line => logs.push(line),
            show: () => {},
            dispose: () => {},
          }),
        },
        workspace: {
          getConfiguration: () => ({ get: (_key, fallback) => (enabled ?? fallback) }),
          onDidChangeConfiguration: fn => { configListeners.push(fn); return { dispose: () => {} }; },
        },
        commands: {
          registerCommand: (id, fn) => { commands.set(id, fn); return { dispose: () => {} }; },
        },
      },
    };
  };

  let currentVscode = null;
  Module._load = function (request, parent, isMain) {
    if (request === 'vscode' && currentVscode) return currentVscode;
    return origLoad.apply(this, arguments);
  };

  const loadFreshExtension = () => {
    delete require.cache[require.resolve(IDE_EXTENSION)];
    return require(IDE_EXTENSION);
  };

  const cleanups = [];
  t.after(async () => {
    Module._load = origLoad;
    if (origWatchdog === undefined) delete process.env.AG_PULSE_IDE_WATCHDOG_MS;
    else process.env.AG_PULSE_IDE_WATCHDOG_MS = origWatchdog;
    if (origLeaseInterval === undefined) delete process.env.AG_PULSE_IDE_LEASE_INTERVAL_MS;
    else process.env.AG_PULSE_IDE_LEASE_INTERVAL_MS = origLeaseInterval;
    for (const fn of cleanups) { try { fn(); } catch {} }
    const owner = leaseApi.readActiveSidecar(data);
    if (owner && owner.alive) {
      try { process.kill(owner.pid); } catch {}
    }
    await rm(root, { recursive: true, force: true });
  });

  // Window 1 activates and starts the shared collector.
  const win1Host = makeVscode();
  currentVscode = win1Host.api;
  const ext1 = loadFreshExtension();
  const ctx1 = { extensionPath: ROOT, globalStorageUri: { fsPath: data }, subscriptions: [] };
  ext1.activate(ctx1);
  cleanups.push(() => ext1.deactivate?.());

  const firstOwner = await waitFor(() => {
    const owner = leaseApi.readActiveSidecar(data);
    return owner && owner.alive ? owner : null;
  }, { label: 'window 1 collector start' });
  assert.ok(win1Host.logs.some(line => line.includes('Started shared IDE collector')));

  // Window 2 activates and reuses the running collector without spawning a replacement.
  const win2Host = makeVscode();
  currentVscode = win2Host.api;
  const ext2 = loadFreshExtension();
  const ctx2 = { extensionPath: ROOT, globalStorageUri: { fsPath: data }, subscriptions: [] };
  ext2.activate(ctx2);
  cleanups.push(() => ext2.deactivate?.());

  assert.ok(win2Host.logs.some(line => line.includes(`Connected to running IDE collector (pid ${firstOwner.pid})`)));
  assert.equal(leaseApi.listActiveLeases(data, { prune: true }).length, 2);

  // openHealth includes collector PID and active window count.
  win2Host.commands.get('antigrativeDashboard.ide.openHealth')();
  assert.ok(win2Host.logs.at(-1).includes(`collector pid: ${firstOwner.pid}, active windows: 2`));

  // Disabling enabled in Window 2 releases only Window 2's lease; collector keeps running for Window 1.
  win2Host.setEnabled(false);
  assert.equal(leaseApi.listActiveLeases(data, { prune: true }).length, 1);
  await new Promise(resolve => setTimeout(resolve, 200));
  assert.equal(leaseApi.readActiveSidecar(data)?.pid, firstOwner.pid);
  assert.equal(leaseApi.isProcessAlive(firstOwner.pid), true);

  // Simulate unexpected collector crash: Window 1 watchdog must restart it automatically.
  process.kill(firstOwner.pid);
  const restartedOwner = await waitFor(() => {
    const owner = leaseApi.readActiveSidecar(data);
    return owner && owner.alive && owner.pid !== firstOwner.pid ? owner : null;
  }, { timeout: 6000, label: 'watchdog collector restart' });
  assert.notEqual(restartedOwner.pid, firstOwner.pid);
  assert.ok(win1Host.logs.some(line => line.includes('Restarted shared IDE collector after exit')));

  // Closing Window 1 releases the final lease; collector exits cleanly.
  ext1.deactivate();
  await waitFor(() => !leaseApi.isProcessAlive(restartedOwner.pid), { timeout: 5000, label: 'collector shutdown after final deactivate' });
});

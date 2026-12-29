const vscode=require('vscode');
const {spawn}=require('node:child_process');
const {randomUUID}=require('node:crypto');
const {join,resolve}=require('node:path');
const {readFileSync,existsSync}=require('node:fs');
const supportedIde=require('./host.cjs');
const {acquireLease,releaseLease,listActiveLeases,readActiveSidecar,computeExtensionFingerprint}=require('../compat/sidecar-lease.cjs');

function readExtensionVersion(extensionPath){
  for(const candidate of [join(extensionPath,'package.json'),join(extensionPath,'ide','package.json')]){
    try{const pkg=JSON.parse(readFileSync(candidate,'utf8'));if(typeof pkg?.version==='string'&&pkg.version)return pkg.version;}catch{}
  }
  return '';
}

exports.activate=function(context){
  const output=vscode.window.createOutputChannel('Antigravity Dashboard IDE');
  if(!supportedIde(vscode.env)){
    output.appendLine('This adapter supports the standalone Antigravity IDE only.');
    context.subscriptions.push(output);return;
  }
  const dataDir=context.globalStorageUri.fsPath;
  const profile=resolve(dataDir,'../../..');
  const collectorEntry=join(context.extensionPath,'ide','main.mjs');
  const fingerprint=computeExtensionFingerprint({version:readExtensionVersion(context.extensionPath),extensionPath:context.extensionPath,entryFile:collectorEntry});
  const windowToken=randomUUID();
  const watchdogMs=Math.max(100,Number(process.env.AG_PULSE_IDE_WATCHDOG_MS)||15000);
  let leaseActive=false,watchdog=null,lastLoggedOwnerPid=null;

  function stopWatchdog(){if(watchdog){clearInterval(watchdog);watchdog=null;}}
  function startWatchdog(){
    if(watchdog)return;
    watchdog=setInterval(()=>ensureCollector({reason:'watchdog'}),watchdogMs);
    watchdog.unref?.();
  }
  function releaseWindowLease(){
    stopWatchdog();
    if(!leaseActive)return;
    leaseActive=false;
    lastLoggedOwnerPid=null;
    releaseLease(dataDir,windowToken);
    output.appendLine('Released IDE window lease.');
  }
  function ensureCollector({reason='start'}={}){
    if(!vscode.workspace.getConfiguration('antigrativeDashboard.ide').get('enabled',true)){
      releaseWindowLease();
      return;
    }
    if(!existsSync(join(profile,'DevToolsActivePort'))){
      releaseWindowLease();
      if(reason!=='watchdog')output.appendLine('Renderer connection unavailable. Fully quit the IDE, then start with --remote-debugging-port=0 --remote-debugging-address=127.0.0.1. See the extension README.');
      return;
    }
    if(!leaseActive){
      try{acquireLease(dataDir,{token:windowToken,pid:process.pid,fingerprint});leaseActive=true;}
      catch{if(reason!=='watchdog')output.appendLine('IDE window lease could not be created.');return;}
    }
    startWatchdog();
    const owner=readActiveSidecar(dataDir);
    if(owner&&owner.alive&&owner.fingerprint===fingerprint){
      if(reason!=='watchdog'||lastLoggedOwnerPid!==owner.pid){
        output.appendLine(`Connected to running IDE collector (pid ${owner.pid}).`);
        lastLoggedOwnerPid=owner.pid;
      }
      return;
    }
    const child=spawn(process.execPath,['--max-old-space-size=192',collectorEntry],{
      detached:true,
      windowsHide:true,
      stdio:'ignore',
      env:{
        ...process.env,
        ELECTRON_RUN_AS_NODE:'1',
        AG_PULSE_IDE_PROFILE:profile,
        AG_PULSE_IDE_DATA:dataDir,
        AG_PULSE_IDE_FINGERPRINT:fingerprint,
        AG_PULSE_IDE_LEASE_MODE:'1',
      },
    });
    // Never echo API responses, command lines or credentials into IDE logs.
    child.once('error',()=>output.appendLine('IDE collector could not start.'));
    child.unref();
    lastLoggedOwnerPid=child.pid??null;
    if(reason==='watchdog')output.appendLine(`Restarted shared IDE collector after exit (pid ${child.pid??'unknown'}).`);
    else if(owner&&owner.alive)output.appendLine(`Replaced outdated IDE collector (pid ${owner.pid} -> ${child.pid??'unknown'}).`);
    else output.appendLine(`Started shared IDE collector (pid ${child.pid??'unknown'}).`);
  }
  context.subscriptions.push(output,{dispose:releaseWindowLease},vscode.commands.registerCommand('antigrativeDashboard.ide.openHealth',()=>{
    let status='Waiting for a fresh IDE renderer connection';
    try{const value=JSON.parse(readFileSync(join(dataDir,'integration-state.json'),'utf8'));const age=Date.now()-Date.parse(value.checkedAt);if(age>=0&&age<15000)status=value.state==='mounted'?'Dashboard attached to the Agent composer':value.state;}catch{}
    const owner=readActiveSidecar(dataDir);
    let activeWindows=0;
    try{activeWindows=listActiveLeases(dataDir,{prune:true}).length;}catch{}
    output.appendLine(`${status} (collector pid: ${owner&&owner.alive?owner.pid:'stopped'}, active windows: ${activeWindows})`);
    output.show(true);
  }),vscode.workspace.onDidChangeConfiguration(e=>{if(e.affectsConfiguration('antigrativeDashboard.ide.enabled'))ensureCollector({reason:'config'});}));
  ensureCollector({reason:'start'});
  exports.deactivate=releaseWindowLease;
};

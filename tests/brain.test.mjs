import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const script=fileURLToPath(new URL('../skills/codex-brain/scripts/brain.mjs',import.meta.url));
function project(t) {
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'brain test '));
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}));
  const run=(bin,...args)=>execFileSync(bin,args,{cwd,encoding:'utf8',stdio:'pipe'});
  const brain=(...args)=>run(process.execPath,script,...args);
  const file=name=>path.join(cwd,'.codex-brain',name);
  brain('init');
  return {cwd,brain,file,git:(...args)=>run('git',...args)};
}

test('resume in a separate process, retire a task and retain decisions',t=>{
  const {brain}=project(t);
  brain('add','TASKS','Aramayı düzelt');
  brain('add','DECISIONS','Yerel önbellek');
  brain('init');
  assert.match(brain('context'),/Aramayı düzelt/);
  brain('remove','TASKS','Aramayı düzelt');
  brain('checkpoint','Arama tamamlandı');
  const out=brain('context');
  assert.match(out,/Arama tamamlandı/);
  assert.match(out,/Yerel önbellek/);
  assert.doesNotMatch(out,/Aramayı düzelt/);
});
test('keywords promote paths and all three modes respect byte budgets',t=>{
  const {brain,file}=project(t);
  fs.appendFileSync(file('MEMORY.md'),('🌙'.repeat(40)+'\n').repeat(80));
  brain('add','MAP','src/search.ts');
  brain('checkpoint','ş'.repeat(600));
  for(const [mode,cap] of [['eco',1200],['balanced',3000],['deep',7500]]) {
    const output=brain('context',mode,'search');
    assert.ok(Buffer.byteLength(output)<=cap);
    assert.match(output,/src\/search/);
    assert.match(output,/LATEST/);
    assert.doesNotMatch(output,/�/);
    assert.match(output,/Skipped/);
  }
});
test('history retention, duplicate removal and default mode',t=>{
  const {brain,file}=project(t);
  const config=JSON.parse(fs.readFileSync(file('config.json')));
  fs.writeFileSync(file('config.json'),JSON.stringify({...config,mode:'eco',keepChanges:1}));
  brain('checkpoint','old');
  brain('checkpoint','new');
  fs.appendFileSync(file('MAP.md'),'foo\nfoo\n');
  brain('clean');
  const out=brain('context');
  assert.match(out,/Brain eco/);
  assert.doesNotMatch(out,/old/);
  assert.equal(out.match(/foo/g).length,1);
});
test('Git ignores memory and reports committed and pending paths',t=>{
  const {git,brain,cwd}=project(t);
  git('init','-q');
  const commit=()=>git('-c','user.name=Test','-c','user.email=test@example.invalid',
      '-c','commit.gpgSign=false','commit','-qm','snapshot');
  fs.writeFileSync(path.join(cwd,'app.js'),'a');
  git('add','.');
  commit();
  assert.equal(git('ls-files').trim(),'app.js');
  brain('checkpoint','First pass');
  fs.writeFileSync(path.join(cwd,'app.js'),'b');
  git('add','.');
  commit();
  fs.writeFileSync(path.join(cwd,'pending.txt'),'private contents');
  const out=brain('context');
  assert.match(out,/Committed "app.js"/);
  assert.match(out,/Working .*pending.txt/);
  assert.doesNotMatch(out,/private contents|\.codex-brain/);
});
test('reject invalid sections, multiline notes, invalid config and linked files',t=>{
  const {brain,file,cwd}=project(t);
  assert.throws(()=>brain('add','../outside','oops'));
  assert.throws(()=>brain('add','MAP','one\ntwo'));
  fs.linkSync(file('MAP.md'),path.join(cwd,'alias'));
  assert.throws(()=>brain('add','MAP','oops'));
  fs.writeFileSync(file('config.json'),'{}');
  assert.throws(()=>brain('context'));
});
test('installer includes the logo and license and preserves an existing skill',t=>{
  const home=fs.mkdtempSync(path.join(os.tmpdir(),'brain install '));
  t.after(()=>fs.rmSync(home,{recursive:true,force:true}));
  const target=path.join(home,'.agents','skills','codex-brain');
  const install=()=>execFileSync(process.execPath,[fileURLToPath(new URL('../install.mjs',import.meta.url))],
    {env:{...process.env,HOME:home,USERPROFILE:home},stdio:'pipe'});
  install();
  for (const name of ['LICENSE','assets/logo.svg','SKILL.md','agents/openai.yaml','scripts/brain.mjs'])
    assert.ok(fs.statSync(path.join(target,name)).isFile());
  const marker=path.join(target,'SKILL.md');
  fs.writeFileSync(marker,'customized');
  assert.throws(install);
  assert.equal(fs.readFileSync(marker,'utf8'),'customized');
});

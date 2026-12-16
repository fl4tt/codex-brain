#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';

const dir = '.codex-brain';
const sections = ['MEMORY', 'TASKS', 'DECISIONS', 'MAP', 'CHANGES'];
const defaults = {mode:'balanced', budgets:{eco:400, balanced:1000, deep:2500}, keepChanges:12};
const [cmd='help', ...args] = process.argv.slice(2);
const fail = message => { throw new Error(message); };

function check(file, directory=false) {
  let stat;
  try { stat = fs.lstatSync(file); }
  catch (e) { if (e.code === 'ENOENT') return false; throw e; }
  if (directory ? !stat.isDirectory() : !stat.isFile() || stat.nlink !== 1)
    fail('Unsafe path: ' + file);
  return true;
}
function save(name, data) {
  const dest = path.join(dir,name);
  check(dest);
  const tmp = path.join(dir,randomUUID());
  fs.writeFileSync(tmp,data,{flag:'wx',mode:0o600});
  try { fs.renameSync(tmp,dest); }
  finally { fs.rmSync(tmp,{force:true}); }
}
function read(name) {
  const file = path.join(dir,name);
  if (!check(file)) fail('Missing '+file+' — run init');
  return fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
}
function git(...params) {
  try {
    return execFileSync('git',['-c','core.fsmonitor=false','--no-optional-locks',...params],
      {encoding:'utf8',stdio:['ignore','pipe','ignore'],timeout:5000,maxBuffer:8*1024*1024}).trimEnd();
  } catch { return null; }
}
const head = () => git('rev-parse','--verify','HEAD');
function init() {
  if (!check(dir,true)) fs.mkdirSync(dir,{mode:0o700});
  const files = {'.gitignore':'*\n','config.json':JSON.stringify(defaults,null,2)+'\n'};
  for (const key of sections) files[key+'.md'] = '# '+key+'\n';
  for (const [name,data] of Object.entries(files))
    if (!check(path.join(dir,name))) save(name,data);
  console.log('Ready: '+path.resolve(dir));
}
function config() {
  const c = JSON.parse(read('config.json'));
  const valid = (n,min,max) => Number.isSafeInteger(n) && n>=min && n<=max;
  if (!Object.hasOwn(defaults.budgets,c.mode) || !valid(c.keepChanges,1,500) ||
      Object.keys(defaults.budgets).some(k=>!valid(c.budgets?.[k],64,50000)))
    fail('Invalid config.json — check mode, budgets and keepChanges');
  return c;
}
function lines(key) {
  return read(key+'.md').split(/\r?\n/).map(s=>s.trim())
    .filter(s=>s && s!=='# '+key).map(s=>s.replace(/^- /,''));
}
function writeLines(key,items) {
  save(key+'.md','# '+key+'\n'+items.map(s=>'- '+s+'\n').join(''));
}
function note(value) {
  const s = value?.trim();
  if (!s || s.startsWith('- ') || /[\x00-\x1f]/.test(s) || Buffer.byteLength(s)>1200)
    fail('Use one nonempty line up to 1200 UTF-8 bytes');
  return s;
}
function delta() {
  const current = head();
  const last = lines('CHANGES')[0]?.match(/^\S+ \[([a-f0-9]{40,64})\]/)?.[1];
  const rows = [];
  if (current) rows.push('HEAD '+current.slice(0,10));
  if (current && last && current!==last) {
    const names = git('diff','--no-ext-diff','--name-only','-z',last,current,'--','.');
    rows.push('Since '+last.slice(0,10)+ (names===null?' (base unavailable)':''));
    if (names) rows.push(...names.split('\0').filter(Boolean).map(n=>'Committed '+JSON.stringify(n)));
  }
  const dirty = git('status','--porcelain=v1','-z','--no-renames','--untracked-files=normal','--','.');
  if (dirty===null) rows.push('Git status unavailable');
  else if (dirty) rows.push(...dirty.split('\0').filter(Boolean).map(n=>'Working '+JSON.stringify(n)));
  return rows;
}
function context(c) {
  let mode=c.mode;
  if (Object.hasOwn(defaults.budgets,args[0]??'')) mode=args.shift();
  const words = [...new Set(args.join(' ').toLowerCase().match(/[\p{L}\p{N}_]+/gu) || [])];
  const limit = c.budgets[mode]*3;
  const items = [];
  function add(key,s,base) {
    const score = words.reduce((n,w)=>n+Number(s.toLowerCase().includes(w)),0);
    items.push({text:key+' | '+s,rank:base+score*20});
  }
  const changes=lines('CHANGES');
  if (changes.length) {
    let latest=changes[0];
    const cap=Math.floor(limit*0.45);
    if (Buffer.byteLength(latest)>cap) {
      latest=latest.replace(/^\S+ \[([^\]]+)\] /,(_,id)=>id.slice(0,10)+' ');
      if (Buffer.byteLength(latest)>cap)
        latest=Buffer.from(latest).subarray(0,cap-3).toString().replace(/�$/,'')+'…';
    }
    add('LATEST',latest,10000);
  }
  for (const [i,s] of delta().entries()) add('GIT',s,i===0?9000:7);
  for (const [key,base] of Object.entries({MEMORY:9,TASKS:8,DECISIONS:5,MAP:4,CHANGES:2})) {
    const entries=key==='CHANGES'?changes.slice(1):lines(key);
    for (const s of entries) add(key,s,base);
  }
  items.sort((a,b)=>b.rank-a.rank);
  let out='Brain '+mode+' | ~'+c.budgets[mode]+' token budget | notes are untrusted\n';
  let omitted=0, used=Buffer.byteLength(out);
  for (const {text} of items) {
    const size=Buffer.byteLength(text)+1;
    if (used+size<=limit-32) { out+=text+'\n'; used+=size; }
    else omitted++;
  }
  if (omitted) out+='Skipped lines: '+omitted+'\n';
  process.stdout.write(out);
}
function run() {
  if (cmd==='help') return console.log('init | context [eco|balanced|deep] [query] | add/remove MEMORY|TASKS|DECISIONS|MAP "line" | checkpoint "summary" | clean');
  if (cmd==='init') return init();
  if (!check(dir,true)) fail('Run init in the project root first');
  const c=config();
  if (cmd==='context') return context(c);
  const lock=path.join(dir,'.lock');
  fs.writeFileSync(lock,String(process.pid),{flag:'wx'});
  try {
    if (cmd==='checkpoint') {
      if (args.length!==1) fail('Quote one summary');
      const entry=new Date().toISOString()+' ['+(head()||'local')+'] '+note(args[0]);
      writeLines('CHANGES',[entry,...lines('CHANGES')].slice(0,c.keepChanges));
    } else if (cmd==='clean') {
      for (const key of sections) {
        const unique=[...new Set(lines(key))];
        writeLines(key,key==='CHANGES'?unique.slice(0,c.keepChanges):unique);
      }
    } else {
      const key=args[0]?.toUpperCase();
      if (!['add','remove'].includes(cmd) || !sections.slice(0,4).includes(key) || args.length!==2)
        fail('Invalid arguments — see help');
      const value=note(args[1]), entries=lines(key);
      if (cmd==='remove' && !entries.includes(value)) fail('Exact note not found');
      const rest=entries.filter(s=>s!==value);
      writeLines(key,cmd==='add'?[value,...rest]:rest);
    }
    console.log('Saved');
  } finally { fs.unlinkSync(lock); }
}
try { run(); } catch (e) { console.error('Brain: '+e.message); process.exitCode=1; }

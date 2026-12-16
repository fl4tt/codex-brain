import {cpSync, mkdirSync, lstatSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const parent=join(homedir(),'.agents','skills');
const target=join(parent,'codex-brain');
const source=fileURLToPath(new URL('./skills/codex-brain/',import.meta.url));
if (lstatSync(target,{throwIfNoEntry:false})) {
  console.error('Already exists. Preserved existing installation at '+target);
  process.exitCode=1;
} else {
  mkdirSync(parent,{recursive:true});
  mkdirSync(target);
  cpSync(join(source,'..','..','LICENSE'),join(target,'LICENSE'));
  for (const name of ['SKILL.md','agents/openai.yaml','scripts/brain.mjs','assets/logo.svg'])
    cpSync(join(source,name),join(target,name),{recursive:true,force:false,errorOnExist:true});
  console.log('Installed at '+target);
}

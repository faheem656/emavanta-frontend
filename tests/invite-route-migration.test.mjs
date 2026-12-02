import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {cleanupLegacyInvite} from '../scripts/r56-invite-cleanup.mjs';
const put=(dir,relative,content)=>{const target=path.join(dir,relative);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,content);};
test('R56 overlay upgrades remove only the three retired invite route files and are idempotent',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'invite-upgrade-'));
 try{
  put(dir,'(auth)/invite/page.jsx','new page');for(const name of ['page.jsx','layout.jsx','loading.jsx'])put(dir,'(site)/invite/'+name,'old file');put(dir,'(site)/invite/custom-notes.txt','keep me');put(dir,'(site)/page.jsx','homepage');
  assert.equal(cleanupLegacyInvite(dir),3);assert.equal(cleanupLegacyInvite(dir),0);assert.equal(fs.readFileSync(path.join(dir,'(auth)/invite/page.jsx'),'utf8'),'new page');assert.equal(fs.readFileSync(path.join(dir,'(site)/invite/custom-notes.txt'),'utf8'),'keep me');assert.equal(fs.readFileSync(path.join(dir,'(site)/page.jsx'),'utf8'),'homepage');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('R56 cleanup refuses to remove an old route if the replacement is missing',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'invite-upgrade-'));try{put(dir,'(site)/invite/page.jsx','old page');assert.throws(()=>cleanupLegacyInvite(dir),/new invitation page is missing/);assert.ok(fs.existsSync(path.join(dir,'(site)/invite/page.jsx')));}finally{fs.rmSync(dir,{recursive:true,force:true});}
});

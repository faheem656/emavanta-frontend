import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import Module,{createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import React from 'react';
import Renderer,{act} from 'react-test-renderer';
import {transform} from 'next/dist/build/swc/index.js';
const require=createRequire(import.meta.url),root=fileURLToPath(new URL('../',import.meta.url));
const source=fs.readFileSync(path.join(root,'app/(auth)/invite/page.jsx'),'utf8');
const {code}=await transform(source,{filename:'invite.jsx',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
const flush=()=>new Promise(r=>setImmediate(r));
async function view(info={valid:true,email:'teammate@example.test',role:'viewer',organizationName:'Example Team',expiresAt:new Date(Date.now()+1800000).toISOString(),existingAccount:false},hash='#token='+'a'.repeat(64)){
 const old={window:globalThis.window,localStorage:globalThis.localStorage},calls=[],destinations=[],storage=new Map();
 globalThis.window={location:{hash,search:''},history:{replaceState:()=>{globalThis.window.location.hash='';}}};
 globalThis.localStorage={getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)};
 const post=async(url,payload)=>{calls.push({url,payload});if(url==='/team/invite/check')return info;if(url==='/team/invite/accept')return {ok:true,email:info.email,signInUrl:'/signin?workspace=team-123'};return {ok:true};};
 const filename=path.join(root,'tests/invite-ui.compiled.cjs'),mod=new Module(filename);mod.paths=Module._nodeModulePaths(path.dirname(filename));
 mod.require=id=>id==='next/navigation'?{useRouter:()=>({push:p=>destinations.push(p)})}:id==='next/link'?{__esModule:true,default:({children,...props})=>React.createElement('a',props,children)}:id==='../../../lib/api'?{post}:id==='../../../components/PageSkeleton'?{__esModule:true,default:()=>React.createElement('div',null,'loading')}:require(id);
 mod._compile(code,filename);let tree;
 await act(async()=>{tree=Renderer.create(React.createElement(mod.exports.default));await flush();});
 return {tree,calls,storage,destinations,cleanup:async()=>{await act(async()=>tree.unmount());for(const [k,v]of Object.entries(old)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}};
}
const fill=async(v,id,value)=>{await act(async()=>v.tree.root.findByProps({id}).props.onChange({target:{value}}));};
test('R55 security page removes both audit surfaces and the unnecessary audit verify request',()=>{
 const text=fs.readFileSync(path.join(root,'app/dashboard/security/page.jsx'),'utf8');assert.doesNotMatch(text,/Audit chain|audit\/verify|audit\/rechain|Open audit log|previous hash/);assert.match(text,/Change password/);assert.match(text,/Active sessions/);assert.match(text,/Two-factor auth/);
});
test('R55 team UI sends real invite email rather than exposing a copy-only access URL',()=>{
 const text=fs.readFileSync(path.join(root,'app/dashboard/team/page.jsx'),'utf8');assert.match(text,/Send invitation email/);assert.match(text,/Resend email/);assert.match(text,/Cancel invite/);assert.match(text,/30 minutes/);assert.doesNotMatch(text,/no email is sent|inviteUrl|Copy link|location.origin/);
 const layout=fs.readFileSync(path.join(root,'app/(auth)/invite/layout.jsx'),'utf8');assert.match(layout,/index:false/);assert.match(layout,/referrer:'no-referrer'/);
 const api=fs.readFileSync(path.join(root,'lib/api.js'),'utf8');assert.ok(api.includes('team\\/invite\\/(?:check|accept)'));
});
test('R55 new invite reads email token automatically and submits password without trusting a typed identity',async()=>{
 const v=await view();try{
  assert.equal(v.calls[0].url,'/team/invite/check');assert.equal(v.calls[0].payload.token,'a'.repeat(64));assert.equal(window.location.hash,'');
  await fill(v,'invite-password','A new safe password!');
  await act(async()=>{await v.tree.root.findByType('form').props.onSubmit({preventDefault(){}});await flush();});
  const accepted=v.calls.find(c=>c.url==='/team/invite/accept');assert.deepEqual(accepted.payload,{token:'a'.repeat(64),password:'A new safe password!'});assert.match(JSON.stringify(v.tree.toJSON()),/Welcome aboard/);
  v.storage.set('emavanta_token','another-session');const button=v.tree.root.findAllByType('button').find(b=>b.findAllByType('span').some(s=>s.children.includes('Continue to sign in')));
  await act(async()=>{await button.props.onClick();});assert.equal(v.storage.has('emavanta_token'),false);assert.deepEqual(v.destinations,['/signin?workspace=team-123']);
 }finally{await v.cleanup();}
});
test('R56 invitation form has only a locked email and create-password field, never a manual token or name',async()=>{
 const v=await view();try{
  assert.equal(v.tree.root.findAllByType('input').length,2);assert.equal(v.tree.root.findByProps({id:'invite-email'}).props.readOnly,true);assert.equal(v.tree.root.findByProps({id:'invite-email'}).props.value,'teammate@example.test');
  assert.equal(v.tree.root.findAllByProps({id:'invite-name'}).length,0);assert.equal(v.tree.root.findAllByProps({id:'invite-confirm'}).length,0);assert.doesNotMatch(JSON.stringify(v.tree.toJSON()),/Invite token|Enter the email the invite was sent/);
  await fill(v,'invite-password','short');await act(async()=>{await v.tree.root.findByType('form').props.onSubmit({preventDefault(){}});});assert.equal(v.calls.filter(c=>c.url==='/team/invite/accept').length,0);
 }finally{await v.cleanup();}
});
test('R56 password visibility can be toggled without submitting or exposing the invitation capability',async()=>{
 const v=await view();try{assert.equal(v.tree.root.findByProps({id:'invite-password'}).props.type,'password');await act(async()=>v.tree.root.findByProps({'aria-label':'Show password'}).props.onClick());assert.equal(v.tree.root.findByProps({id:'invite-password'}).props.type,'text');assert.equal(v.calls.length,1);}finally{await v.cleanup();}
});
test('R55 existing account joins without replacing its password',async()=>{
 const v=await view({email:'existing@example.test',role:'member',organizationName:'Team',expiresAt:new Date(Date.now()+1800000).toISOString(),existingAccount:true});try{assert.equal(v.tree.root.findAllByType('input').length,1);assert.equal(v.tree.root.findByProps({id:'invite-email'}).props.readOnly,true);await act(async()=>{await v.tree.root.findByType('form').props.onSubmit({preventDefault(){}});});assert.deepEqual(v.calls.find(c=>c.url==='/team/invite/accept').payload,{token:'a'.repeat(64)});}finally{await v.cleanup();}
});
test('R55 missing and expired invitation links offer recovery, not a usable signup form',async()=>{
 let v=await view(undefined,'');try{assert.equal(v.calls.length,0);assert.equal(v.tree.root.findAllByType('form').length,0);assert.match(JSON.stringify(v.tree.toJSON()),/No invitation link was found/);}finally{await v.cleanup();}
 v=await view({email:'expired@example.test',role:'member',expiresAt:new Date(Date.now()-1000).toISOString()});try{assert.equal(v.tree.root.findAllByType('form').length,0);assert.match(JSON.stringify(v.tree.toJSON()),/Invitation expired/);}finally{await v.cleanup();}
});

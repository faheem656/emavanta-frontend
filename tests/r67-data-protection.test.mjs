import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import Module,{createRequire} from 'node:module';import path from 'node:path';import {fileURLToPath} from 'node:url';
import React from 'react';import Renderer,{act} from 'react-test-renderer';import {transform} from 'next/dist/build/swc/index.js';
const require=createRequire(import.meta.url),root=fileURLToPath(new URL('../',import.meta.url)),read=p=>fs.readFileSync(path.join(root,p),'utf8');
async function load(name,mocks){const {code}=await transform(read('components/'+name+'.jsx'),{filename:name+'.jsx',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});const file=path.join(root,'tests/r67-component.cjs'),mod=new Module(file);mod.paths=Module._nodeModulePaths(path.dirname(file));mod.require=id=>id in mocks?mocks[id]:require(id);mod._compile(code,file);return mod.exports.default;}
const flush=()=>new Promise(r=>setImmediate(r));
test('mailbox editor saves a strict numeric allowance and reports success without losing account identity',async()=>{
 const calls=[],saved=[];const Widget=await load('MailboxDailyLimit',{'../lib/api':{patch:async(url,body)=>{calls.push({url,body});return {_id:'mail-1',dailyCap:body.dailyCap,dailyUsage:4};}}});let tree;
 await act(async()=>{tree=Renderer.create(React.createElement(Widget,{account:{_id:'mail-1',fromEmail:'sender@example.test',dailyCap:50,dailyUsage:4},onSaved:r=>saved.push(r)}));});
 assert.equal(tree.root.findByType('button').props.disabled,true);assert.equal(tree.root.findByProps({role:'progressbar'}).props['aria-valuenow'],4);
 await act(async()=>tree.root.findByType('input').props.onChange({target:{value:'125'}}));await act(async()=>{await tree.root.findByType('form').props.onSubmit({preventDefault(){}});});
 assert.deepEqual(calls,[{url:'/accounts/mail-1/limits',body:{dailyCap:125}}]);assert.equal(saved[0].dailyUsage,4);assert.match(tree.root.findByProps({role:'status'}).children.join(''),/saved/);await act(async()=>tree.unmount());
});
test('mailbox editor prevents invalid requests, displays server rejection, and disables retired connections',async()=>{
 let calls=0;const Widget=await load('MailboxDailyLimit',{'../lib/api':{patch:async()=>{calls++;throw Error('Permission denied');}}});let tree;const account={_id:'m',fromEmail:'s@example.test',dailyCap:2,dailyUsage:3};
 await act(async()=>{tree=Renderer.create(React.createElement(Widget,{account,onSaved(){}}));});
 for(const value of ['0','10001','1.5','']){await act(async()=>tree.root.findByType('input').props.onChange({target:{value}}));await act(async()=>tree.root.findByType('form').props.onSubmit({preventDefault(){}}));assert.match(tree.root.findByProps({role:'status'}).children.join(''),/whole number/);}assert.equal(calls,0);
 await act(async()=>tree.root.findByType('input').props.onChange({target:{value:'4'}}));await act(async()=>tree.root.findByType('form').props.onSubmit({preventDefault(){}}));assert.equal(calls,1);assert.match(tree.root.findByProps({role:'status'}).children.join(''),/Permission denied/);
 await act(async()=>tree.update(React.createElement(Widget,{account:{...account,connectionRetired:true},onSaved(){}})));assert.equal(tree.root.findByType('input').props.disabled,true);assert.equal(tree.root.findByType('button').props.disabled,true);await act(async()=>tree.unmount());
});
test('data protection summary renders verified, memory and unavailable states honestly',async()=>{
 for(const result of [{mode:'mongo',contentEncryption:'verified',searchMode:'exact'},{mode:'memory',contentEncryption:'not-verified'},null]){
  const Widget=await load('DataProtectionSummary',{'../lib/api':{getStrict:async()=>{if(!result)throw Error('offline');return result;}},'./Icon':{__esModule:true,default:()=>null}});let tree;await act(async()=>{tree=Renderer.create(React.createElement(Widget));await flush();});const text=JSON.stringify(tree.toJSON());assert.ok(text.includes(result?.contentEncryption==='verified'?'Selected-field encryption active':result?'Local validation only':'Status unavailable'));assert.ok(text.includes('metadata'));await act(async()=>tree.unmount());
 }
});
test('accounts, exact encrypted search and Security are integrated without adding frequent polling or browser secrets',()=>{
 assert.ok(read('components/AccountConnector.jsx').includes('<MailboxDailyLimit'));assert.ok(read('app/dashboard/security/page.jsx').includes('<DataProtectionSummary'));assert.ok(read('app/dashboard/contacts/page.jsx').includes("searchMode==='exact'"));
 const s=read('components/DataProtectionSummary.jsx');assert.equal(s.includes('setInterval'),false);assert.equal(s.includes('DB_LOCAL_MASTER_KEY'),false);assert.ok(s.includes('getStrict'));assert.ok(read('lib/api.js').includes('REQUIRED_API_SCHEMA = 14'));
});

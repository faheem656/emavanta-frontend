import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import Renderer,{act} from 'react-test-renderer';
import fs from 'node:fs';
import Module,{createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {transform} from 'next/dist/build/swc/index.js';
const require=createRequire(import.meta.url);
const source=fs.readFileSync(new URL('../components/SessionGate.jsx',import.meta.url),'utf8');
const compiled=await transform(source,{filename:'SessionGate.jsx',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
const flush=()=>new Promise(r=>setImmediate(r));

function environment(){
 const old={window:globalThis.window,document:globalThis.document,localStorage:globalThis.localStorage};
 const listeners=new Map(),storage=new Map([['emavanta_token','valid-token']]),redirects=[];
 globalThis.window={addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:name=>listeners.delete(name)};
 globalThis.document={visibilityState:'visible',addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:name=>listeners.delete(name)};
 globalThis.localStorage={getItem:k=>storage.get(k)||null,removeItem:k=>storage.delete(k)};
 let response=async()=>({user:{id:'real-user'}}),calls=0,loadingProps=null;const reads=[];
 const router={replace:path=>redirects.push(path)};
 const file=fileURLToPath(new URL('../components/SessionGate.compiled.cjs',import.meta.url));
 const mod=new Module(file);mod.paths=Module._nodeModulePaths(path.dirname(file));
 mod.require=id=>id==='next/navigation'?{useRouter:()=>router}:id==='../lib/api'?{getStrict:(path,options)=>{calls++;reads.push({path,options});return response();}}:id==='./SessionLoading'?{__esModule:true,default:props=>{loadingProps=props;return React.createElement('div',null,'loading');}}:require(id);
 mod._compile(compiled.code,mod.filename||'SessionGate.compiled.cjs');
 return {Component:mod.exports.default,listeners,storage,redirects,setResponse:fn=>{response=fn;},get calls(){return calls;},reads,get loadingProps(){return loadingProps;},cleanup:()=>{for(const [key,value]of Object.entries(old)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}}};
}

test('R50 idle background failure preserves mounted workspace; actual 401 still signs out',async()=>{
 const env=environment();let root,mounts=0,unmounts=0;const realNow=Date.now;let now=realNow();Date.now=()=>now;
 function Workspace(){React.useEffect(()=>{mounts++;return()=>unmounts++;},[]);return React.createElement('div',null,'workspace');}
 try{
  await act(async()=>{root=Renderer.create(React.createElement(env.Component,{mode:'dashboard'},React.createElement(Workspace)));await flush();});
  assert.match(JSON.stringify(root.toJSON()),/workspace/);assert.equal(mounts,1);
  env.setResponse(async()=>{throw Object.assign(Error('offline'),{code:'API_OFFLINE'});});
  now+=11*60*1000;
  await act(async()=>{env.listeners.get('visibilitychange')();await flush();});
  assert.match(JSON.stringify(root.toJSON()),/workspace/);assert.equal(unmounts,0);assert.equal(env.storage.get('emavanta_token'),'valid-token');
  env.setResponse(async()=>{throw Object.assign(Error('expired'),{status:401});});
  await act(async()=>{env.listeners.get('emavanta:session-invalid')();await flush();});
  assert.equal(env.storage.has('emavanta_token'),false);assert.deepEqual(env.redirects,['/signin']);assert.equal(unmounts,1);
 }finally{await act(async()=>root?.unmount());Date.now=realNow;env.cleanup();}
});

test('R50 simultaneous session signals share one check; a new token never renders before validation',async()=>{
 const env=environment();let root,resolve;
 try{
  await act(async()=>{root=Renderer.create(React.createElement(env.Component,{mode:'dashboard'},React.createElement('p',null,'workspace')));await flush();});
  env.setResponse(()=>new Promise(r=>resolve=r));
  await act(async()=>{env.listeners.get('emavanta:session-invalid')();env.listeners.get('emavanta:session-invalid')();});
  assert.equal(env.calls,2);assert.match(JSON.stringify(root.toJSON()),/workspace/);
  await act(async()=>{resolve({user:{id:'real-user'}});await flush();});
  env.storage.set('emavanta_token','different-token');
  await act(async()=>{env.listeners.get('storage')({key:'emavanta_token'});});
  assert.doesNotMatch(JSON.stringify(root.toJSON()),/workspace/);assert.match(JSON.stringify(root.toJSON()),/loading/);
  await act(async()=>{resolve({user:{id:'new-user'}});await flush();});
  assert.match(JSON.stringify(root.toJSON()),/workspace/);
 }finally{await act(async()=>root?.unmount());env.cleanup();}
});


function fakeTimers(){const originalSet=globalThis.setTimeout,originalClear=globalThis.clearTimeout,pending=new Set();globalThis.setTimeout=(fn,ms)=>{const entry={fn,ms};pending.add(entry);return entry;};globalThis.clearTimeout=entry=>pending.delete(entry);return {pending,run:async ms=>{const entry=[...pending].find(t=>t.ms===ms);assert.ok(entry,'Expected timer '+ms);pending.delete(entry);await entry.fn();await flush();},restore:()=>{globalThis.setTimeout=originalSet;globalThis.clearTimeout=originalClear;}};}
test('R63 session gate has a single bounded retry owner, retains token and exposes an actionable offline state',async()=>{
 const env=environment(),clock=fakeTimers();let root;env.setResponse(async()=>{throw Object.assign(Error('offline'),{code:'API_OFFLINE'});});
 try{await act(async()=>{root=Renderer.create(React.createElement(env.Component,{mode:'dashboard'},React.createElement('p',null,'private workspace')));await flush();});
  assert.equal(env.calls,1);assert.deepEqual(env.reads[0],{path:'/auth/me',options:{retry:false,probe:false,timeoutMs:8000}});assert.equal(env.loadingProps.problem,undefined);
  await act(async()=>{await clock.run(1000);});assert.equal(env.calls,2);
  await act(async()=>{await clock.run(2000);});assert.equal(env.calls,3);assert.match(env.loadingProps.problem,/could not reach/);assert.equal(clock.pending.size,0);assert.equal(env.storage.get('emavanta_token'),'valid-token');assert.doesNotMatch(JSON.stringify(root.toJSON()),/private workspace/);
  env.setResponse(async()=>({user:{id:'verified'}}));await act(async()=>{env.loadingProps.onRetry();await flush();});assert.equal(env.calls,4);assert.match(JSON.stringify(root.toJSON()),/private workspace/);
 }finally{await act(async()=>root?.unmount());clock.restore();env.cleanup();}
});
test('R63 a slow session shows feedback, but success renders immediately without any minimum delay',async()=>{
 const env=environment(),clock=fakeTimers();let root,resolve;env.setResponse(()=>new Promise(r=>resolve=r));
 try{await act(async()=>{root=Renderer.create(React.createElement(env.Component,{mode:'dashboard'},React.createElement('p',null,'private workspace')));});assert.equal(env.loadingProps.slow,false);
  await act(async()=>{await clock.run(6000);});assert.equal(env.loadingProps.slow,true);
  await act(async()=>{resolve({user:{id:'verified'}});await flush();});assert.match(JSON.stringify(root.toJSON()),/private workspace/);assert.equal(clock.pending.size,0);
 }finally{await act(async()=>root?.unmount());clock.restore();env.cleanup();}
});
test('R63 unmount cancels queued retry/feedback timers and pending responses cannot update the gate',async()=>{
 const env=environment(),clock=fakeTimers();let root;env.setResponse(async()=>{throw Object.assign(Error('down'),{status:503});});
 try{await act(async()=>{root=Renderer.create(React.createElement(env.Component,{mode:'dashboard'},React.createElement('p',null,'private')));await flush();});assert.ok(clock.pending.size>0);await act(async()=>root.unmount());assert.equal(clock.pending.size,0);assert.equal(env.calls,1);
 }finally{clock.restore();env.cleanup();}
});
test('R63 a same-tab token replacement during a session response never admits the stale identity',async()=>{
 const env=environment();let root,first,second;env.setResponse(()=>new Promise(r=>{if(!first)first=r;else second=r;}));
 try{await act(async()=>{root=Renderer.create(React.createElement(env.Component,{mode:'dashboard'},React.createElement('p',null,'private workspace')));});env.storage.set('emavanta_token','new-token');
  await act(async()=>{first({user:{id:'old-user'}});await flush();});assert.equal(env.calls,2);assert.doesNotMatch(JSON.stringify(root.toJSON()),/private workspace/);
  await act(async()=>{second({user:{id:'new-user'}});await flush();});assert.match(JSON.stringify(root.toJSON()),/private workspace/);assert.equal(env.storage.get('emavanta_token'),'new-token');
 }finally{await act(async()=>root?.unmount());env.cleanup();}
});

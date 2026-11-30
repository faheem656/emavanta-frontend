import test from 'node:test';
import assert from 'node:assert/strict';
import {createQuietRefresh,createReadCoordinator,DASHBOARD_REFRESH_MS} from '../lib/quiet-refresh.mjs';
const clock=()=>{let timers=[];const delays=[];return {schedule:(fn,ms)=>{const t={fn,ms};timers.push(t);delays.push(ms);return t;},cancel:t=>{timers=timers.filter(x=>x!==t);},run:()=>{const t=timers.shift();assert.ok(t);return t.fn();},get timers(){return timers;},delays};};

test('R49 dashboard loads explicitly once and next refresh is 10 minutes after completion',async()=>{
 const c=clock();let calls=0;const q=createQuietRefresh({...c,task:async()=>++calls});
 assert.equal(calls,0);await q.refresh();assert.equal(calls,1);assert.equal(DASHBOARD_REFRESH_MS,600000);assert.deepEqual(c.delays,[600000]);
 await c.run();assert.equal(calls,2);assert.equal(c.delays.at(-1),600000);q.stop();assert.equal(c.timers.length,0);
});
test('R49 hidden/offline pages skip scheduled network and failures back off instead of looping',async()=>{
 const c=clock();let calls=0,visible=true,online=true,fail=false;
 const q=createQuietRefresh({...c,task:async()=>{calls++;if(fail)throw Error('offline');},isVisible:()=>visible,isOnline:()=>online});
 await q.refresh();visible=false;await c.run();assert.equal(calls,1);visible=true;online=false;await c.run();assert.equal(calls,1);
 online=true;fail=true;await c.run();assert.equal(calls,2);assert.equal(c.delays.at(-1),1200000);
 await c.run();assert.equal(c.delays.at(-1),1800000);fail=false;await c.run();assert.equal(c.delays.at(-1),600000);q.stop();
});
test('R49 manual/automatic refresh coalesces, never overlaps and ignores unmounted results',async()=>{
 const c=clock();let resolve,calls=0,results=0;
 const q=createQuietRefresh({...c,task:()=>{calls++;return new Promise(r=>resolve=r);},onResult:()=>results++});
 const first=q.refresh(),second=q.refresh();assert.equal(first,second);await Promise.resolve();assert.equal(calls,1);assert.equal(c.timers.length,0);
 q.stop();resolve('done');await first;assert.equal(results,0);assert.equal(c.timers.length,0);
});
test('R49 StrictMode-style cleanup before the initial microtask does not start abandoned work',async()=>{
 let calls=0;const c=clock();const q=createQuietRefresh({...c,task:async()=>calls++});
 const pending=q.refresh();q.stop();await pending;assert.equal(calls,0);
});
test('R49 read coordinator limits concurrency, dedupes pending reads and does not cache completed data',async()=>{
 let active=0,peak=0,calls=0;
 const read=createReadCoordinator({identity:()=> 'session-a',read:async path=>{active++;calls++;peak=Math.max(peak,active);await new Promise(r=>setImmediate(r));active--;return path;}});
 const first=read('/same');assert.equal(first,read('/same'));
 await Promise.all([first,...Array.from({length:8},(_,i)=>read('/path-'+i))]);
 await new Promise(r=>setImmediate(r));assert.equal(peak,3);assert.equal(calls,9);
 await read('/same');assert.equal(calls,10);
});
test('R49 queued reads from an old session are rejected, not executed under the next session',async()=>{
 let identity='a',release,calls=[];
 const read=createReadCoordinator({concurrency:1,identity:()=>identity,read:path=>{calls.push(path);return path==='/first'?new Promise(r=>release=r):Promise.resolve(path);}});
 const a=read('/first');await Promise.resolve();const old=read('/old');const rejection=assert.rejects(old,e=>e.code==='SESSION_CHANGED');
 identity='b';const fresh=read('/fresh');release('ok');await Promise.all([a,rejection,fresh]);assert.deepEqual(calls,['/first','/fresh']);
});

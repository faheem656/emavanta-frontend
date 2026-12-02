import test from 'node:test';
import assert from 'node:assert/strict';
import {startLivePolling,detailLiveDelay,mergeLiveCampaign} from '../lib/live-polling.mjs';
const clock=()=>{let pending=[];return {schedule:(fn,ms)=>{const t={fn,ms};pending.push(t);return t;},cancel:t=>pending=pending.filter(p=>p!==t),run:()=>pending.shift().fn(),get pending(){return pending;}};};
const flush=()=>new Promise(r=>setImmediate(r));
test('R53 detail cadence is live for active campaigns; idle pages are slower',()=>{
 for(const s of ['queued','launching','running'])assert.equal(detailLiveDelay(s),5000);
 assert.equal(detailLiveDelay('draft'),60000);assert.equal(detailLiveDelay('completed'),15000);
});
test('R53 lightweight polling does not overlap, ignores late results and cleans listeners',async()=>{
 const c=clock(),events=new EventTarget(),visibilityEvents=new EventTarget();let resolve,requests=0,results=0;
 const controller=startLivePolling({...c,events,visibilityEvents,task:()=>{requests++;return new Promise(r=>resolve=r);},onResult:()=>results++});
 await flush();assert.equal(requests,1);events.dispatchEvent(new Event('focus'));assert.equal(requests,1);assert.equal(c.pending.length,0);
 controller.stop();resolve({});await flush();assert.equal(results,0);assert.equal(c.pending.length,0);
 events.dispatchEvent(new Event('online'));visibilityEvents.dispatchEvent(new Event('visibilitychange'));await flush();assert.equal(requests,1);
});
test('R53 hidden/offline screens skip network; visibility/online wake triggers a fresh read',async()=>{
 const c=clock(),events=new EventTarget(),visibilityEvents=new EventTarget();let visible=false,online=true,requests=0,time=10000;
 const controller=startLivePolling({...c,events,visibilityEvents,now:()=>time,isVisible:()=>visible,isOnline:()=>online,task:async()=>++requests});
 await flush();assert.equal(requests,0);await c.run();assert.equal(requests,0);
 visible=true;online=false;visibilityEvents.dispatchEvent(new Event('visibilitychange'));await flush();assert.equal(requests,0);
 online=true;events.dispatchEvent(new Event('online'));await flush();assert.equal(requests,1);
 time+=1000;events.dispatchEvent(new Event('focus'));await flush();assert.equal(requests,1,'focus storms are throttled');
 time+=4000;visibilityEvents.dispatchEvent(new Event('visibilitychange'));await flush();assert.equal(requests,2);controller.stop();
});
test('R53 failures retain last data and back off; successful read restores cadence',async()=>{
 const c=clock();let fail=true,errors=0;
 const controller=startLivePolling({...c,immediate:false,delay:()=>5000,task:async()=>{if(fail)throw Error('offline');return 'ok';},onError:()=>errors++});
 await c.run();assert.equal(errors,1);assert.equal(c.pending[0].ms,10000);await c.run();assert.equal(c.pending[0].ms,20000);
 fail=false;await c.run();assert.equal(c.pending[0].ms,5000);controller.stop();
});
test('R53 live merges retain historical chart/problem details and untouched campaign settings',()=>{
 const previous={campaign:{_id:'a',name:'Name',sendPolicy:{dailyCap:10}},timeline:{day:{sent:1}},problems:[{reason:'late failure'}],summary:{sent:1}};
 const result=mergeLiveCampaign(previous,{campaign:{_id:'a',status:'queued'},summary:{sent:8},percentages:{progress:50},progress:{sent:8}});
 assert.equal(result.campaign.name,'Name');assert.equal(result.campaign.sendPolicy.dailyCap,10);assert.equal(result.summary.sent,8);assert.deepEqual(result.timeline,previous.timeline);assert.equal(result.problems.length,1);
});

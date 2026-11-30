import test from 'node:test';
import assert from 'node:assert/strict';
import {startCampaignPolling,campaignRefreshDelay} from '../lib/campaign-polling.mjs';
const clock=()=>{let pending=[],history=[];return {
 schedule:(fn,ms)=>{const timer={fn,ms};pending.push(timer);history.push(ms);return timer;},
 cancel:timer=>{pending=pending.filter(t=>t!==timer);},
 run:()=>{const timer=pending.shift();assert.ok(timer);return timer.fn();},
 get pending(){return pending;},history
};};
test('refresh starts after 2 min active / 5 min inactive, with no immediate request',async()=>{
 assert.equal(campaignRefreshDelay('queued'),120000);assert.equal(campaignRefreshDelay('completed'),300000);
 let count=0,status='queued';const c=clock();
 const stop=startCampaignPolling({...c,task:async()=>++count,getStatus:()=>status});
 assert.equal(count,0);assert.deepEqual(c.history,[120000]);
 status='paused';await c.run();assert.equal(count,1);assert.equal(c.history.at(-1),300000);
 stop();assert.equal(c.pending.length,0);
});
test('hidden/offline pages make no requests and resume only at a scheduled tick',async()=>{
 const c=clock();let count=0,visible=false,online=true;
 const stop=startCampaignPolling({...c,task:async()=>++count,isVisible:()=>visible,isOnline:()=>online});
 await c.run();assert.equal(count,0);visible=true;online=false;await c.run();assert.equal(count,0);
 online=true;await c.run();assert.equal(count,1);stop();
});
test('slow requests cannot overlap and a stopped page ignores their result',async()=>{
 const c=clock();let resolve,count=0,results=0;
 const stop=startCampaignPolling({...c,task:()=>{count++;return new Promise(r=>{resolve=r;});},onResult:()=>results++});
 const running=c.run();assert.equal(count,1);assert.equal(c.pending.length,0);
 stop();resolve('done');await running;assert.equal(results,0);assert.equal(c.pending.length,0);
});
test('failures back off without immediate retries; success resets cadence',async()=>{
 const c=clock();let fail=true,errors=0;
 const stop=startCampaignPolling({...c,task:async()=>{if(fail)throw Error('offline');return 'ok';},onError:()=>errors++});
 for(let i=0;i<4;i++)await c.run();assert.equal(errors,4);
 assert.deepEqual(c.history,[120000,240000,480000,900000,900000]);
 fail=false;await c.run();assert.equal(c.history.at(-1),120000);stop();
});

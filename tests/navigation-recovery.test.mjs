import test from 'node:test';
import assert from 'node:assert/strict';
import {recoveryTarget,createNavigationRecovery} from '../lib/navigation-recovery.mjs';
const base={current:'https://app.test/dashboard',origin:'https://app.test'};
test('R50 only deliberate same-origin dashboard route changes qualify for recovery',()=>{
 assert.equal(recoveryTarget({...base,href:'/dashboard/contacts'}),'/dashboard/contacts');
 for(const more of [{href:'/dashboard'},{href:'https://else.test/dashboard'},{href:'/dashboard/contacts',modified:true},{href:'/dashboard/contacts',button:1},{href:'/dashboard/contacts',target:'_blank'},{href:'/signin'}])assert.equal(recoveryTarget({...base,...more}),null);
});
test('R50 a stalled explicit navigation has one fallback; normal navigation, offline tabs and cleanup do not reload',()=>{
 let callback,current='/dashboard',online=true,navigated=[];
 const q=createNavigationRecovery({getCurrent:()=>current,isOnline:()=>online,navigate:x=>navigated.push(x),schedule:(fn,ms)=>{callback=fn;assert.equal(ms,15000);return 1;},cancel:()=>{}});
 q.begin('/dashboard/contacts');current='/dashboard/contacts';callback();assert.deepEqual(navigated,[]);
 q.begin('/dashboard/campaigns');online=false;callback();assert.deepEqual(navigated,[]);
 online=true;q.begin('/dashboard/billing');q.clear();callback();assert.deepEqual(navigated,[]);
 q.begin('/dashboard/subscriptions');callback();callback();assert.deepEqual(navigated,['/dashboard/subscriptions']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {getStrict,post} from '../lib/api.js';

test('R49 dashboard timeout/network failure is one attempt, not three retries',async()=>{
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async()=>{calls++;throw Error('network');};
 try{await assert.rejects(getStrict('/analytics/overview',{retry:false,probe:false}));assert.equal(calls,1);}finally{globalThis.fetch=original;}
});
test('R49 dashboard 5xx does not fan out retries or health probes',async()=>{
 const original=globalThis.fetch;const calls=[];
 globalThis.fetch=async(path,options)=>{calls.push(path);assert.equal('retry' in options,false);assert.equal('probe' in options,false);return {ok:false,status:503,text:async()=>JSON.stringify({error:{message:'Temporarily unavailable'}})};};
 try{await assert.rejects(getStrict('/analytics/tracking',{retry:false,probe:false}));assert.deepEqual(calls,['/api/v1/analytics/tracking']);}finally{globalThis.fetch=original;}
});
test('R49 default strict GET retries remain available to existing authentication/verification callers',async()=>{
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async()=>{calls++;if(calls===1)throw Error('network');return {ok:true,status:200,text:async()=>JSON.stringify({user:{id:'test-user'}})};};
 try{const r=await getStrict('/auth/me');assert.equal(r.user.id,'test-user');assert.equal(calls,2);}finally{globalThis.fetch=original;}
});
test('R49 verification/sending writes are still never automatically retried',async()=>{
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async()=>{calls++;throw Error('network');};
 try{await assert.rejects(post('/contacts/verify',{contactIds:['test']}));assert.equal(calls,1);}finally{globalThis.fetch=original;}
});

test('R63 per-request timeout controls the signal, not fetch options or retry defaults',async()=>{
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async(path,options)=>{calls++;assert.equal('timeoutMs' in options,false);assert.ok(options.signal);assert.equal(options.signal.aborted,false);return {ok:true,status:200,text:async()=>JSON.stringify({user:{id:'test-user'}})};};
 try{const response=await getStrict('/auth/me',{timeoutMs:8000,retry:false,probe:false});assert.equal(response.user.id,'test-user');assert.equal(calls,1);}finally{globalThis.fetch=original;}
});

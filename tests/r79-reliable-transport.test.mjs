import test from 'node:test';import assert from 'node:assert/strict';
import {CompactEncrypt,compactDecrypt,generateKeyPair,exportJWK,importJWK} from 'jose';
import {createPayloadTransport} from '../lib/payload-transport.mjs';
const pair=await generateKeyPair('RSA-OAEP-256',{modulusLength:2048,extractable:true}),jwk={...await exportJWK(pair.publicKey),kid:'r79-functional-fixture',alg:'RSA-OAEP-256',use:'enc',key_ops:['encrypt']};
function fixture(failures=1,type='empty'){
 let discovery=0,exchanges=0;const ids=[];
 const fetcher=async(url,config)=>{
  if(url.endsWith('/keys')){discovery++;await new Promise(r=>setTimeout(r,10));return Response.json({version:1,protocol:'JWE',alg:'RSA-OAEP-256',enc:'A256GCM',key:jwk});}
  exchanges++;const {plaintext}=await compactDecrypt(JSON.parse(config.body).jwe,pair.privateKey);const p=JSON.parse(new TextDecoder().decode(plaintext));ids.push(p.id);
  if(exchanges<=failures){if(type==='503')return new Response('Busy',{status:503});if(type==='html')return new Response('<html>Busy</html>');if(type==='403')return Response.json({error:{code:'DENIED'}},{status:403});return new Response('');}
  const result={version:1,id:p.id,path:p.path,method:p.method,status:200,body:JSON.stringify({items:[{id:'contact-1'}]}),contentType:'application/json',issuedAt:Date.now()};
  const key=await importJWK(p.responseKey,'RSA-OAEP-256');const jwe=await new CompactEncrypt(new TextEncoder().encode(JSON.stringify(result))).setProtectedHeader({alg:'RSA-OAEP-256',enc:'A256GCM',typ:'emavanta-response+jwe'}).encrypt(key);return Response.json({version:1,jwe});
 };return {send:createPayloadTransport({fetcher}),stats:()=>({discovery,exchanges,ids})};
}
test('R79 Contacts read recovers from empty-200/HTML/503 using fresh bound requests, not plaintext',async()=>{
 for(const type of ['empty','html','503']){const f=fixture(1,type);const r=await f.send('/api/v1/contacts');assert.equal((await r.json()).items[0].id,'contact-1');const s=f.stats();assert.equal(s.exchanges,2);assert.equal(s.discovery,1);assert.equal(new Set(s.ids).size,2);}
});
test('R79 repeated empty response is bounded and surfaces nontechnical load message with private diagnostic stage',async()=>{
 const f=fixture(9);await assert.rejects(f.send('/api/v1/contacts'),e=>e.code==='PAYLOAD_RESPONSE_INVALID'&&e.stage==='envelope'&&!/server|reload|encrypted/i.test(e.message));assert.equal(f.stats().exchanges,3);
});
test('R79 writes never repeat after an empty, HTML or unavailable response; permission failures do not retry',async()=>{
 for(const type of ['empty','html','503']){const f=fixture(1,type);await assert.rejects(f.send('/api/v1/contacts',{method:'POST',headers:{'content-type':'application/json'},body:'{}'}));assert.equal(f.stats().exchanges,1);}
 const denied=fixture(1,'403');await assert.rejects(denied.send('/api/v1/contacts'));assert.equal(denied.stats().exchanges,1);
});
test('R79 explicit no-retry and canceled read do not trigger hidden retries',async()=>{
 const f=fixture(10);await assert.rejects(f.send('/api/v1/contacts',{retry:false}));assert.equal(f.stats().exchanges,1);
 const g=fixture(10),ctl=new AbortController();ctl.abort();await assert.rejects(g.send('/api/v1/contacts',{signal:ctl.signal}));assert.equal(g.stats().exchanges,0);
});

import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {CompactEncrypt,compactDecrypt,generateKeyPair,exportJWK,importJWK} from 'jose';
import {createPayloadTransport} from '../lib/payload-transport.mjs';
const server=await generateKeyPair('RSA-OAEP-256',{modulusLength:2048,extractable:true}),publicKey={...await exportJWK(server.publicKey),kid:'frontend-test-key',alg:'RSA-OAEP-256',use:'enc',key_ops:['encrypt']},encoder=new TextEncoder();
function fixture(mode='normal'){
 const calls=[],packets=[];const fetcher=async(url,options)=>{
  calls.push({url,options});if(url==='/api/v1/secure/keys')return Response.json({version:1,protocol:'JWE',alg:'RSA-OAEP-256',enc:'A256GCM',key:publicKey});
  assert.equal(url,'/api/v1/secure/exchange');assert.equal(options.method,'POST');assert.equal(options.headers.authorization,undefined);assert.equal(options.body.includes('private@example.test'),false);assert.equal(options.body.includes('fixture-bearer'),false);
  const outer=JSON.parse(options.body),{plaintext}=await compactDecrypt(outer.jwe,server.privateKey,{keyManagementAlgorithms:['RSA-OAEP-256'],contentEncryptionAlgorithms:['A256GCM']});const packet=JSON.parse(new TextDecoder().decode(plaintext));packets.push(packet);
  assert.equal(packet.responseKey.d,undefined);
  if(mode==='plaintext')return Response.json({email:'should not be accepted'});
  if(mode==='rotated')return Response.json({error:{code:'PAYLOAD_KEY_ROTATED'}},{status:409});
  const result={version:1,id:mode==='wrong-id'?'other-request':packet.id,method:packet.method,path:packet.path,status:mode==='unauth'?401:200,body:JSON.stringify(mode==='unauth'?{error:{code:'UNAUTHORIZED',message:'Sign in'}}:{email:'private@example.test'}),contentType:'application/json',issuedAt:Date.now()};
  const key=await importJWK(packet.responseKey,'RSA-OAEP-256'),jwe=await new CompactEncrypt(encoder.encode(JSON.stringify(result))).setProtectedHeader({alg:'RSA-OAEP-256',enc:'A256GCM',typ:'emavanta-response+jwe'}).encrypt(key);return Response.json({version:1,jwe});
 };
 return {calls,packets,send:createPayloadTransport({fetcher})};
}
test('R68 browser JWE hides JSON and bearer, decrypts responses, and coalesces key discovery',async()=>{
 const f=fixture(),config={method:'POST',headers:{authorization:'Bearer fixture-bearer','content-type':'application/json'},body:JSON.stringify({email:'private@example.test'})};
 const responses=await Promise.all([f.send('/api/v1/auth/login',config),f.send('/api/v1/contacts',config)]);assert.ok(responses.every(r=>r.status===200));assert.equal((await responses[0].json()).email,'private@example.test');assert.equal(f.calls.filter(c=>c.url.endsWith('/keys')).length,1);assert.notEqual(f.packets[0].id,f.packets[1].id);assert.equal(f.packets[0].headers.authorization,'Bearer fixture-bearer');
});
test('R68 plaintext responses, unbound IDs and unencrypted fallback are rejected without retrying writes',async()=>{
 for(const mode of ['plaintext','wrong-id']){const f=fixture(mode);await assert.rejects(f.send('/api/v1/auth/login',{method:'POST'}),{code:'PAYLOAD_RESPONSE_INVALID'});assert.equal(f.calls.length,2);}
 const f=fixture('rotated');await assert.rejects(f.send('/api/v1/auth/login',{method:'POST'}),{code:'PAYLOAD_KEY_ROTATED'});assert.equal(f.calls.length,2);await assert.rejects(f.send('/api/v1/auth/login',{method:'POST'}),{code:'PAYLOAD_KEY_ROTATED'});assert.equal(f.calls.filter(c=>c.url.endsWith('/keys')).length,2);
});
test('R68 encrypted 401 remains a 401 for existing session handling',async()=>{
 const f=fixture('unauth'),r=await f.send('/api/v1/auth/me');assert.equal(r.status,401);assert.equal(r.ok,false);assert.equal((await r.json()).error.code,'UNAUTHORIZED');
});
test('R68 browser rejects insecure origins before reading/sending sensitive values',async()=>{
 const old=globalThis.window;globalThis.window={location:{protocol:'http:',hostname:'public.example.test'}};const f=fixture();try{await assert.rejects(f.send('/api/v1/auth/login',{method:'POST'}),{code:'HTTPS_REQUIRED'});assert.equal(f.calls.length,0);}finally{if(old===undefined)delete globalThis.window;else globalThis.window=old;}
});
test('R68 login, dashboard API, hosted form submissions and Security use the channel, not hardcoded secrets',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');assert.ok(read('lib/api.js').includes('await payloadFetch(`/api/v1${path}`, config)'));assert.ok(read('lib/api.js').includes("startsWith('PAYLOAD_')"));assert.ok(read('app/f/[slug]/HostedForm.jsx').includes('await payloadFetch('));assert.ok(read('app/dashboard/security/page.jsx').includes('<PayloadProtectionSummary/>'));assert.ok(read('lib/payload-transport.mjs').includes('extractable:false'));assert.ok(!read('lib/payload-transport.mjs').includes('NEXT_PUBLIC_PAYLOAD_PRIVATE'));assert.ok(read('lib/api.js').includes('REQUIRED_API_SCHEMA = 14'));
});

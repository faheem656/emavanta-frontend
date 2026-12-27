import {CompactEncrypt,compactDecrypt,importJWK,generateKeyPair,exportJWK} from 'jose';
import {assertBrowserTransport} from './transport.mjs';
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const fail=(code,message)=>Object.assign(new Error(message),{code});

/** Standard JOSE/JWE only. No shared browser secret and no plaintext network fallback. */
export function createPayloadTransport({fetcher=(...args)=>fetch(...args),now=()=>Date.now()}={}){
 let publicKeyPromise,publicKeyUntil=0,responseKeys;
 const keys=async signal=>{
  if(!publicKeyPromise||now()>=publicKeyUntil){
   publicKeyUntil=now()+300000;
   publicKeyPromise=(async()=>{
    const res=await fetcher('/api/v1/secure/keys',{cache:'no-store',credentials:'same-origin',signal});
    if(!res.ok)throw fail('PAYLOAD_UNAVAILABLE','Secure connection setup is unavailable. Reload or contact support.');
    const data=await res.json();const key=data?.key;
    if(data.version!==1||data.protocol!=='JWE'||data.alg!=='RSA-OAEP-256'||data.enc!=='A256GCM'||!key||key.kty!=='RSA'||typeof key.kid!=='string'||typeof key.n!=='string'||!/^[A-Za-z0-9_-]{342,683}$/.test(key.n)||key.e!=='AQAB'||Object.keys(key).some(k=>!['kty','n','e','kid','alg','use','key_ops'].includes(k)))throw fail('PAYLOAD_UNAVAILABLE','The secure connection settings could not be verified.');
    return {kid:key.kid,key:await importJWK(key,'RSA-OAEP-256')};
   })().catch(e=>{publicKeyPromise=null;throw e;});
  }
  responseKeys ||= generateKeyPair('RSA-OAEP-256',{modulusLength:2048,extractable:false}).then(async pair=>({...pair,publicJwk:await exportJWK(pair.publicKey)})).catch(e=>{responseKeys=null;throw e;});
  const [server,browser]=await Promise.all([publicKeyPromise,responseKeys]);return {server,browser};
 };
 return async function encryptedFetch(url,config={}){
  assertBrowserTransport();
  if(!globalThis.crypto?.subtle||!globalThis.crypto?.randomUUID)throw fail('PAYLOAD_UNAVAILABLE','This browser needs a secure HTTPS connection and Web Crypto support.');
  if(typeof url!=='string'||!url.startsWith('/api/v1/')||url.startsWith('/api/v1/secure/'))throw fail('PAYLOAD_INVALID_TARGET','This request cannot use the secure connection.');
  const method=String(config.method||'GET').toUpperCase(),headers={};
  for(const [name,value]of new Headers(config.headers||{})){
   if(!['authorization','content-type','x-api-key'].includes(name))throw fail('PAYLOAD_INVALID_HEADERS','Unsupported secure request header.');headers[name]=value;
  }
  const body=config.body??null;
  if(body!==null&&typeof body!=='string')throw fail('PAYLOAD_INVALID_BODY','Secure requests must use JSON data.');
  const {server,browser}=await keys(config.signal),id=crypto.randomUUID(),issuedAt=now();
  let encrypted;
  try{encrypted=await new CompactEncrypt(encoder.encode(JSON.stringify({version:1,id,issuedAt,expiresAt:issuedAt+90000,method,path:url,headers,body,responseKey:browser.publicJwk}))).setProtectedHeader({alg:'RSA-OAEP-256',enc:'A256GCM',typ:'emavanta-request+jwe',kid:server.kid}).encrypt(server.key);}catch{throw fail('PAYLOAD_ENCRYPTION_FAILED','The request could not be encrypted. No unencrypted request was sent.');}
  const outer=await fetcher('/api/v1/secure/exchange',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',cache:'no-store',signal:config.signal,body:JSON.stringify({version:1,jwe:encrypted})});
  if(!outer.ok){
   const error=await outer.json().catch(()=>({}));
   if(error?.error?.code==='PAYLOAD_KEY_ROTATED'){publicKeyPromise=null;throw fail('PAYLOAD_KEY_ROTATED','Secure connection keys changed. Please retry; this request was not dispatched.');}
   throw fail('PAYLOAD_EXCHANGE_FAILED',outer.status===409?'This secure request was already received. Check the action status before trying again.':'The secure request could not be completed. If you submitted an action, check its status before trying again.');
  }
  try{
   const envelope=await outer.json();if(envelope.version!==1||typeof envelope.jwe!=='string'||envelope.jwe.length>34*1024*1024)throw Error();
   const {plaintext,protectedHeader}=await compactDecrypt(envelope.jwe,browser.privateKey,{keyManagementAlgorithms:['RSA-OAEP-256'],contentEncryptionAlgorithms:['A256GCM']});
   if(protectedHeader.typ!=='emavanta-response+jwe'||Object.keys(protectedHeader).some(k=>!['alg','enc','typ'].includes(k)))throw Error();
   const result=JSON.parse(decoder.decode(plaintext));
   if(result.version!==1||result.id!==id||result.method!==method||result.path!==url||!Number.isInteger(result.status)||result.status<200||result.status>599||typeof result.body!=='string'||typeof result.contentType!=='string'||!Number.isInteger(result.issuedAt)||Math.abs(now()-result.issuedAt)>180000)throw Error();
   return new Response(method==='HEAD'||[204,205,304].includes(result.status)?null:result.body,{status:result.status,headers:{'content-type':result.contentType,'cache-control':'no-store'}});
  }catch{throw fail('PAYLOAD_RESPONSE_INVALID','The encrypted response could not be verified. If you submitted an action, check its status before trying again.');}
 };
}
const browserTransport=createPayloadTransport();
// Server rendering/unit callers have no browser key. Real browser requests ALWAYS use JWE.
export const payloadFetch=(url,config)=>typeof window==='undefined'?fetch(url,config):browserTransport(url,config);

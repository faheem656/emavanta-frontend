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
    const res=await fetcher('/api/v1/secure/keys',{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(10000)});
    if(!res.ok)throw fail('PAYLOAD_UNAVAILABLE','We could not establish a secure connection. Please try again.');
    const data=await res.json();const key=data?.key;
    if(data.version!==1||data.protocol!=='JWE'||data.alg!=='RSA-OAEP-256'||data.enc!=='A256GCM'||!key||key.kty!=='RSA'||typeof key.kid!=='string'||typeof key.n!=='string'||!/^[A-Za-z0-9_-]{342,683}$/.test(key.n)||key.e!=='AQAB'||Object.keys(key).some(k=>!['kty','n','e','kid','alg','use','key_ops'].includes(k)))throw fail('PAYLOAD_UNAVAILABLE','The secure connection settings could not be verified.');
    return {kid:key.kid,key:await importJWK(key,'RSA-OAEP-256')};
   })().catch(e=>{publicKeyPromise=null;throw String(e?.code||'').startsWith('PAYLOAD_')?e:Object.assign(fail('PAYLOAD_UNAVAILABLE','We could not establish a secure connection. Please try again.'),{stage:'discovery'});});
  }
  responseKeys ||= generateKeyPair('RSA-OAEP-256',{modulusLength:2048,extractable:false}).then(async pair=>({...pair,publicJwk:await exportJWK(pair.publicKey)})).catch(e=>{responseKeys=null;throw e;});
  const [server,browser]=await Promise.all([publicKeyPromise,responseKeys]);return {server,browser};
 };
 async function exchange(url,config={}){
  assertBrowserTransport();
  config.signal?.throwIfAborted();
  if(!globalThis.crypto?.subtle||!globalThis.crypto?.randomUUID)throw fail('PAYLOAD_UNAVAILABLE','This browser needs a secure HTTPS connection and Web Crypto support.');
  if(typeof url!=='string'||!url.startsWith('/api/v1/')||url.startsWith('/api/v1/secure/'))throw fail('PAYLOAD_INVALID_TARGET','This request cannot use the secure connection.');
  const method=String(config.method||'GET').toUpperCase(),headers={};
  for(const [name,value]of new Headers(config.headers||{})){
   if(!['authorization','content-type','x-api-key'].includes(name))throw fail('PAYLOAD_INVALID_HEADERS','Unsupported secure request header.');headers[name]=value;
  }
  const body=config.body??null;
  if(body!==null&&typeof body!=='string')throw fail('PAYLOAD_INVALID_BODY','Secure requests must use JSON data.');
  const {server,browser}=await keys(config.signal);config.signal?.throwIfAborted();
  const id=crypto.randomUUID(),issuedAt=now();
  let encrypted;
  try{encrypted=await new CompactEncrypt(encoder.encode(JSON.stringify({version:1,id,issuedAt,expiresAt:issuedAt+90000,method,path:url,headers,body,responseKey:browser.publicJwk}))).setProtectedHeader({alg:'RSA-OAEP-256',enc:'A256GCM',typ:'emavanta-request+jwe',kid:server.kid}).encrypt(server.key);}catch{throw fail('PAYLOAD_ENCRYPTION_FAILED','The request could not be encrypted. No unencrypted request was sent.');}
  const outer=await fetcher('/api/v1/secure/exchange',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',cache:'no-store',signal:config.signal,body:JSON.stringify({version:1,jwe:encrypted})});
  if(!outer.ok){
   const error=await outer.json().catch(()=>({}));
   if(error?.error?.code==='PAYLOAD_KEY_ROTATED'){publicKeyPromise=null;throw fail('PAYLOAD_KEY_ROTATED','Secure connection keys changed. Please retry; this request was not dispatched.');}
   throw Object.assign(fail('PAYLOAD_EXCHANGE_FAILED','We could not confirm the result. Check its status before submitting again.'),{status:outer.status,retryable:[408,425,429,500,502,503,504].includes(outer.status)});
  }
  let stage='envelope';
  try{
   const envelope=await outer.json();if(envelope.version!==1||typeof envelope.jwe!=='string'||envelope.jwe.length>34*1024*1024)throw Error();
   stage='decrypt';
   const {plaintext,protectedHeader}=await compactDecrypt(envelope.jwe,browser.privateKey,{keyManagementAlgorithms:['RSA-OAEP-256'],contentEncryptionAlgorithms:['A256GCM']});
   stage='header';
   if(protectedHeader.typ!=='emavanta-response+jwe'||Object.keys(protectedHeader).some(k=>!['alg','enc','typ'].includes(k)))throw Error();
   stage='content';
   const result=JSON.parse(decoder.decode(plaintext));
   stage='binding';
   if(result.version!==1||result.id!==id||result.method!==method||result.path!==url||!Number.isInteger(result.status)||result.status<200||result.status>599||typeof result.body!=='string'||typeof result.contentType!=='string'||!Number.isInteger(result.issuedAt)||Math.abs(now()-result.issuedAt)>180000)throw Error();
   return new Response(method==='HEAD'||[204,205,304].includes(result.status)?null:result.body,{status:result.status,headers:{'content-type':result.contentType,'cache-control':'no-store'}});
  }catch{throw Object.assign(fail('PAYLOAD_RESPONSE_INVALID','We could not confirm the result securely. Check its status before submitting again.'),{stage,status:outer.status,retryable:true});}
 }
 // Only reads may be repeated after an ambiguous response. Each attempt creates
 // a fresh request ID/envelope. Writes are NEVER automatically replayed.
 return async function encryptedFetch(url,config={}){
  const read=['GET','HEAD'].includes(String(config.method||'GET').toUpperCase());
  const limit=read&&config.retry!==false?2:0;
  for(let attempt=0;;attempt++){
   try{return await exchange(url,config);}catch(error){
    if(config.signal?.aborted)throw error;
    const transient=error?.retryable===true||['PAYLOAD_KEY_ROTATED','PAYLOAD_UNAVAILABLE'].includes(error?.code);
    if(!read||!transient||attempt>=limit){
     if(typeof window!=='undefined'&&typeof window.dispatchEvent==='function')window.dispatchEvent(new CustomEvent('emavanta:secure-diagnostic',{detail:{code:error?.code||'NETWORK',stage:error?.stage||'connection',status:error?.status||0,attempts:attempt+1}}));
     if(read&&String(error?.code||'').startsWith('PAYLOAD_'))error.message='We could not load this information right now. Please try again shortly.';
     throw error;
    }
    await new Promise((resolve,reject)=>{
     const abort=()=>{clearTimeout(timer);reject(config.signal.reason||new DOMException('Aborted','AbortError'));};
     const timer=setTimeout(()=>{config.signal?.removeEventListener('abort',abort);resolve();},200*(attempt+1));
     config.signal?.addEventListener('abort',abort,{once:true});
    });
   }
  }
 };
}
const browserTransport=createPayloadTransport();
// Server rendering/unit callers have no browser key. Real browser requests ALWAYS use JWE.
export const payloadFetch=(url,config)=>typeof window==='undefined'?fetch(url,config):browserTransport(url,config);

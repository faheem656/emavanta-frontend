'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getStrict } from '../lib/api';
import SessionLoading from './SessionLoading';

// Never expose protected children before the server verifies the current token.
// Retry policy belongs here, not inside a second nested API retry loop.
export default function SessionGate({ children, mode }) {
 const router=useRouter(),[state,setState]=useState('checking'),[offlineReason,setOfflineReason]=useState(''),[slow,setSlow]=useState(false);
 const epoch=useRef(0),transientRetries=useRef(0),lastCheck=useRef(0),readyToken=useRef(''),inFlight=useRef(null),retryTimer=useRef(null),slowTimer=useRef(null);
 const readToken=()=>{try{return localStorage.getItem('emavanta_token')||'';}catch{return '';}};
 const check=useCallback(async()=>{
  const token=readToken();
  if(inFlight.current?.token===token)return;
  clearTimeout(retryTimer.current);clearTimeout(slowTimer.current);
  const current=++epoch.current;lastCheck.current=Date.now();inFlight.current={token,current};
  if(!token){inFlight.current=null;readyToken.current='';if(mode==='dashboard'){setState('checking');router.replace('/signin');}else setState('ready');return;}
  const background=mode==='dashboard'&&readyToken.current===token;
  if(!background){setState('checking');setSlow(false);slowTimer.current=setTimeout(()=>{if(current===epoch.current)setSlow(true);},6000);}
  try{
   const me=await getStrict('/auth/me',{retry:false,probe:false,timeoutMs:8000});
   if(current!==epoch.current)return;
   // Same-tab token changes do not emit a storage event. Never admit the old
   // identity while a different token is stored, even if its response is valid.
   if(readToken()!==token){inFlight.current=null;readyToken.current='';transientRetries.current=0;void check();return;}
   if(!me?.user?.id)throw Object.assign(new Error('Incomplete session response'),{status:502,code:'INVALID_AUTH_RESPONSE'});
   transientRetries.current=0;
   if(mode==='guest'){setState('checking');router.replace('/dashboard');}else{readyToken.current=token;setState('ready');}
  }catch(e){
   if(current!==epoch.current)return;
   if(readToken()!==token){inFlight.current=null;readyToken.current='';transientRetries.current=0;void check();return;}
   if(e.status===401){
    readyToken.current='';try{if(localStorage.getItem('emavanta_token')===token){localStorage.removeItem('emavanta_token');localStorage.removeItem('emavanta_email');}}catch{}
    if(mode==='dashboard'){setState('checking');router.replace('/signin');}else setState('ready');
   }else{
    // Retain an already-verified workspace during a connectivity failure.
    // Protected APIs independently enforce revocation and permissions.
    if(background){setState('ready');return;}
    const transient=['INVALID_AUTH_RESPONSE','EMPTY_RESPONSE','DATABASE_UNAVAILABLE','API_OFFLINE','PAYLOAD_RESPONSE_INVALID','PAYLOAD_KEY_ROTATED','PAYLOAD_UNAVAILABLE'].includes(e.code)||e.retryable===true||[502,503,504].includes(e.status);
    if(transient&&transientRetries.current<2){transientRetries.current++;retryTimer.current=setTimeout(()=>{if(current===epoch.current)void check();},transientRetries.current*1000);return;}
    setOfflineReason(e.code==='HTTPS_REQUIRED'?e.message:e.code==='DATABASE_UNAVAILABLE'?'The workspace service is temporarily unavailable. Please try again shortly.':'We could not reach the workspace service. Check your connection and try again.');setState('offline');
   }
  }finally{if(current===epoch.current)clearTimeout(slowTimer.current);if(inFlight.current?.current===current)inFlight.current=null;}
 },[mode,router]);
 useEffect(()=>{
  void check();
  const changed=e=>{if(!e.key||e.key==='emavanta_token'){transientRetries.current=0;void check();}};
  const focus=()=>{if(document.visibilityState==='visible'&&Date.now()-lastCheck.current>=10*60*1000)void check();};
  const invalid=()=>void check();
  window.addEventListener('storage',changed);window.addEventListener('emavanta:session-invalid',invalid);document.addEventListener('visibilitychange',focus);
  return()=>{epoch.current++;inFlight.current=null;clearTimeout(retryTimer.current);clearTimeout(slowTimer.current);window.removeEventListener('storage',changed);window.removeEventListener('emavanta:session-invalid',invalid);document.removeEventListener('visibilitychange',focus);};
 },[check]);
 if(state==='ready')return children;
 if(state==='offline')return <SessionLoading problem={offlineReason} onRetry={()=>{transientRetries.current=0;void check();}}/>;
 return <SessionLoading slow={slow}/>;
}

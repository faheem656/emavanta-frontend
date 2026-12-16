'use client';
import {useEffect,useState,useRef,useCallback} from 'react';
import {getStrict} from './api';
import {startLivePolling} from './live-polling.mjs';

// Poll only the small send counter, never subscription, invoices, contacts or
// payment methods. Keep last known values on failure; hidden/offline tabs pause.
export function useSendUsage(initial) {
 const [value,setValue]=useState(null),[stale,setStale]=useState(false),poller=useRef(null);
 const refresh=useCallback(()=>poller.current?.refresh(),[]);
 useEffect(()=>{
  const controller=startLivePolling({task:async()=>{const result=await getStrict('/billing/send-usage',{retry:false,probe:false});if(!Number.isFinite(result?.used)||!result?.window?.start)throw new Error('Invalid send usage');return result;},
   onResult:result=>{setValue(result);setStale(false);},
   onError:()=>setStale(true),delay:()=>15000,
   isVisible:()=>document.visibilityState!=='hidden',isOnline:()=>navigator.onLine!==false,events:window,visibilityEvents:document});
  poller.current=controller;
  return ()=>{controller.stop();if(poller.current===controller)poller.current=null;};
 },[]);
 return {sendUsage:value||(initial?{used:initial.used?.sends,limit:initial.limits?.sends,window:initial.sendWindow,cycle:initial.cycle}:null),stale,refresh};
}

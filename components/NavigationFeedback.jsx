'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
export default function NavigationFeedback(){
 const path=usePathname(),[pending,setPending]=useState(null);
 useEffect(()=>{setPending(null);},[path]);
 useEffect(()=>{if(!pending)return;const timer=setTimeout(()=>setPending(null),20000);return()=>clearTimeout(timer);},[pending]);
 useEffect(()=>{
  const begin=e=>{const detail=e.detail;if(!detail?.href)return;try{const u=new URL(detail.href,window.location.origin);if(u.origin!==window.location.origin||u.pathname===window.location.pathname||!u.pathname.startsWith('/dashboard'))return;setPending({href:u.pathname,label:String(detail.label||'workspace').trim().slice(0,50)});}catch{}};
  const cancel=()=>setPending(null);
  window.addEventListener('emavanta:navigation-start',begin);window.addEventListener('popstate',cancel);window.addEventListener('offline',cancel);
  return()=>{window.removeEventListener('emavanta:navigation-start',begin);window.removeEventListener('popstate',cancel);window.removeEventListener('offline',cancel);};
 },[]);
 if(!pending)return null;
 return <div role="status" aria-live="polite" aria-label={`Opening ${pending.label}`}><div className="workspace-nav-progress" aria-hidden="true"/><span className="workspace-nav-label">Opening {pending.label}…</span></div>;
}

'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {post} from '../../../lib/api';
import PageSkeleton from '../../../components/PageSkeleton';

function Mark({kind='check',...props}){
 const paths={check:<path d="m5 12 4 4L19 6"/>,arrow:<path d="M4 12h16m-6-6 6 6-6 6"/>,mail:<><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></>,lock:<><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></>,eye:<><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>};
 return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[kind]||paths.check}</svg>;
}
export default function Invite(){
 const router=useRouter(),token=useRef(''),checkRequest=useRef(null);
 const [info,setInfo]=useState(null),[checking,setChecking]=useState(true),[error,setError]=useState(''),[busy,setBusy]=useState(false),[done,setDone]=useState(null);
 const [password,setPassword]=useState(''),[show,setShow]=useState(false),[now,setNow]=useState(Date.now());
 useEffect(()=>{
  let active=true;
  const raw=new URLSearchParams(window.location.hash.slice(1)).get('token')||new URLSearchParams(window.location.search).get('token')||token.current||'';
  token.current=raw;
  window.history.replaceState(null,'','/invite');
  if(!raw){setError('No invitation link was found. Open the link in your invitation email, or ask your admin for a new one.');setChecking(false);return;}
  // Reuse the same read during React development effect replay. The capability
  // is never an input, never editable and never persisted to browser storage.
  if(!checkRequest.current)checkRequest.current=post('/team/invite/check',{token:raw});
  checkRequest.current.then(r=>{if(active){setInfo(r);setNow(Date.now());}}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setChecking(false);});
  return()=>{active=false;};
 },[]);
 useEffect(()=>{if(!info||done)return;const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[info,done]);
 const expired=info&&Date.parse(info.expiresAt)<=now;
 const remaining=info?Math.max(0,Math.ceil((Date.parse(info.expiresAt)-now)/60000)):0;
 const submit=async event=>{
  event.preventDefault();if(busy||!info||done)return;setError('');
  if(expired){setError('This invitation has expired. Ask your admin to send a new one.');return;}
  if(!info.existingAccount&&(password.length<12||password.length>128)){setError('Choose a password between 12 and 128 characters.');return;}
  setBusy(true);
  try{const result=await post('/team/invite/accept',{token:token.current,...(!info.existingAccount?{password}:{})});setDone(result);setPassword('');token.current='';}
  catch(e){setError(e.message);if(e.code==='INVITE_UNAVAILABLE')setInfo(null);}finally{setBusy(false);}
 };
 const signIn=async()=>{
  setBusy(true);
  try{if(localStorage.getItem('emavanta_token'))await post('/auth/logout',{});}catch{}
  finally{localStorage.removeItem('emavanta_token');localStorage.removeItem('emavanta_email');router.push(done.signInUrl);}
 };
 if(checking)return <PageSkeleton kind="invite"/>;
 const ready=info&&!expired&&!done;
 return <main className="invite-journey" data-invite-version="r56">
  <section className="iv-story" aria-labelledby="invite-title">
   <Link className="iv-brand" href="/" aria-label="Emavanta home"><img src="/brand/r76/emavanta-lockup-dark.svg" alt="Emavanta" width="208" height="42"/></Link>
   <div className="iv-story-copy"><span className="iv-eyebrow"><span/> A SPACE TO DO GREAT THINGS</span><h1 id="invite-title">Good work.{' '}<br/>Great people.<br/><em>Your next chapter.</em></h1><p>Your team has saved you a place. Let’s get you settled into your new workspace.</p></div>
   <div className="iv-workspace-art" aria-hidden="true"><div className="iv-art-top"><span className="iv-art-dots">● ● ●</span><span>YOUR TEAM WORKSPACE</span><span>↗</span></div><div className="iv-art-inner"><div className="iv-avatars"><i>A</i><i>M</i><i className="iv-you">You</i><span>Better, together.</span></div><div className="iv-art-welcome">A place for your next big idea.</div><div className="iv-art-grid"><div><span className="iv-mini-icon">✦</span><b>Create</b><span>Make it yours</span></div><div><span className="iv-mini-icon">↗</span><b>Collaborate</b><span>Move as one</span></div><div><span className="iv-mini-icon">✓</span><b>Connect</b><span>Stay in sync</span></div></div></div><div className="iv-art-note"><Mark kind="lock"/> Your password. Your account.</div></div>
   <div className="iv-story-footer"><span><Mark kind="lock"/> Single-use invitation</span><Link href="/legal/privacy">Privacy policy ↗</Link></div>
  </section>
  <section className="iv-form-side" aria-label="Join your workspace">
   <div className="iv-topline"><Link href="/signin">Already a member? <strong>Sign in ↗</strong></Link></div>
   <div className="iv-card">
    <div className={`iv-status-icon ${done?'iv-status-success':''}`}><Mark kind={done?'check':ready?'mail':'lock'} width="27" height="27"/></div>
    <div className="iv-kicker">{done?'YOU’RE ON THE TEAM':ready?'YOUR PERSONAL INVITATION':'LET’S GET YOU THE RIGHT LINK'}</div>
    <h2>{done?'Welcome aboard.':expired?'Invitation expired.':ready?(info.existingAccount?'A new team, same you.':'Your team is waiting.'):'A fresh invite awaits.'}</h2>
    <p className="iv-intro">{done?'Your invitation is accepted. One more step and you’re in.':ready?<>Join <strong>{info.organizationName}</strong>{info.existingAccount?' with your existing account.':' by creating a password for your account.'}</>:'Open the original link from your invitation email, or ask your team admin to send a new one.'}</p>
    {ready&&<>
     <div className="iv-team-meta"><span><Mark/> {info.role} access</span><span title={new Date(info.expiresAt).toLocaleString()}><Mark kind="clock"/> {remaining} min left</span></div>
     <form onSubmit={submit} className="iv-form">
      <label htmlFor="invite-email">Your email <span>Invited address</span></label><div className="iv-input-wrap iv-email"><Mark kind="mail"/><input id="invite-email" type="email" value={info.email} autoComplete="email" readOnly aria-readonly="true"/><Mark/></div>
      {!info.existingAccount?<>
       <label htmlFor="invite-password">Create password</label><div className="iv-input-wrap"><Mark kind="lock"/><input id="invite-password" type={show?'text':'password'} autoComplete="new-password" placeholder="Make it unique to you" value={password} onChange={e=>{setPassword(e.target.value);setError('');}} required minLength={12} maxLength={128} disabled={busy} aria-describedby="invite-password-help"/><button type="button" className="iv-eye" aria-label={show?'Hide password':'Show password'} aria-pressed={show} onClick={()=>setShow(v=>!v)}><Mark kind="eye"/></button></div>
       <p id="invite-password-help" className={`iv-password-help ${password.length>=12?'iv-password-ok':''}`}><Mark kind={password.length>=12?'check':'lock'}/>{password.length>=12?'Minimum length met. Use a password you don’t use elsewhere.':'12–128 characters. A unique password keeps your account safer.'}</p>
      </>:<div className="iv-existing-note"><Mark kind="lock"/><p>Your password and two-factor settings stay exactly as they are. Accept this invitation, then sign in normally.</p></div>}
      {error&&<p className="iv-error" role="alert">{error}</p>}
      <button className="iv-submit" type="submit" disabled={busy||(!info.existingAccount&&password.length<12)}><span>{busy?'Joining your team…':info.existingAccount?'Accept invitation':'Create password & join'}</span>{busy?<span className="iv-spinner"/>:<Mark kind="arrow"/>}</button>
     </form>
     <div className="iv-reassurance"><Mark kind="lock"/> Only your invited account can use this link.</div>
    </>}
    {done&&<div className="iv-complete"><div className="iv-success-note" role="status"><Mark/><span>Ready for <strong>{done.email}</strong><small>This invitation has been used and is now closed.</small></span></div><p>Sign in with {info?.existingAccount?'your existing password':'the password you just created'}. If your account uses two-factor authentication, you’ll be asked for your code.</p><button type="button" className="iv-submit" disabled={busy} onClick={signIn}><span>{busy?'Opening sign in…':'Continue to sign in'}</span><Mark kind="arrow"/></button></div>}
    {!ready&&!done&&<div className="iv-unavailable">{error&&<p className="iv-error" role="alert">{error}</p>}<p>Invitations last 10 or 30 minutes, as selected by your admin. Used, expired, replaced or cancelled links cannot be reused.</p><Link href="/signin" className="iv-submit"><span>Back to sign in</span><Mark kind="arrow"/></Link></div>}
    <div className="iv-help">A little help? <Link href="/contact">We’re here for you ↗</Link></div>
   </div>
   <div className="iv-bottomline"><span>© {new Date().getFullYear()} Emavanta</span><span>Made for working together.</span></div>
  </section>
 </main>;
}

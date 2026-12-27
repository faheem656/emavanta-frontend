'use client';
import {useEffect,useRef,useState} from 'react';
import {getStrict,post} from '../lib/api';
const emailValid=email=>/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email.trim());
function safeLaunch(url,provider){try{const u=new URL(url);return !u.username&&!u.password&&(u.protocol==='https:'||(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))&&u.pathname===`/api/v1/accounts/${provider}/authorize`;}catch{return false;}}
export default function SmartMailboxConnect({onConnected,onManual,reconnectAccount,onReconnectDone}){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[detected,setDetected]=useState(null),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(''),[error,setError]=useState(''),[success,setSuccess]=useState('');
 const version=useRef(0),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;version.current++;};},[]);
 useEffect(()=>{if(reconnectAccount){version.current++;setEmail(reconnectAccount.fromEmail);setDetected(null);setPassword('');setConfirmed(false);setError('');setSuccess('');}},[reconnectAccount]);
 const changeEmail=value=>{version.current++;setEmail(value);setDetected(null);setPassword('');setConfirmed(false);setError('');setSuccess('');};
 const discover=async()=>{const run=++version.current;setBusy('detect');setError('');setSuccess('');setPassword('');setConfirmed(false);
  try{const data=await post('/accounts/smart/discover',{email:email.trim()});if(!mounted.current||version.current!==run)return;setDetected(data);setEmail(data.email);}catch(e){if(mounted.current&&version.current===run)setError(e.message||'Provider detection failed. Try again or use manual settings.');}finally{if(mounted.current&&version.current===run)setBusy('');}
 };
 const checkSetup=async()=>{if(!detected)return;setBusy('setup');setError('');const run=++version.current;try{const connection=await getStrict(`/accounts/${detected.provider.id}/config`,{retry:false,probe:false,cache:'no-store'});if(typeof connection?.available!=='boolean')throw new Error('Could not check server setup.');if(mounted.current&&run===version.current)setDetected(current=>({...current,connection}));}catch(e){if(mounted.current&&run===version.current)setError(e.message||'Could not check server setup.');}finally{if(mounted.current&&run===version.current)setBusy('');}};
 const connect=async()=>{if(!detected||busy)return;setBusy('connect');setError('');setSuccess('');const run=++version.current,provider=detected.provider;
  try{
   if(provider.kind==='oauth'){
    const response=await post(`/accounts/${provider.id}/start`,{email,...(reconnectAccount?{accountId:reconnectAccount._id}:{})});if(!safeLaunch(response?.url,provider.id))throw new Error('Invalid sign-in link. Contact your Emavanta operator.');if(mounted.current&&run===version.current)window.location.assign(response.url);
   }else{
    const response=await post('/accounts/smart/connect',{email,password,confirmedProvider:provider.id,...(reconnectAccount?{accountId:reconnectAccount._id}:{})});
    if(mounted.current&&run===version.current){setPassword('');setSuccess(response.message||'Mailbox connected.');onConnected?.();onReconnectDone?.();}
   }
  }catch(e){if(mounted.current&&run===version.current){setPassword('');setError(e.message||'Connection failed. Check your provider access.');}}finally{if(mounted.current&&run===version.current)setBusy('');}
 };
 const provider=detected?.provider,setup=detected?.connection,ready=setup?.available===true;
 return <section className="smart-connect" aria-label="Smart mailbox connection">
  <div className="smart-header"><span className="smart-icon" aria-hidden="true">✦</span><div><span className="ms-eyebrow">SMART CONNECT</span><h3>{reconnectAccount?'Reconnect your mailbox':'Your email. We handle the settings.'}</h3></div></div>
  <p className="smart-intro">Start with your primary email address. We find supported mail settings and verify sending and delivery-report access before connecting.</p>
  <div className="smart-steps" aria-label="Connection steps"><span className={!detected?'current':''}>1 · Enter email</span><span className={detected?'current':''}>2 · Sign in securely</span><span>3 · Verify & connect</span></div>
  <label htmlFor="smart-mailbox-email">Mailbox email</label>
  <form className="ms-connect-actions" onSubmit={e=>{e.preventDefault();discover();}}><input id="smart-mailbox-email" type="email" autoComplete="email" required value={email} placeholder="you@yourcompany.com" onChange={e=>changeEmail(e.target.value)} disabled={!!busy||!!reconnectAccount}/><button className="btn" type="submit" disabled={!!busy||!emailValid(email)}>{busy==='detect'?'Finding provider…':detected?'Check provider again':'Continue'}</button></form>
  {error&&<div className="notice warn smart-feedback" role="alert">{error}</div>}{success&&<div className="notice ok smart-feedback" role="status">{success}</div>}
  {provider&&<div className="smart-provider"><div className="mini-row"><div><span className="ms-eyebrow">{provider.kind==='manual'?'MANUAL SETUP NEEDED':'DETECTED PROVIDER'}</span><h4>{provider.name}</h4></div><span className="badge">{provider.kind==='oauth'?'Secure sign-in':provider.kind==='password'?'Automatic SMTP + IMAP':'Not identified'}</span></div>
   <p className="smart-small">Provider detection does not verify mailbox ownership. Confirm this is your provider. If it is incorrect, use manual settings—do not enter a password.</p>
   {provider.kind==='manual'?<p>{provider.note}</p>:provider.kind==='oauth'?<>
    <p>Sign in on {provider.id==='google'?'Google':'Microsoft'}’s own page. Emavanta never asks for your normal {provider.id==='google'?'Google':'Microsoft'} password here.</p>
    {!ready&&<div className="ms-setup-panel"><b>One-time Emavanta operator setup required</b><p>{setup?.reason||'Secure sign-in needs server configuration. Customers do not need to create API credentials.'}</p>
     <ul>{setup?.issues?.map(issue=><li key={issue.setting}><code>{issue.setting}</code><span>{issue.message}</span></li>)}</ul>
     <p>The Emavanta operator must configure the app registration and exact callback URL on the backend, then restart it. Keep secrets out of frontend settings and chat.</p><button type="button" className="btn secondary sm" onClick={checkSetup} disabled={!!busy}>{busy==='setup'?'Checking…':'Check setup again'}</button></div>}
    <details className="ms-consent-note"><summary>What access am I approving?</summary><p>Basic identity, sending, mailbox read access for delivery reports, and offline connection renewal. Read permission is broad mailbox access, not bounce-only access. Emavanta checks Inbox metadata and downloads likely delivery reports; it does not request permission to delete messages. Your organization may require admin approval. Shared/delegated mailboxes and aliases are not supported.</p></details>
    <button type="button" className="btn smart-submit" onClick={connect} disabled={!!busy||!ready}>{busy==='connect'?'Opening sign-in…':!ready?'Provider setup required':`Continue with ${provider.id==='google'?'Google':'Microsoft'}`}</button>
   </>:<>
    <label className="smart-confirm"><input type="checkbox" checked={confirmed} disabled={!!busy} onChange={e=>{setConfirmed(e.target.checked);setPassword('');}}/> I confirm {provider.name} hosts this mailbox.</label>
    <p className="smart-small">{provider.note}</p>
    {confirmed&&<form onSubmit={e=>{e.preventDefault();connect();}}><label htmlFor="smart-mailbox-password">Mailbox password / app password</label><input id="smart-mailbox-password" type="password" autoComplete="off" value={password} onChange={e=>setPassword(e.target.value)} disabled={!!busy} required maxLength={2048}/>
     <p className="smart-small">Saved passwords use application encryption; the server decrypts them to connect. We test sending and Inbox read access; the connection check does not send an email.</p><button className="btn smart-submit" type="submit" disabled={!!busy||!password}>{busy==='connect'?'Verifying sending & tracking…':'Verify & connect mailbox'}</button></form>}
    <details className="ms-consent-note"><summary>Automatically selected settings</summary><p>SMTP: {provider.smtp.host}:{provider.smtp.port} · TLS<br/>IMAP: {provider.imap.host}:{provider.imap.port} · TLS</p></details>
   </>}
  </div>}
  <div className="smart-footer"><button type="button" className="btn ghost sm" onClick={()=>{setPassword('');onManual?.();}} disabled={!!busy}>Use manual SMTP / provider settings</button>{reconnectAccount&&<button type="button" className="btn ghost sm" onClick={()=>{setPassword('');onReconnectDone?.();}} disabled={!!busy}>Cancel reconnect</button>}</div>
  <p className="smart-small">Delivery-report tracking depends on reports your provider receives. A connected account or accepted send is not a guarantee of inbox delivery.</p>
 </section>;
}

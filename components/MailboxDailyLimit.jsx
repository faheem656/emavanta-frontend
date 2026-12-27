'use client';
import {useEffect,useState} from 'react';
import {patch} from '../lib/api';

export default function MailboxDailyLimit({account,onSaved}) {
 const [value,setValue]=useState(String(account.dailyCap||50)),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>setValue(String(account.dailyCap||50)),[account.dailyCap]);
 const cap=Number(account.dailyCap)||50,used=Number(account.dailyUsage)||0,dirty=Number(value)!==cap;
 const save=async event=>{
  event.preventDefault();const dailyCap=Number(value);setNotice('');
  if(!Number.isInteger(dailyCap)||dailyCap<1||dailyCap>10000){setNotice('Choose a whole number from 1 to 10,000.');return;}
  setBusy(true);try{const result=await patch(`/accounts/${encodeURIComponent(account._id)}/limits`,{dailyCap});onSaved(result);setNotice('Daily limit saved.');}catch(error){setNotice(error.message||'Could not save. Please try again.');}finally{setBusy(false);}
 };
 return <form className="mailbox-limit" aria-label={`Daily limit for ${account.fromEmail}`} onSubmit={save}>
  <div className="mailbox-limit-summary"><b>{used.toLocaleString()} / {cap.toLocaleString()}</b><span className={`badge ${used>=cap?'warn':''}`}>{used>=cap?'Limit reached':'Today · UTC'}</span></div>
  <div className="mailbox-limit-meter" role="progressbar" aria-label="Mailbox daily allowance used" aria-valuemin={0} aria-valuemax={cap} aria-valuenow={Math.min(used,cap)}><i style={{width:`${Math.min(100,used/cap*100)}%`}}/></div>
  <label htmlFor={`limit-${account._id}`}>Daily sending limit</label>
  <div className="mailbox-limit-controls"><input id={`limit-${account._id}`} type="number" inputMode="numeric" min={1} max={10000} step={1} value={value} disabled={busy||account.connectionRetired} onChange={e=>{setValue(e.target.value);setNotice('');}}/><button className="btn secondary sm" type="submit" disabled={!dirty||busy||account.connectionRetired}>{busy?'Saving…':'Save'}</button></div>
  <small>Shared by this mailbox across campaigns, automations and test sends. Resets at 00:00 UTC.</small>
  {notice&&<div role="status" className="mailbox-limit-notice">{notice}</div>}
 </form>;
}

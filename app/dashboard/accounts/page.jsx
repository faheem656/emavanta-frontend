'use client';
import { useEffect, useState } from 'react';
import AccountConnector from '../../../components/AccountConnector';
import PageHead from '../../../components/PageHead';
import Icon from '../../../components/Icon';
export default function Accounts(){
 const [health,setHealth]=useState(null);
 useEffect(()=>{let alive=true;import('../../../lib/api').then(m=>m.getStrict('/deliverability/health',{retry:false,probe:false,timeoutMs:8000}).then(value=>{if(alive)setHealth(value);}).catch(()=>{}));return()=>{alive=false;};},[]);
 return <><PageHead title="Mail accounts" subtitle="Connect your mailbox with Smart Connect. Microsoft / Google sign-in, automatic supported mail settings, or manual SMTP / ESP setup."
  actions={<span className="badge ok">{health?.accounts==null?'Account overview':`${health.accounts} active`}</span>}/>
  <AccountConnector/>
  <div className="card"><h2>Sending controls & guidance</h2>
   <div className="grid">{['Domain setup guidance','Advisory ramp plans','Recorded bounce feedback','Mailbox daily limits','Suppression checks','Connection tests'].map(x=>
    <div className="block" key={x}><Icon name="shield" size={15}/> {x}</div>)}</div>
  </div></>;
}

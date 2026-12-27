'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {health} from '../../../lib/api';
export default function Status(){
 const [state,setState]=useState(null),[busy,setBusy]=useState(true),running=useRef(false);
 const check=async()=>{if(running.current)return;running.current=true;setBusy(true);try{setState(await health());}catch{setState({ok:false});}finally{setBusy(false);running.current=false;}};
 useEffect(()=>{void check();},[]);
 return <><section className="hero2 container"><span className="section-tag">SERVICE CONNECTION</span><h1>Clarity about<br/><em>the connection.</em></h1><p className="lead">An on-demand check of the application connection used by this browser. This is not an independent uptime monitor or a delivery-status guarantee.</p></section><section className="section container"><div className="r75-status-card"><span className={'badge '+(busy?'':state?.ok?'ok':'warn')}>{busy?'Checking connection…':state?.ok?'Application reachable':'Connection needs attention'}</span><h2>{busy?'One moment.':state?.ok?'The application responded.':'We couldn’t confirm the connection.'}</h2><p>{busy?'Waiting for the current connection check.':state?.ok?'This browser can reach the application. Mail delivery, payments, background workers and third-party providers are not independently verified by this check.':'Try again shortly. If the issue continues, contact support. A failed check does not by itself identify the cause.'}</p><div className="row"><button className="btn" disabled={busy} onClick={check}>{busy?'Checking…':'Check again'}</button><Link className="btn secondary" href="/contact">Contact support ↗</Link></div></div></section></>;
}

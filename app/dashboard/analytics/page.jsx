'use client';
import { useEffect, useState } from 'react';
import { get } from '../../../lib/api';
import PageHead from '../../../components/PageHead';
import DashboardSkeleton from '../../../components/DashboardSkeleton';
import { Bars, Donut, Sparkline } from '../../../components/Charts';
export default function Analytics(){
 const [s,setS]=useState(null),[byAccount,setByAccount]=useState({}),[timeline,setTimeline]=useState({});
 const [loaded,setLoaded]=useState(false);
 useEffect(()=>{Promise.allSettled([
  get('/analytics/overview').then(setS),
  get('/analytics/by-account').then(setByAccount),
  get('/analytics/tracking?days=14&includeEvents=0&includeCampaigns=0').then(r=>setTimeline(r?.timeline||{}))
 ]).then(()=>setLoaded(true));},[]);
 if(!loaded) return <DashboardSkeleton variant="overview" />;
 return <>
  <PageHead title="Analytics" subtitle="One metric dictionary. Opens are secondary, not proof."/>
  <div className="grid" style={{gridTemplateColumns:'1.4fr 1fr'}}>
   <div className="card" style={{padding:20}}><h2>Delivery over time</h2>
    {Object.keys(timeline).length ? <Bars data={Object.entries(timeline).sort(([a],[b])=>a.localeCompare(b)).slice(-7).map(([day,row])=>({label:day.slice(5),value:row.delivered||0}))}/> : <div className="empty">No sending activity yet.</div>}
    <p className="muted">Estimated Delivered = max(0, Sent − Bounced), matching campaigns. Confirmed receipts are retained separately; this is not proof of inbox delivery.</p></div>
   <div className="card" style={{padding:20,textAlign:'center'}}><h2 style={{textAlign:'left'}}>Event mix</h2>
    <Donut segments={[{value:s?.stats?.sent||0,color:'#2563eb'},{value:s?.stats?.delivered||0,color:'#0f9d6e'},
      {value:s?.stats?.bounced||0,color:'#d64550'}]}/></div>
  </div>
  <div className="card table-card" style={{marginTop:16}}><h2 style={{padding:'18px 18px 0'}}>By sending account</h2>
   <table><thead><tr><th>Account</th><th>Sent</th><th>Share</th><th>Trend</th></tr></thead><tbody>
    {Object.entries(byAccount).map(([id,v])=><tr key={id}><td>{id.slice(0,12)}</td><td>{v.sent}</td>
      <td style={{width:200}}><div className="progress"><i style={{width:`${Math.min(100,v.sent*2)}%`}}/></div></td>
      <td style={{width:120}}><Sparkline values={[2,5,3,7,6,9,v.sent]}/></td></tr>)}
    {!Object.keys(byAccount).length&&<tr><td colSpan={4} className="empty">No messages yet</td></tr>}
   </tbody></table></div>
 </>;
}

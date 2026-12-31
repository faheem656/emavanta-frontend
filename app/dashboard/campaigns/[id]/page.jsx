'use client';
import {CopyRecipientsSummary} from '../../../../components/CopyRecipientsEditor';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { get, getStrict, post, patch, del } from '../../../../lib/api';
import PageHead from '../../../../components/PageHead';
import PageSkeleton from '../../../../components/PageSkeleton';
import Modal from '../../../../components/Modal';
import Icon from '../../../../components/Icon';
import { Bars } from '../../../../components/Charts';
import { useToast } from '../../../../components/ToastProvider';
import { notify } from '../../../../lib/notify';
import { timezoneGroups, timezoneLabel } from '../../../../lib/timezones.mjs';
import {campaignStatusLabel} from '../../../../lib/sending-status.mjs';
import {startLivePolling,detailLiveDelay,mergeLiveCampaign} from '../../../../lib/live-polling.mjs';
import { startCampaignPolling } from '../../../../lib/campaign-polling.mjs';

const empty = { campaign: null, summary: {}, percentages: {}, timeline: {}, events: [], eventsTotal: 0, byAccount: {}, recipients: 0, paceActual: null };
const tone = t => ['bounced','complained'].includes(t) ? 'danger' : ['opened','clicked','replied','delivered'].includes(t) ? 'ok' : t === 'queued' ? 'warn' : '';
const pct = v => `${v ?? 0}%`;

const paceFrom = c => {
 const sp = c.sendPolicy || {}, blast = c.sendMode === 'blast';
 const hh = h => `${String(h).padStart(2,'0')}:00`;
 return { sendMode: blast ? 'blast' : 'human', dailyCap: Number(sp.dailyCap) || (blast ? 5000 : 50),
  gapSeconds: Number(c.gapSeconds) || Math.round((Number(sp.minDelaySec || 45)+Number(sp.maxDelaySec || 90))/2),
  timezone: sp.schedule ? (sp.timezone || 'UTC') : 'UTC',
  startTime: sp.schedule?.startTime || hh(blast ? 0 : (sp.activeHours?.start ?? 9)),
  endTime: sp.schedule?.endTime || hh(blast ? 24 : (sp.activeHours?.end ?? 18)),
  daysOfWeek: sp.schedule?.daysOfWeek || (blast || sp.weekend ? [1,2,3,4,5,6,7] : [1,2,3,4,5]) };
};

export default function CampaignDetail(){
 const { id } = useParams();
 const toast = useToast();
 const [data,setData] = useState(empty);
 const [busy,setBusy] = useState(false);
 const refreshRequest = useRef(null), campaignStatus = useRef('');
 const routeId=useRef(id);routeId.current=id;
 const liveState=useRef({id:null,value:null,at:0}),writeCompletedAt=useRef(0);
 const [liveStale,setLiveStale]=useState(false);
 const [lastUpdated,setLastUpdated] = useState(null), [refreshError,setRefreshError] = useState('');
 const fetchSnapshot = () => {
  if (refreshRequest.current?.id === id) return refreshRequest.current.promise;
  const request = {id,startedAt:Date.now()};
  request.promise = Promise.allSettled([
   getStrict(`/campaigns/${encodeURIComponent(id)}/tracking?includeEvents=0`),
   getStrict(`/campaigns/${encodeURIComponent(id)}/progress`)
  ]).then(results=>{
   const failed=results.find(r=>r.status==='rejected');
   if(failed)throw failed.reason;
   const values=results.map(r=>r.value);values.startedAt=request.startedAt;values.campaignId=id;return values;
  }).finally(()=>{if(refreshRequest.current===request)refreshRequest.current=null;});
  refreshRequest.current=request;
  return request.promise;
 };
 const applySnapshot = snapshot => {
  const [tracking,progress]=snapshot;
  if(snapshot.campaignId!==routeId.current||snapshot.startedAt<writeCompletedAt.current)return;
  const recent=liveState.current;
  if(recent.id===id&&recent.at>snapshot.startedAt){
   setData(mergeLiveCampaign(tracking,recent.value));setProg(recent.value.progress);
  }else{setData(tracking);setProg(progress);}
  setLastUpdated(new Date());setRefreshError('');
 };
 const [testOpen,setTestOpen] = useState(false);
 const [testEmail,setTestEmail] = useState('');
 const [testResult,setTestResult] = useState(null);
 const [preflight,setPreflight] = useState(null);
 const [prog,setProg] = useState(null);
 const [pace,setPace] = useState(null);
 const paceDirty = useRef(false);
 const [paceChanged,setPaceChanged] = useState(false), [paceBusy,setPaceBusy] = useState(false);
 const [paceError,setPaceError] = useState('');
 const editPace = update => { paceDirty.current=true; setPaceChanged(true); setPaceError(''); setPace(v=>({...v,...update})); };
 const resetPace = () => { paceDirty.current=false; setPaceChanged(false); setPaceError(''); if(data.campaign)setPace(paceFrom(data.campaign)); };
 const savePace = async e => {
  e.preventDefault(); setPaceError('');
  if (!pace.daysOfWeek.length) { setPaceError('Choose at least one sending day.'); return; }
  if (pace.endTime <= pace.startTime) { setPaceError('End time must be later than start time.'); return; }
  setPaceBusy(true);
  try {
   const {startTime,endTime,daysOfWeek,...rest}=pace;
   const r=await patch(`/campaigns/${encodeURIComponent(id)}/pacing`, {...rest,
    dailyCap:Number(pace.dailyCap),gapSeconds:Number(pace.gapSeconds),schedule:{startTime,endTime,daysOfWeek}});
   writeCompletedAt.current=Date.now();
   setData(v=>({...v,campaign:{...v.campaign,sendMode:r.sendMode,sendPolicy:r.sendPolicy,gapSeconds:r.gapSeconds}}));
   paceDirty.current=false; setPaceChanged(false); toast(r.message || 'Sending pace saved');
  } catch(e) { setPaceError(e.message || 'Could not save sending pace.'); }
  finally { setPaceBusy(false); }
 };
 const [senderAccounts,setSenderAccounts] = useState([]);
 const [senderSel,setSenderSel] = useState([]);
 const senderDirty=useRef(false);
 const [sendersBusy,setSendersBusy] = useState(false);
 // First load only — the skeleton must not reappear on refresh/polling.
 const [loaded,setLoaded] = useState(false);

 const load = async () => {
  if (!id) return;
  setBusy(true);
  try { applySnapshot(await fetchSnapshot()); }
  catch(e) { if(routeId.current===id)setRefreshError(e.message || 'Could not refresh campaign.'); }
  finally { if(routeId.current===id){setBusy(false); setLoaded(true);} }
 };
 useEffect(() => {setLoaded(false);setLiveStale(false);setData(empty);paceDirty.current=false;senderDirty.current=false;writeCompletedAt.current=0;liveState.current={id:null,value:null,at:0};load();}, [id]);

 // Mailbox picker for the mid-run "Sending from" card.
 useEffect(() => { get('/accounts').then(r => setSenderAccounts(Array.isArray(r) ? r : (r?.items || []))).catch(() => {}); }, []);

 // Pace editor mirrors the campaign's live policy; refreshed whenever tracking reloads.
 useEffect(() => {
  const c = data.campaign; if (!c) return;
  if (!paceDirty.current) setPace(paceFrom(c));
  if(!senderDirty.current)setSenderSel(c.accountPool || []);
 }, [data.campaign]);


 const c = data.campaign || {};
 const s = data.summary || {}, p = data.percentages || {};
 const days = Object.entries(data.timeline || {}).slice(-7).map(([day,v]) => ({ label:day.slice(5), value:v.sent||0, color:'#2563eb' }));
 // Quiet refresh: active every 2 minutes, inactive every 5 minutes.
 // Hidden/offline pages skip network requests; failures back off to 15 minutes.
 campaignStatus.current = c.status;
 useEffect(() => {
  if (!id || !loaded) return;
  return startCampaignPolling({
   task: fetchSnapshot, onResult: applySnapshot,
   onError: e => setRefreshError(e.message || 'Auto-refresh failed; retrying less often.'),
   getStatus: () => campaignStatus.current,
   isVisible: () => document.visibilityState !== 'hidden',
   isOnline: () => navigator.onLine !== false
  });
 }, [id, loaded]);
 useEffect(()=>{
  if(!id||!loaded)return;
  const controller=startLivePolling({
   task:async()=>{const startedAt=Date.now();const value=await getStrict(`/campaigns/${encodeURIComponent(id)}/live`,{retry:false,probe:false});return {value,startedAt};},
   onResult:({value,startedAt})=>{
    if(routeId.current!==id||value.campaign?._id!==id||startedAt<writeCompletedAt.current)return;
    liveState.current={id,value,at:startedAt};campaignStatus.current=value.campaign.status;
    setData(previous=>mergeLiveCampaign(previous,value));setProg(value.progress);setLastUpdated(new Date());setLiveStale(false);
   },onError:()=>setLiveStale(true),
   delay:()=>detailLiveDelay(campaignStatus.current),isVisible:()=>document.visibilityState!=='hidden',isOnline:()=>navigator.onLine!==false,
   events:window,visibilityEvents:document,immediate:false
  });
  return ()=>controller.stop();
 },[id,loaded]);
 const launch = async () => { if (!id) { toast('Campaign not found — reload the page','warn'); return; } try {const preview=await post(`/campaigns/${encodeURIComponent(id)}/copy-preview`,{});if(preview.settings?.enabled&&!window.confirm('CC/BCC is enabled. Fixed CC: '+(preview.settings.cc.join(', ')||'None')+'; BCC: '+(preview.settings.bcc.join(', ')||'None')+(preview.settings.useContact?'; plus contact-specific copies.':'')+' Copies receive the same personalized content and unsubscribe link. Open/click tracking is disabled for copied messages and every recipient uses mailbox allowance. Continue?'))return; const r = await post(`/campaigns/${encodeURIComponent(id)}/launch`,{confirm:true,confirmCopies:true}); writeCompletedAt.current=Date.now(); toast(r.message || `${r.queued||0} recipients queued`); load(); }
  catch(e){ notify(toast, e); } };
 const cancelSchedule = async () => { try { const r = await del(`/campaigns/${encodeURIComponent(id)}/schedule`); writeCompletedAt.current=Date.now(); toast(r.message || 'Schedule cancelled'); load(); }
  catch(e){ notify(toast, e); } };
 const saveSenders = async () => {
  if (!senderSel.length) { toast('Pick at least one mailbox'); return; }
  setSendersBusy(true);
  try {
   const r = await patch(`/campaigns/${encodeURIComponent(id)}/senders`, { accountPool: senderSel });
   writeCompletedAt.current=Date.now();senderDirty.current=false;
   toast(r?.message || 'Sender pool updated — next email uses the new mailboxes');
   load();
  } catch (e) { notify(toast, e); } finally { setSendersBusy(false); }
 };

 const pause = async () => { if (!id) return; try { await post(`/campaigns/${encodeURIComponent(id)}/pause`,{}); writeCompletedAt.current=Date.now(); toast('Campaign paused'); load(); }
  catch(e){ notify(toast, e); } };
 const runPreflight = async () => { if (!id) { toast('Campaign not found — reload the page','warn'); return; } try { setPreflight(await post(`/campaigns/${encodeURIComponent(id)}/preflight`,{})); }
  catch(e){ notify(toast, e); } };
 const sendTest = async () => {
  if (!id) { toast('Campaign not found — reload the page','warn'); return; }
  if (!testEmail) { toast('Enter the test recipient first','warn'); return; }
  try { const r = await post(`/campaigns/${encodeURIComponent(id)}/test-send`,{email:testEmail}); setTestResult(r); toast('Test accepted by the provider; check the inbox'); load(); }
  catch(e){ notify(toast, e); } };

 const syncBounces = async () => {
  if (busy) return;
  setBusy(true);
  try { const r = await post(`/campaigns/${encodeURIComponent(id)}/tracking/sync`, {});
   toast(r.errors?.length ? 'Some mailbox connections failed. Review bounce tracking below.' : `${r.processed} mailbox(es) scanned; ${r.bounced} report(s) queued for processing.`);
  } catch(e) { notify(toast,e); } finally { setBusy(false); await load(); }
 };

 const cards = [
  ['Queued',s.queued||0,`${p.progress||0}% complete`,'#7c3aed'],
  ['Sent',s.sent||0,'accepted by provider','#2563eb'],
  ['Delivered',s.delivered||0,`${pct(p.delivery)} estimated · sent minus bounced`,'#0f9d6e'],
  ['Opened',s.opened||0,`${pct(p.open)} of ${data.engagementBasis || 'sent'}`,'#b58a3a'],
  ['Clicked',s.clicked||0,`${pct(p.click)} of ${data.engagementBasis || 'sent'}`,'#1d9d9d'],
  ['Bounced',s.bounced||0,`${pct(p.bounce)} bounce rate${s.softBounced?` · ${s.softBounced} soft`:''}`,'#d64550'],
  ['Complained',s.complained||0,`${pct(p.complaint)} complaint rate`,'#d64550'],
  ['Unsubscribed',s.unsubscribed||0,`${pct(p.unsubscribe)} opt-out rate`,'#b7791f']
 ];

 // Data still arriving → show the skeleton, never a fake "No activity yet".
 if (!loaded) return <PageSkeleton kind="campaign-detail" />;

 return <>
  <PageHead title={c.name || 'Campaign details'} subtitle={`${c.stream || 'campaign'} · ${campaignStatusLabel(c.status || 'loading')} · ${data.recipients||0} recipients`}
   actions={<div className="row"><Link className="btn secondary sm" href="/dashboard/campaigns"><Icon name="chevron" size={14}/> Back</Link>
    <button className="btn ghost sm" disabled={busy} onClick={load}>Refresh stats</button>
    <button className="btn ghost sm" disabled={busy} onClick={syncBounces}>Sync delivery reports</button>
    <button className="btn ghost sm" onClick={runPreflight}><Icon name="check" size={14}/> Preflight</button>
    <button className="btn secondary sm" onClick={()=>{setTestOpen(true);setTestResult(null);setTestEmail('');}}><Icon name="mail" size={14}/> Send test</button>
    {['draft','paused','scheduled'].includes(c.status)
      ? <button className="btn sm" onClick={launch}><Icon name="bolt" size={14}/> {c.status==='scheduled'?'Launch now':'Launch'}</button>
      : c.status === 'queued' ? <button className="btn ghost sm" onClick={pause}>Pause</button> : null}
   </div>}/>

  <div className="campaign-live-status" role="status"><span className={`badge ${liveStale?'warn':'ok'}`}>{liveStale?'Updates paused — retrying':'Live progress'}</span>{lastUpdated&&<small className="muted">Updated {lastUpdated.toLocaleTimeString()}</small>}</div>
  <div className="notice" style={{marginTop:12}}>
   Delivered is estimated as Sent − Bounced. It updates when delivery failures arrive; it is not an inbox-placement or confirmed-receipt count.
  </div>
  {(data.bounceTracking || []).length > 0 && <div className="card" style={{marginTop:12}}>
   <h3>Delivery report tracking</h3>
   {data.bounceTracking.map(a=><div key={a.accountId} className="mini-row">
    <span>{a.email}</span><span>{a.hasError ? 'Connection error — check mailbox settings' : a.status !== 'verified' ? 'Not configured — set up IMAP tracking' : a.lastPolledAt ? `Last scanned: ${new Date(a.lastPolledAt).toLocaleString()}` : 'Waiting for first scan'}</span>
   </div>)}
  </div>}

  {(s.deferred>0 || (data.problems||[]).length>0) && <details className="card delivery-issues" style={{marginTop:12}}>
   <summary><b>Delivery failures & delays</b> · {s.bounced||0} bounced ({s.softBounced||0} soft) · {s.deferred||0} delay reports</summary>
   <p className="muted">Final mailbox-full failures count as soft bounces, without marking the address invalid. Delayed reports mean delivery is still pending. Latest 20 issues below—not the full event stream.</p>
   <div style={{overflowX:'auto'}}><table><thead><tr><th>Recipient</th><th>Result</th><th>Reason</th></tr></thead><tbody>
    {(data.problems||[]).slice(0,20).map((event,i)=><tr key={event._id||i}><td>{event.email||'—'}</td><td>{event.type==='bounced'?(event.bounceType==='soft'?'Soft bounce':'Bounce'):event.type==='deferred'?'Delayed':event.type}</td><td style={{whiteSpace:'normal',minWidth:220,maxWidth:580}}>{event.reason||'No diagnostic text was stored for this older report.'}</td></tr>)}
   </tbody></table></div>
  </details>}

  {c.status === 'scheduled' && c.startAt && <div className="notice" style={{marginTop:12}}>
   <b>Scheduled</b> — this campaign starts automatically <b>{new Date(c.startAt).toLocaleString()}</b>. Nothing sends before that.
   <div className="row" style={{gap:8,marginTop:10}}>
    <button className="btn sm" onClick={launch}>Launch now</button>
    <button className="btn ghost sm" onClick={cancelSchedule}>Cancel schedule</button>
   </div>
  </div>}

  {c.status === 'queued' && (c.sendMode || 'human') !== 'blast' && <div className="notice ok" style={{marginTop:12}}>
   <b>Live campaign</b> — new contacts from your lists
   {c.audienceFilter === 'valid_only' ? ' whose latest check is <b>VALID</b> ' : ' '}
   are added automatically and keep sending until <b>you</b> press Pause. Nothing is ever sent to
   bounced, unsubscribed or suppressed addresses.
  </div>}

  {prog?.intake && prog.intake.status !== 'idle' && <div className={`intake-card ${prog.intake.status}`}>
   <div className="intake-top">
    <div>
     <b>{prog.intake.status === 'running' ? 'Copying your audience…'
       : prog.intake.status === 'cancelled' ? 'Intake stopped'
       : 'Audience ready'}</b>
     <div className="muted" style={{fontSize:11.5}}>
      {Number(prog.intake.done||0).toLocaleString()} of {Number(prog.intake.total||0).toLocaleString()} contacts added
      {prog.intake.status === 'running' ? ` · ${Number(prog.intake.chunkSize||2000).toLocaleString()} per batch, sending starts as batches fill` : ''}
      {prog.intake.status === 'cancelled' ? ' · presses Launch to continue' : ''}
     </div>
    </div>
    <div className="intake-split">
     <span className="badge">{Number(prog.sent||0).toLocaleString()} sent</span>
     <span className="badge warn">{Number(prog.queued||0).toLocaleString()} waiting</span>
     <span className="badge">{Number(prog.doneBatches||0).toLocaleString()}/{Number(prog.batches||0).toLocaleString()} batches</span>
    </div>
   </div>
   <div className="funnel-bar"><i style={{width:`${prog.intake.total ? Math.min(100, Math.round(((prog.intake.done||0)/prog.intake.total)*100)) : 0}%`}}/></div>
  </div>}

  {c.copyRecipients?.enabled&&<section className="card" style={{padding:20,marginBottom:18}}><h3>CC / BCC settings</h3><CopyRecipientsSummary value={c.copyRecipients}/><p className="muted">Open/click tracking is disabled only on messages with resolved copies. Every recipient counts toward mailbox allowance. Plan and campaign counters count primary messages.</p></section>}
  {!!data.reviewNeeded?.length && <div className="notice warn" role="alert"><b>Delivery needs review</b><p>Some sends have an uncertain outcome. Check the sending provider and mailbox history before trying again; an email may already have been accepted. Showing up to 50 recipients.</p><ul>{data.reviewNeeded.map(r=><li key={r.id}>{r.email} · {r.reason==='some_copy_recipients_rejected'?'primary email accepted; some copy recipients rejected':r.reason==='copy_recipients_need_review'?'copy recipients need review; no send attempted':r.reason==='copy_only_accepted'?'only copies accepted; check the provider before resending':r.status==='sending'?'send interrupted':'outcome unknown'}</li>)}</ul><button className="btn secondary sm" onClick={load}>Refresh status</button></div>}

  <div className="detail-funnel card luxe-card">
   <div className="mini-row"><h2 style={{margin:0}}>Delivery funnel</h2><span className="badge ok">{campaignStatusLabel(c.status)}</span></div>
   <div className="funnel-bar"><i style={{width:`${Math.min(100,p.progress||0)}%`}}/></div>
   <div className="muted" style={{fontSize:11,marginTop:6}}>{p.progress||0}% of audience {c.status==='completed' ? 'processed — campaign complete' : 'handed to sending'} · {c.sendMode === 'blast' ? 'blast mode — sends at plan speed' : 'human cadence always on'}</div>
  </div>

  {['queued','paused'].includes(c.status) &&
   (data.mailboxIssues?.length > 0 || data.blocked || c.pauseReason === 'high_bounce_rate') &&
   <div className="notice warn" style={{marginTop:14}}>
    {c.pauseReason === 'high_bounce_rate' ? <>
      <b>Paused automatically:</b> {c.pauseDetail || 'bounce rate too high'}.
      The bounced addresses are suppressed and will not be sent again — review the audience,
      then press <b>Launch</b> to resume.
    </> : <>
    <b>Sending is paused:</b>{' '}
    {data.mailboxIssues?.length > 0
      ? data.mailboxIssues.map(m =>
          `${m.fromEmail} — ${m.status === 'reauth_required'
            ? 'login failed, reconnect needed'
            : m.limitedUntil && Date.parse(m.limitedUntil) > Date.now()
              ? `cooling down until ${new Date(m.limitedUntil).toLocaleTimeString()}`
              : 'cooling down'}`).join(' · ')
      : ({ no_active_account: 'no mailbox is available right now',
           campaign_schedule: 'outside your sending window',
           rate_limit: 'provider rate limit reached',
           paused: 'the campaign is paused' }[data.blocked.reason] || data.blocked.reason)}
    .{' '}
    {data.mailboxIssues?.length > 0
      ? <>Fix it from <Link href="/dashboard/accounts">Mail accounts</Link> — sending resumes by itself.</>
      : 'Sending resumes automatically.'}
    </>}
   </div>}

  {pace && <div className="card luxe-card" style={{marginTop:14}}>
   <div className="mini-row">
    <h2 style={{margin:0}}>Sending pace</h2>
    <span className="badge">{paceChanged?'Unsaved preview':'Editable campaign settings'}</span>
   </div>
   <div className="row" style={{gap:8,marginTop:8,flexWrap:'wrap',alignItems:'center'}}>
    <span className="muted" style={{fontSize:12,fontWeight:600}}>Mode</span>
    <span className={`chip ${(c.sendMode||'human')==='blast'?'chip-active':''}`}>{(c.sendMode||'human')==='blast'?'Blast':'Human-paced'}</span>
    <span className="muted" style={{fontSize:11.5}}>
     {(c.sendMode||'human')==='blast'
      ? 'Blast sends everything back-to-back inside the sending window.'
      : 'One email at a time with a natural pause between sends.'}
    </span>
   </div>
   <div className="row" style={{gap:14,marginTop:12,flexWrap:'wrap'}}>
    {(c.sendMode||'human')!=='blast' && <div style={{minWidth:120}}>
     <div className="muted" style={{fontSize:11}}>Pause between emails</div>
     <b>{pace.gapSeconds}s</b></div>}
    <div style={{minWidth:120}}>
     <div className="muted" style={{fontSize:11}}>Daily limit (this campaign)</div>
     <b>{pace.dailyCap}/day{prog?.daily ? ` · ${Number(prog.daily.sent || 0).toLocaleString()} sent today` : ''}</b></div>
    <div style={{minWidth:170}}>
     <div className="muted" style={{fontSize:11}}>Sending window</div>
     <b>{pace.startTime}–{pace.endTime}</b>
     <div className="muted" style={{fontSize:11}}>
      {(pace.daysOfWeek||[]).length>=7?'every day':(pace.daysOfWeek||[]).map(d=>['','Mon','Tue','Wed','Thu','Fri','Sat','Sun'][d]||d).join(', ')}
      {' · '}{(pace.timezone||'').replaceAll('_',' ')}
     </div>
    </div>
   </div>
   {data.paceActual?.firstAt ? <div className="row" style={{gap:14,marginTop:14,flexWrap:'wrap'}}>
    <div style={{minWidth:150}}>
     <div className="muted" style={{fontSize:11}}>Actual — first send</div>
     <b style={{fontSize:13}}>{new Date(data.paceActual.firstAt).toLocaleString()}</b></div>
    <div style={{minWidth:150}}>
     <div className="muted" style={{fontSize:11}}>Last send</div>
     <b style={{fontSize:13}}>{new Date(data.paceActual.lastAt).toLocaleString()}</b></div>
    <div style={{minWidth:90}}>
     <div className="muted" style={{fontSize:11}}>Sent</div>
     <b>{Number(data.paceActual.sent||0).toLocaleString()}</b></div>
    {data.paceActual.avgGapSec ? <div style={{minWidth:90}}>
     <div className="muted" style={{fontSize:11}}>Avg gap</div>
     <b>{data.paceActual.avgGapSec>=60?`${Math.round(data.paceActual.avgGapSec/60)} min`:`${data.paceActual.avgGapSec}s`}</b></div> : null}
    {data.paceActual.perHour ? <div style={{minWidth:100}}>
     <div className="muted" style={{fontSize:11}}>Throughput</div>
     <b>{Number(data.paceActual.perHour).toLocaleString()}/hr</b></div> : null}
   </div> : <div className="muted" style={{fontSize:12,marginTop:12}}>No sends yet — the actual pace appears once the first email goes out.</div>}
   <details className="pace-disclosure">
    <summary>Edit sending pace <span>{paceChanged ? 'Unsaved changes' : 'Mode, daily limit & schedule'}</span></summary>
    <form onSubmit={savePace}>
     <fieldset disabled={paceBusy} className="pace-fields">
      <label>Sending mode<select value={pace.sendMode} onChange={e=>editPace({sendMode:e.target.value})}><option value="human">Human-paced</option><option value="blast">Blast</option></select></label>
      <label>Daily limit · entire campaign<input type="number" min="1" max="10000" required value={pace.dailyCap} onChange={e=>editPace({dailyCap:e.target.value})}/></label>
      <label>Approx. interval between emails (seconds)<input type="number" min="5" max="3600" required disabled={pace.sendMode==='blast'} value={pace.gapSeconds} onChange={e=>editPace({gapSeconds:e.target.value})}/><small>{pace.sendMode==='blast'?'Blast sends back-to-back; interval applies to human mode.':'No random jitter. Provider processing, queue latency, limits and your schedule may delay sending.'}</small></label>
      <label>Timezone<select required value={pace.timezone} onChange={e=>editPace({timezone:e.target.value})} aria-describedby="pace-timezone-help">
       {timezoneGroups(pace.timezone).map(group=><optgroup key={group.label} label={group.label}>{group.zones.map(zone=><option key={zone} value={zone}>{timezoneLabel(zone)}</option>)}</optgroup>)}
      </select><small id="pace-timezone-help">Sending window follows this timezone, including daylight-saving changes where applicable.</small></label>
      <label>Window starts<input type="time" required value={pace.startTime} onChange={e=>editPace({startTime:e.target.value})}/></label>
      <label>Window ends (24:00 = midnight)<input required pattern="([01][0-9]|2[0-3]):[0-5][0-9]|24:00" placeholder="18:00" value={pace.endTime} onChange={e=>editPace({endTime:e.target.value})}/></label>
      <div className="pace-days"><span>Sending days</span><div className="row" style={{flexWrap:'wrap',gap:6}}>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day,i)=><button type="button" key={day} className={`chip ${pace.daysOfWeek.includes(i+1)?'chip-active':''}`} aria-pressed={pace.daysOfWeek.includes(i+1)} onClick={()=>editPace({daysOfWeek:pace.daysOfWeek.includes(i+1)?pace.daysOfWeek.filter(d=>d!==i+1):[...pace.daysOfWeek,i+1].sort((a,b)=>a-b)})}>{day}</button>)}</div></div>
     </fieldset>
     <p className="muted">Daily limit is shared across this campaign’s mailboxes and resets at 00:00 UTC. Saved changes apply when sending next resumes; an existing scheduled wait may still finish first. Saving does not resume a paused campaign or cancel an email already in flight.</p>
     {paceError && <div className="notice danger" role="alert">{paceError}</div>}
     <div className="row"><button className="btn" disabled={paceBusy||!paceChanged}>{paceBusy?'Saving…':'Save pace'}</button><button type="button" className="btn secondary" disabled={paceBusy||!paceChanged} onClick={resetPace}>Cancel changes</button></div>
    </form>
   </details>
  </div>}

  {['queued','paused'].includes(c.status) && <div className="card luxe-card" style={{marginTop:14}}>
   <div className="mini-row"><h2 style={{margin:0}}>Sending from</h2><span className="badge ok">applies to the next email</span></div>
   <p className="muted" style={{fontSize:12,marginTop:4}}>Swap the sender mailboxes of this running campaign — no pause or relaunch needed. Unsubscribed and bounced contacts are never sent, whatever the pool.</p>
   <div className="row" style={{gap:8,flexWrap:'wrap',marginTop:10}}>
    {senderAccounts.length ? senderAccounts.map(a=>{
     const blocked = a.status!=='active' && a.status!=='limited';
     const inPool = senderSel.includes(a._id);
     // Broken pool members stay visible and removable (they were hidden before,
     // so a stale bad mailbox could never be deselected and every save failed).
     const selectable = !blocked || inPool;
     const title = a.status==='limited' ? `Cooling down — resumes automatically${a.limitedUntil?` after ${new Date(a.limitedUntil).toLocaleTimeString()}`:''}`
      : blocked ? `${a.status}${a.lastError?` — ${a.lastError}`:''}` : '';
     return (
      <label key={a._id} className={`chip ${inPool?'chip-active':''}`} title={title}
       style={{cursor:selectable?'pointer':'not-allowed',opacity:selectable?1:.55}}>
       <input type="checkbox" style={{marginRight:6}} checked={inPool} disabled={!selectable}
        onChange={()=>{senderDirty.current=true;setSenderSel(s=>s.includes(a._id)?s.filter(x=>x!==a._id):[...s,a._id]);}}/>
       {a.fromEmail}
       {a.status==='limited' && <span className="badge" style={{marginLeft:6}}>cooling down</span>}
       {blocked && <span className="badge badge-amber" style={{marginLeft:6}}>{a.status.replace(/_/g,' ')}</span>}
      </label>);
    }) : <span className="muted">No mailboxes yet — add one on Mail accounts.</span>}
   </div>
   {senderAccounts.some(a=>a.status!=='active'&&a.status!=='limited') && <div className="muted" style={{fontSize:11,marginTop:6}}>Greyed mailboxes need attention on Mail accounts — they can’t be added until fixed (existing pool members can still be removed here).</div>}
   <div className="row" style={{marginTop:12,gap:10,alignItems:'center'}}>
    <button className="btn sm" disabled={sendersBusy || !senderSel.length} onClick={saveSenders}>
     {sendersBusy?'Saving…':'Save senders'}</button>
    <span className="muted" style={{fontSize:11.5}}>{(c.accountPool||[]).length} mailbox(es) in use now</span>
   </div>
  </div>}

  {(c.sequenceSteps||[]).length>0 && <div className="card luxe-card" style={{marginTop:14}}>
   <div className="mini-row"><h2 style={{margin:0}}>Sequence</h2><span className="badge">{c.sequenceSteps.length} steps</span></div>
   <div className="flow" style={{marginTop:12}}>
    {c.sequenceSteps.map((st,i)=><div key={i} className="flow-step"><span className="avatar">{i+1}</span>
     <span className="badge">{st.type}</span><span className="muted">
      {st.type==='email'?'Send email':st.type==='delay'?`Wait ${st.days||2} day(s)`:st.condition}
     </span></div>)}
   </div>
  </div>}

  <div className="detail-stats">
   {cards.map(([label,value,note,color])=><div className="card luxe-card funnel-card" key={label}>
    <div className="stat-label">{label}</div><div className="stat" style={{color: value === 'Not confirmed' ? 'var(--muted)' : color, ...(value === 'Not confirmed' ? {fontSize:24} : {})}}>{value}</div>
    <div className="muted" style={{fontSize:11}}>{note}</div>
   </div>)}
  </div>

  <div className="grid" style={{gridTemplateColumns:'1.25fr .75fr',marginTop:16}}>
   <div className="card luxe-card"><div className="mini-row"><h2>Activity</h2><span className={`badge ${liveStale?'warn':'ok'}`}>{liveStale?'Reconnecting':'Live'} · 7 days · UTC</span></div>
    {days.length?<Bars data={days}/>:<div className="empty">No activity yet.</div>}
   </div>
   <div className="card luxe-card"><h2>Deliverability signals</h2>
    <div className="signal-grid">
     <div><span className="stat-label">Delivery</span><b>{pct(p.delivery)} estimated</b></div>
     <div><span className="stat-label">Open</span><b>{pct(p.open)}</b></div>
     <div><span className="stat-label">Click</span><b>{pct(p.click)}</b></div>
     <div><span className="stat-label">Bounce</span><b style={{color:'var(--danger)'}}>{pct(p.bounce)}</b></div>
     <div><span className="stat-label">Complaint</span><b style={{color:'var(--danger)'}}>{pct(p.complaint)}</b></div>
    </div>
   </div>
  </div>



  {Object.keys(data.byAccount||{}).length>0 && <div className="card luxe-card" style={{marginTop:16}}>
   <div className="mini-row"><h2>Account performance</h2><span className={`badge ${liveStale?'warn':'ok'}`}>{liveStale?'Reconnecting':'Live'}</span></div>
   <div className="table-card"><table><thead><tr><th>Account</th><th>Sent</th><th>Delivered (est.)</th><th>Opened</th><th>Clicked</th><th>Bounced</th></tr></thead><tbody>
    {Object.entries(data.byAccount).map(([name,v])=><tr key={name}><td><b>{name}</b></td><td>{v.sent||0}</td><td>{v.delivered||0}</td>
     <td>{v.opened||0}</td><td>{v.clicked||0}</td><td>{v.bounced||0}</td></tr>)}
   </tbody></table></div>
  </div>}

  {testOpen && <Modal title="Send tracked test" onClose={()=>setTestOpen(false)}
   footer={<><button className="btn secondary" onClick={()=>setTestOpen(false)}>Close</button>
    <button className="btn" disabled={!/^\S+@\S+\.\S+$/.test(testEmail)} onClick={sendTest}><Icon name="send" size={14}/> Send test</button></>}>
   <p className="muted">Uses the campaign template and a connected account.</p>
   <label style={{marginTop:12}}>Recipient</label><input style={{width:'100%'}} type="email" value={testEmail}
    placeholder="you@company.com" onChange={e=>setTestEmail(e.target.value)}/>
   {testResult && <div className="notice ok" style={{marginTop:14}}>Sent to <b>{testResult.to}</b> via {testResult.account}<br/>
    <span className="muted">{testResult.subject}</span></div>}
  </Modal>}

  {preflight && <Modal title="Preflight" onClose={()=>setPreflight(null)}
   footer={<button className="btn secondary" onClick={()=>setPreflight(null)}>Close</button>}>
   <div className={`notice ${preflight.ok?'ok':''}`}>{preflight.ok?'Ready to send.':'Review before sending.'}</div>
   <pre className="code-block">{JSON.stringify(preflight.issues||preflight,null,2)}</pre>
  </Modal>}
 </>;
}

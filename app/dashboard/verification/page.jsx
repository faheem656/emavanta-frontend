'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { get, post } from '../../../lib/api';
import PageHead from '../../../components/PageHead';
import PageSkeleton from '../../../components/PageSkeleton';
import Icon from '../../../components/Icon';
import { useToast } from '../../../components/ToastProvider';
import { notify } from '../../../lib/notify';

const arr = v => Array.isArray(v) ? v : (v?.items || []);

const STATUS_META = {
  DISPOSABLE: { label: 'DISPOSABLE', color: '#d64550' },
  ROLE_ACCOUNT: { label: 'ROLE_ACCOUNT', color: '#d97706' },
  FULL_INBOX: { label: 'FULL_INBOX', color: '#d97706' },
  VALID:      { label: 'VALID', color: '#0f9d6e' },
  INVALID:    { label: 'Invalid',      color: '#d64550' },
  CATCH_ALL:  { label: 'Catch-all',    color: '#f2a93b' },
  RISKY:      { label: 'Risky',        color: '#d97706' },
  PENDING:    { label: 'Pending',     color: '#4c3fd0' },
  UNKNOWN:    { label: 'Unknown',      color: '#94a3b8' },
  ERROR:      { label: 'Error',        color: '#b45309' },
  UNVERIFIED: { label: 'Not checked',  color: '#cbd5e1' }
};
const STATUSES = ['VALID', 'INVALID', 'DISPOSABLE', 'ROLE_ACCOUNT', 'FULL_INBOX', 'CATCH_ALL', 'RISKY', 'PENDING', 'UNKNOWN', 'ERROR'];

const fmt = n => Number(n) < 0 ? 'Unlimited' : Number(n || 0).toLocaleString();

// Display the saved API verdict unchanged. Delivery status and suppression
// remain separate and still control whether sending is permitted.
const effVerification = c => c.verification?.status ? c.verification : null;

export default function VerificationCenter() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [lists, setLists] = useState([]);
  const [preview, setPreview] = useState([]);
  const [previewTotal, setPreviewTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');       // '' | status | UNVERIFIED
  const [deepEmail, setDeepEmail] = useState('');
  const [deepBusy, setDeepBusy] = useState(false);
  const [deepResult, setDeepResult] = useState(null);
  const [selectedLists, setSelectedLists] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [unverifiedOnly, setUnverifiedOnly] = useState(false);
  const force = false; // retained request compatibility; all explicit checks are paid re-checks
  const [busy, setBusy] = useState('');
  const [lastResult, setLastResult] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const epoch = useRef(0);

  const loadStats = useCallback(() =>
    get('/contacts/verification-stats').then(r => { if (r && !Array.isArray(r)) setStats(r); }).catch(() => {}), []);

  const loadPreview = useCallback(() => {
    const e = ++epoch.current;
    const q = new URLSearchParams({ limit: '25', ...(statusFilter ? { verification: statusFilter } : {}) });
    return get(`/contacts?${q}`).then(r => {
      if (e !== epoch.current) return;
      setPreview(arr(r)); setPreviewTotal(r?.total ?? arr(r).length);
    }).catch(() => {});
  }, [statusFilter]);

  const load = useCallback(() => Promise.allSettled([
    loadStats(),
    loadPreview(),
    get('/contacts/lists').then(r => setLists(arr(r)))
  ]), [loadStats, loadPreview]);

  useEffect(() => { load().finally(() => setLoaded(true)); }, [load]);

  // Live results: while anything is being checked, refresh every4 seconds.
  const pending = stats?.counts?.PENDING || 0;
  useEffect(() => {
    if (!pending) return;
    const t = setInterval(() => { loadStats(); loadPreview(); }, 4000);
    return () => clearInterval(t);
  }, [pending, loadStats, loadPreview]);

  // Real-time balance: a pack bought in another tab (or an admin grant on the
  // System page) shows up the moment this tab regains focus.
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === 'visible') { loadStats(); loadPreview(); } };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => { document.removeEventListener('visibilitychange', refresh); window.removeEventListener('focus', refresh); };
  }, [loadStats, loadPreview]);

  const credits = stats?.credits || {};
  const counts = stats?.counts || {};
  const total = stats?.total || 0;
  const checked = Math.max(0, total - (counts.UNVERIFIED || 0));
  const pctChecked = total ? Math.round((checked / total) * 100) : 0;
  // Plans include no credits — with an empty pack balance every run would be
  // rejected by the API, so block it here with a clear path instead.
  const noCredits = Number(credits.remaining) === 0;

  const listMap = useMemo(() => Object.fromEntries(lists.map(l => [l._id, l])), [lists]);
  const selectedListContacts = selectedLists.reduce((sum, id) => sum + (Number(listMap[id]?.count) || 0), 0);

  const toggleList = id => setSelectedLists(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]);

  const runVerify = async (body, successTitle) => {
    setBusy('run');
    try {
      const r = await post('/contacts/verify', body);
      setLastResult({ at: new Date(), queued: r.queued, skippedFresh: r.skippedFresh || 0, total: r.total || 0 });
      toast({ title: successTitle || `${r.queued} address(es) queued`, message: r.note || 'Results appear within seconds.' });
      setSelectedRows([]);
      loadStats(); loadPreview();
    } catch (e) { notify(toast, e); }
    finally { setBusy(''); }
  };

  // Deep check: one address, every method, explicit SEND / BOUNCE verdict.
  const runDeepCheck = async () => {
    const em = deepEmail.trim().toLowerCase();
    if (!em || deepBusy || noCredits) return;
    setDeepBusy(true); setDeepResult(null);
    try {
      const r = await post('/contacts/check', { email: em });
      setDeepResult(r);
      loadStats(); loadPreview();
    } catch (e) { notify(toast, e); }
    finally { setDeepBusy(false); }
  };

  const verifyLists = () => {
    if (!selectedLists.length || busy) return;
    runVerify({
      listIds: selectedLists,
      ...(force ? { force: true } : unverifiedOnly ? { unverifiedOnly: true } : {})
    }, `Verifying ${selectedLists.length} list(s) · ${fmt(selectedListContacts)} contacts`);
  };

  const verifyAllUnverified = () => {
    if (busy) return;
    runVerify({ unverifiedOnly: true }, 'Verifying every unchecked contact (up to 5,000 per run)');
  };

  const verifyRows = () => {
    if (!selectedRows.length || busy) return;
    runVerify({ contactIds: selectedRows, ...(force ? { force: true } : {}) }, `${selectedRows.length} contact(s) queued`);
  };

  if (!loaded) return <PageSkeleton kind="verification" />;

  return <>
    <PageHead title="Verification" subtitle="Check every address before you send — limits, lists and results in one place"
      actions={<div className="row">
        <button className="btn ghost sm" onClick={load}><Icon name="refresh" size={14}/> Refresh</button>
        <Link className="btn secondary sm" href="/dashboard/subscriptions">Top up credits</Link>
      </div>} />

    {/* ── LIMITS — packs only (no plan includes verification credits) ── */}
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(230px, 1fr))', gap:14 }}>
      <div className="card">
        <div className="stat-label">Verification credits available</div>
        <div style={{ fontSize:26, fontWeight:700 }}>{fmt(credits.remaining)}</div>
        <div className="muted" style={{ fontSize:11.5, marginTop:6 }}>
          {credits.packBalance > 0
            ? <>One-time pack balance — <b>never expires</b>. Plans include none.</>
            : <>No credits yet — plans don’t include any. Verification is bought as packs.</>}
        </div>
        <Link className="btn secondary sm" style={{ marginTop:10 }} href="/dashboard/subscriptions#packs">Buy a pack</Link>
      </div>

      <div className="card">
        <div className="stat-label">Coverage · contacts checked</div>
        <div style={{ fontSize:26, fontWeight:700 }}>
          {fmt(checked)} <span className="muted" style={{ fontSize:14, fontWeight:500 }}>/ {fmt(total)}</span>
        </div>
        <div className="progress ok" style={{ height:9, marginTop:10 }}>
          <i style={{ width: `${pctChecked}%` }}/>
        </div>
        <div className="muted" style={{ fontSize:11.5, marginTop:6 }}>
          {pctChecked}% checked{counts.PENDING ? <> · <b style={{ color:'#4c3fd0' }}>{counts.PENDING} queued or awaiting capacity</b></> : ''}
        </div>
      </div>

    </div>

    {/* ── DEEP CHECK · one address, every method, explicit verdict ── */}
    <div className="card" style={{ marginTop:14 }}>
      <div className="mini-row">
        <div>
          <h2 style={{ margin:0, fontSize:16 }}>Deep check · one address</h2>
          <span className="muted" style={{ fontSize:12 }}>
            Check the address through our verification service. Every check uses 1 credit.
            Results are saved automatically; uncertain results stay on review.
          </span>
        </div>
      </div>
      <div className="row" style={{ gap:8, marginTop:12 }}>
        <input type="email" placeholder="someone@company.com" value={deepEmail}
          onChange={e=>setDeepEmail(e.target.value)}
          onKeyDown={e=>{ if(e.key==='Enter') runDeepCheck(); }} style={{ flex:1 }}/>
        <button className="btn" disabled={deepBusy || noCredits || !deepEmail.trim()}
          onClick={runDeepCheck} title={noCredits ? 'No verification credits — buy a pack first' : '1 credit per check'}>
          {deepBusy ? 'Checking…' : 'Check: send or bounce?'}
        </button>
      </div>
      {noCredits && <p className="muted" style={{ fontSize:11.5, marginTop:8 }}>0 credits — buy a pack to run deep checks.</p>}

      {deepResult && (() => {
        const meta = {
          send_confirmed: { cls:'ok', label:'SEND · confirmed', hint:'The verification service returned a valid result. Delivery is not guaranteed.' },
          send_likely: { cls:'ok', label:'LIKELY SEND', hint:'Domain is healthy and strict; no direct mailbox proof — low bounce risk.' },
          bounce: { cls:'danger', label:'INVALID · do not send', hint:'The verification result is invalid. Keep this address out of sending campaigns.' },
          review: { cls:'warn', label:'REVIEW', hint:'No verdict yet (greylist or temporary error) — try again in a few minutes.' }
        }[deepResult.outcome] || { cls:'', label: deepResult.status, hint:'' };
        return <div style={{ marginTop:14, border:'1px solid var(--border)', borderRadius:12, padding:14 }}>
          <div className="mini-row">
            <div><b style={{ fontSize:14 }}>{deepResult.email}</b>
              <div className="muted" style={{ fontSize:12 }}>{meta.hint}</div></div>
            <span className={`badge ${meta.cls}`} style={{ fontSize:13 }}>{deepResult.status}</span>
          </div>
          <div style={{ display:'grid', gap:7, marginTop:12 }}>
            {(deepResult.methods || []).map((m, i) => <div key={i} className="row" style={{ gap:8, alignItems:'baseline' }}>
              <span style={{ width:16, color: m.ok ? '#0f9d6e' : '#d64550', fontWeight:700 }}>{m.ok ? '✓' : '✗'}</span>
              <b style={{ fontSize:12.5, minWidth:280 }}>{m.name}</b>
              <span className="muted" style={{ fontSize:12 }}>{m.detail}</span>
            </div>)}
          </div>
          <div className="muted" style={{ fontSize:11.5, marginTop:10 }}>
            {deepResult.charged === false
              ? 'Refunded — the check produced no verdict.'
              : 'Charged 1 credit.'}
            {deepResult.confidence ? ` · confidence: ${deepResult.confidence}` : ''}
            {deepResult.confidenceScore != null
              ? ` · score ${deepResult.confidenceScore}/100 (${deepResult.confidenceBand || '—'})`
              : ''}

          </div>
          {deepResult.confidenceReasons?.length > 0 && (
            <div className="muted" style={{ fontSize:11, marginTop:4 }}>
              {deepResult.confidenceReasons.join(' · ')}
            </div>
          )}
        </div>;
      })()}
    </div>

    {/* ── STATUS DISTRIBUTION ── */}
    <div className="card" style={{ marginTop:14 }}>
      <div className="mini-row">
        <div>
          <h2 style={{ margin:0, fontSize:16 }}>Results so far</h2>
          <span className="muted" style={{ fontSize:12 }}>Click a status to filter the activity table below</span>
        </div>
        {statusFilter && <button className="btn ghost sm" onClick={() => setStatusFilter('')}>Clear filter</button>}
      </div>
      <div className="row" style={{ gap:8, flexWrap:'wrap', marginTop:12 }}>
        {[...STATUSES, 'UNVERIFIED'].map(s => {
          const n = counts[s] || 0;
          const meta = STATUS_META[s];
          const active = statusFilter === s;
          if (!n && !active) return null;
          return <button key={s} className={`chip ${active ? 'chip-active' : ''}`}
            onClick={() => setStatusFilter(active ? '' : s)}
            style={{ borderLeft:`3px solid ${meta.color}` }}>
            {meta.label} <b>{fmt(n)}</b>
          </button>;
        })}
      </div>
    </div>

    {/* ── RUN A CHECK · TARGET LISTS TOGETHER ── */}
    <div className="card" style={{ marginTop:14 }}>
      <div className="mini-row">
        <div>
          <h2 style={{ margin:0, fontSize:16 }}>Run a check</h2>
          <span className="muted" style={{ fontSize:12 }}>
            Pick one or many lists — they are verified together in a single run.
            Every selected address is checked again and uses 1 credit.
          </span>
        </div>
        <span className="badge">{selectedLists.length} list(s) · {fmt(selectedListContacts)} contacts</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'minmax(0,2fr) minmax(260px,1fr)', gap:16, marginTop:14 }}>
        {/* list picker */}
        <div>
          <div className="row" style={{ gap:8, marginBottom:8 }}>
            <button className="btn ghost sm" onClick={() => setSelectedLists(lists.map(l => l._id))}>Select all lists</button>
            <button className="btn ghost sm" onClick={() => setSelectedLists([])} disabled={!selectedLists.length}>Clear</button>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:8, maxHeight:260, overflow:'auto', paddingRight:4 }}>
            {lists.map(l => {
              const on = selectedLists.includes(l._id);
              return <label key={l._id}
                style={{ display:'flex', alignItems:'center', gap:8, border:`1px solid ${on ? 'var(--accent,#4c3fd0)' : 'var(--border)'}`,
                  borderRadius:10, padding:'9px 12px', cursor:'pointer', background: on ? 'rgba(76,63,208,.06)' : 'transparent' }}>
                <input type="checkbox" checked={on} onChange={() => toggleList(l._id)} />
                <span style={{ flex:1, fontSize:13, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{l.name}</span>
                <span className="muted" style={{ fontSize:11.5 }}>{fmt(l.count || 0)}</span>
              </label>;
            })}
            {!lists.length && <div className="muted" style={{ fontSize:13 }}>No lists yet — create one in Contacts first.</div>}
          </div>
        </div>

        {/* options + run */}
        <div style={{ border:'1px solid var(--border)', borderRadius:12, padding:14, display:'flex', flexDirection:'column', gap:10 }}>
          <label className="check-row" style={{ fontSize:12.5 }}>
            <input type="checkbox" checked={unverifiedOnly}
              onChange={e => setUnverifiedOnly(e.target.checked)} />
            Only contacts never checked before
          </label>


          <div className="divider" style={{ margin:'2px 0' }}/>

          {noCredits && <div className="notice warn" style={{ margin:0, fontSize:12 }}>
            <b>0 verification credits</b> — plans don’t include any. Buy a pack
            (Billing → Verification credit packs) or ask the owner to grant
            credits on the System page, then run the check.
          </div>}

          <button className="btn" disabled={!!busy || noCredits || !selectedLists.length} onClick={verifyLists}>
            {busy === 'run' ? 'Queuing…' : `Verify ${selectedLists.length || ''} selected list(s)`}
          </button>
          <button className="btn secondary" disabled={!!busy || noCredits} onClick={verifyAllUnverified}>
            Verify ALL unchecked contacts
          </button>

          {lastResult && <div className="notice ok" style={{ fontSize:12, marginTop:0 }}>
            <b>Queued {fmt(lastResult.queued)}</b> ·
            {' '}{fmt(lastResult.total)} in scope · {lastResult.at.toLocaleTimeString()}
          </div>}
          <div className="muted" style={{ fontSize:11, marginTop:'auto' }}>
            1 credit = 1 real check, including re-checks. Unknown and error results are refunded.
          </div>
        </div>
      </div>
    </div>

    {/* ── ACTIVITY TABLE ── */}
    <div className="card table-card" style={{ marginTop:14 }}>
      <div className="mini-row">
        <div>
          <h2 style={{ margin:0, fontSize:16 }}>Activity</h2>
          <span className="muted" style={{ fontSize:12 }}>
            {statusFilter ? `Filtered: ${STATUS_META[statusFilter]?.label || statusFilter}` : 'All contacts with a verification record'}
            {' · '}{fmt(previewTotal)} total
          </span>
        </div>
        <div className="row" style={{ gap:8 }}>
          <span className="muted" style={{ fontSize:12 }}>{selectedRows.length} selected</span>
          <button className="btn sm" disabled={!!busy || noCredits || !selectedRows.length} onClick={verifyRows}
            title={noCredits ? 'No verification credits — buy a pack first' : undefined}>
            {busy === 'run' ? 'Queuing…' : 'Verify selected'}
          </button>
        </div>
      </div>

      <table style={{ marginTop:10 }}>
        <thead><tr>
          <th style={{ width:36 }}>
            <input type="checkbox" aria-label="Select all shown"
              checked={preview.length > 0 && preview.every(c => selectedRows.includes(c._id))}
              onChange={e => setSelectedRows(e.target.checked ? preview.map(c => c._id) : [])} />
          </th>
          <th>Contact</th><th>Lists</th><th>Result</th><th>Checked</th><th></th>
        </tr></thead>
        <tbody>
          {preview.map(c => <tr key={c._id}>
            <td><input type="checkbox" aria-label={`Select ${c.email}`}
              checked={selectedRows.includes(c._id)}
              onChange={() => setSelectedRows(v => v.includes(c._id) ? v.filter(x => x !== c._id) : [...v, c._id])} /></td>
            <td>
              <b style={{ fontSize:13 }}>{c.firstName || (c.email || '').split('@')[0]}</b>
              <div className="muted" style={{ fontSize:11 }}>{c.email}</div>
            </td>
            <td><div className="row" style={{ gap:4, flexWrap:'wrap' }}>
              {(c.listIds || []).slice(0, 2).map(id => <span className="badge" key={id}>{listMap[id]?.name || 'list'}</span>)}
              {(c.listIds || []).length > 2 && <span className="muted" style={{ fontSize:11 }}>+{c.listIds.length - 2}</span>}
              {!(c.listIds || []).length && <span className="muted" style={{ fontSize:11 }}>—</span>}
            </div></td>
            <td>{(() => { const v = effVerification(c); return v
              ? <span className={`badge ${{ VALID:'ok', INVALID:'danger',DISPOSABLE:'danger',ROLE_ACCOUNT:'warn',FULL_INBOX:'warn', CATCH_ALL:'warn', RISKY:'warn', ERROR:'warn', PENDING:'', UNKNOWN:'' }[v.status] || ''}`}
                  title={v.reason || ''}>
                  {v.status}
                </span>
              : <span className="muted" style={{ fontSize:11 }}>not checked</span>; })()}</td>
            <td className="muted" style={{ fontSize:11.5 }}>
              {c.verification?.verifiedAt ? new Date(c.verification.verifiedAt).toLocaleString(undefined, { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }) : '—'}
            </td>
            <td>
              {c.verification?.status !== 'VALID' && <button className="btn ghost sm" disabled={!!busy || noCredits}
                title={noCredits ? 'No verification credits — buy a pack first' : 'Queue this address'}
                onClick={() => runVerify({ contactIds: [c._id], ...(force ? { force: true } : {}) }, 'Contact queued')}>
                Verify
              </button>}
            </td>
          </tr>)}
          {!preview.length && <tr><td colSpan={6}><div className="empty">
            {statusFilter ? 'Nothing with this status.' : 'No checks yet — pick some lists above to run your first verification.'}
          </div></td></tr>}
        </tbody>
      </table>
    </div>

    {/* ── RULES ── */}
    <div className="card" style={{ marginTop:14 }}>
      <h2 style={{ margin:0, fontSize:16 }}>How credits work</h2>
      <div className="row" style={{ gap:8, flexWrap:'wrap', marginTop:10 }}>
        <span className="chip"><b>Every check costs 1 credit</b> — no free re-checks</span>
        <span className="chip">“Unknown” refunded automatically</span>
        <span className="chip">Errors refunded · retry later</span>
        <span className="chip">Credits never expire</span>
        <span className="chip">Bounce / unsub / complaint protection always free</span>
        <span className="chip">Plans include none — credits come from packs only</span>
      </div>
      <p className="muted" style={{ fontSize:12, marginTop:10, marginBottom:0 }}>
        Each address is checked through the verification service, and the result is saved to your contacts.
        No local fallback is used. An unavailable or inconclusive check stays on review and is refunded.
        Verification reduces risk but cannot guarantee delivery or inbox placement.
      </p>
    </div>
  </>;
}

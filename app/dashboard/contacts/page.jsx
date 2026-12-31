'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { get, getStrict, post, patch, del } from '../../../lib/api';
import ContactListRail from '../../../components/ContactListRail';
import PageHead from '../../../components/PageHead';
import Modal from '../../../components/Modal';
import CopyRecipientsEditor,{CopyRecipientsSummary} from '../../../components/CopyRecipientsEditor';
import {normalizeCopySettings} from '../../../lib/recipient-copies.mjs';
import FullPageDialog from '../../../components/FullPageDialog';
import SlideOver from '../../../components/SlideOver';
import Icon from '../../../components/Icon';
import { useToast } from '../../../components/ToastProvider';
import { parseCSV, guessMapping, buildContacts } from '../../../lib/csv';
import { notify } from '../../../lib/notify';

const arr = v => Array.isArray(v) ? v : (v?.items || []);

// Display the saved API verdict unchanged. Delivery status and suppression
// remain separate and still control whether sending is permitted.
const effVerification = c => c.verification?.status ? c.verification : null;

export default function Contacts(){
 const toast = useToast();
 const [items,setItems] = useState([]);
 const [lists,setLists] = useState([]);
 const [search,setSearch] = useState('');
 const [searchMode,setSearchMode] = useState('substring');
 const [listFilter,setListFilter] = useState('');
 const [email,setEmail] = useState('');
 const [name,setName] = useState('');
 const [company,setCompany] = useState('');
 const [renameId,setRenameId] = useState('');
 const [renameValue,setRenameValue] = useState('');
 const [bulk,setBulk] = useState('');
 const [bulkOpen,setBulkOpen] = useState(false);
 const [pasteListId,setPasteListId]=useState(''),[pasteBusy,setPasteBusy]=useState(false);
 const [csvOpen,setCsvOpen] = useState(false);
 const [csvRows,setCsvRows] = useState([]);
 const [csvName,setCsvName] = useState('');
 const [mapping,setMapping] = useState({});
 const [customTokens,setCustomTokens] = useState([]);
 const [personalizeOpen,setPersonalizeOpen] = useState(false);
 const [newToken,setNewToken] = useState({ token:'', label:'', fallback:'' });
 const [tokenBusy,setTokenBusy] = useState(false);
 const [step,setStep] = useState('upload');
 const [importing,setImporting] = useState(false);
 const fileRef = useRef(null), loadEpoch=useRef(0), lastSearch=useRef(search);
 const [editContact,setEditContact] = useState(null);
 const [editLists,setEditLists] = useState([]);
 const [contactsLoading,setContactsLoading] = useState(true);
 const [page,setPage] = useState(0),[total,setTotal]=useState(0),[selected,setSelected]=useState([]),[targetList,setTargetList]=useState(''),[actionBusy,setActionBusy]=useState(false);
 const [verifFilter,setVerifFilter]=useState('');   // '' | UNVERIFIED | status
 const [statsError,setStatsError]=useState('');
 const [vStats,setVStats]=useState(null);          // GET /contacts/verification-stats
 const [verifyBusy,setVerifyBusy]=useState(false);
 const [newCopies,setNewCopies]=useState({enabled:true,cc:[],bcc:[]}),[copyEdit,setCopyEdit]=useState(null),[copyBusy,setCopyBusy]=useState(false);
 const [detail,setDetail]=useState(null);          // contact-detail slide-over
 const [detailData,setDetailData]=useState(null);
 const [detailBusy,setDetailBusy]=useState(false);
 const [exporting,setExporting]=useState(false);
 const [loadError,setLoadError]=useState('');

 const loadStats = () => {
  const epoch=loadEpoch.current;
  const query=new URLSearchParams({...(listFilter?{listId:listFilter}:{}),...(search?{search}:{})});
  return getStrict('/contacts/verification-stats'+(query.size?'?'+query.toString():'')).then(r=>{if(epoch===loadEpoch.current){setVStats(r);setStatsError('');}}).catch(()=>{if(epoch===loadEpoch.current){setVStats(null);setStatsError('Verification counts are temporarily unavailable.');}});
 };

 const load = async () => {
  const epoch=++loadEpoch.current;
  try {
   const query = new URLSearchParams({limit:'100',skip:String(page*100),...(search ? {search}:{}),...(listFilter ? {listId:listFilter}:{}),
     ...(verifFilter ? {verification:verifFilter}:{})});
   const [c,l] = await Promise.all([getStrict(`/contacts?${query}`), getStrict('/contacts/lists')]);
   if(epoch !== loadEpoch.current)return;
   setLoadError('');
   setSearchMode(c.searchMode || 'substring');
   setItems(arr(c)); setTotal(c.total ?? arr(c).length); setLists(arr(l));
   loadStats();
  } catch(e) { if(epoch===loadEpoch.current){setLoadError(e.message||'Could not load contacts.');notify(toast, e);} } finally { if(epoch===loadEpoch.current)setContactsLoading(false); }
 };
 useEffect(() => { ++loadEpoch.current; setContactsLoading(true); setVStats(null); setItems([]); setSelected([]); const debounce=lastSearch.current!==search?250:0;lastSearch.current=search;const timer=setTimeout(load,debounce); return ()=>clearTimeout(timer); }, [search,listFilter,verifFilter,page]);
 useEffect(() => { setSelected([]); }, [search,listFilter,verifFilter,page]);

 const loadTokens = () => get('/personalization/tokens').then(r => setCustomTokens(arr(r.custom || []))).catch(()=>{});
 useEffect(() => { loadTokens(); if (new URLSearchParams(location.search).get('personalize')) setPersonalizeOpen(true); }, []);

 // Verify selected (or a single row) — PENDING + queue; fresh duplicates come
 // back skipped (free), credits are only spent on real work.
 const verifyContacts = async (ids) => {
  if(!ids.length || verifyBusy)return;
  setVerifyBusy(true);
  try {
   const r = await post('/contacts/verify', { contactIds: ids });
   toast({ title:`${r.queued} address(es) queued for verification`,
     message:`Every checked address uses 1 credit. ${r.note||'Queued checks run as verification capacity becomes available. Inconclusive checks are refunded.'}` });
   setSelected([]); await load(); loadStats();
  } catch(e){ notify(toast,e); } finally { setVerifyBusy(false); }
 };

 const saveRename = async id => {
  if (renameValue.trim().length < 2) { setRenameId(''); return; }
  try { await patch(`/contacts/lists/${id}`,{name:renameValue.trim()}); setRenameId(''); toast('List renamed'); load(); }
  catch(e){ notify(toast, e); }
 };
 const removeList = async l => {
  if (!window.confirm(`Delete list “${l.name}”? Contacts stay in your workspace.`)) return;
  try { await del(`/contacts/lists/${l._id}`); if(listFilter===l._id)setListFilter(''); toast('List removed'); load(); }
  catch(e){ notify(toast, e); }
 };
 const addContact = async () => {
  if (!/^\S+@\S+\.\S+$/.test(email)) { toast('Enter a valid email','warn'); return; }
  let copyRecipients;try{copyRecipients=normalizeCopySettings(newCopies);}catch(e){toast(e.message,'warn');return;}
  try { const r=await post('/contacts',{copyRecipients,email:email.toLowerCase().trim(),firstName:name||email.split('@')[0],company,
    listIds:listFilter?[listFilter]:[]}); setEmail('');setName('');setCompany('');setNewCopies({enabled:true,cc:[],bcc:[]});toast(r.existing ? 'Existing contact kept; selected list added if needed' : 'Contact added');load(); }
  catch(e){ notify(toast, e); }
 };
 const readCsv = file => {
  if (file.size > 5 * 1024 * 1024) { toast('CSV is larger than 5 MB','error'); return; }
  const reader = new FileReader();
  reader.onload = e => {
   const rows = parseCSV(String(e.target.result || ''));
   setCsvRows(rows); setCsvName(file.name); setStep(rows.length ? 'map' : 'upload');
   setMapping(guessMapping(rows.columns || ['email','name','company']));
   if (!rows.length) toast('No valid emails found in that file','warn');
   else {
     const custom = Object.values(guessMapping(rows.columns||[])).filter(v=>v==='custom').length;
     toast({ title:`${rows.length} contacts read`, message:custom?`${custom} extra column(s) found — we mapped them as personalization fields. You can change any of them.`:'Everything mapped automatically — confirm to finish.' });
   }
  };
  reader.onerror = () => toast('Could not read that file','error');
  reader.readAsText(file);
 };
 const uploadCsv = async () => {
  setImporting(true);
  const contacts = buildContacts(csvRows, mapping);
  // Register any custom columns as real personalization tokens so {{tokens}} work in templates.
  const customKeys = [...new Set(Object.values(mapping).filter(v => v === 'custom'))];
  for (const column of Object.keys(mapping).filter(c => mapping[c] === 'custom')) {
   const token = column.replace(/[^a-zA-Z0-9_.]/g, '_').toLowerCase();
   if (!customTokens.some(t => t.token === token)) {
    try { await post('/personalization/tokens',{ token, label:column, source:'contact.customFields', fallback:'' }); }
    catch { /* already registered — safe to continue */ }
   }
  }
  try {
   const r = await post('/contacts/import',{ contacts, listIds:listFilter?[listFilter]:[], immediate:true });
   toast({ title:r.job==='queued'?'Import queued':'Import finished', message:r.job==='queued'?'Large import queued for processing. Refresh contacts after the worker completes.':`${r.created||0} new · ${r.addedToLists||0} existing contacts added to lists · ${r.invalid||0} invalid. No duplicate contacts were created.` + (customKeys.length?` ${customKeys.length} column(s) became personalization tokens.`:'' ) });
   setCsvRows([]); setCsvName(''); setMapping({}); setStep('upload'); setCsvOpen(false); load(); loadTokens();
  } catch(e){ notify(toast, e); }
  finally{ setImporting(false); }
 };
 const importBulk = async () => {
  if(pasteBusy)return;
  const rows = bulk.split('\n').map(s=>s.trim()).filter(s=>/^\S+@\S+\.\S+$/.test(s))
    .map(e=>({email:e.toLowerCase(),listIds:pasteListId?[pasteListId]:[]}));
  if (!rows.length) { toast('Paste at least one valid email','warn'); return; }
  setPasteBusy(true);
  try { const r=await post('/contacts/import',{contacts:rows,listIds:pasteListId?[pasteListId]:[],immediate:true});
   toast(r.job==='queued'?'Import queued; refresh when processing completes.':`${r.created||0} new · ${r.addedToLists||0} existing contacts added to lists`); setBulk('');setBulkOpen(false);load(); }
  catch(e){ notify(toast, e); } finally {setPasteBusy(false);}
 };
 const openEditor = c => { setEditContact(c); setEditLists(c.listIds||[]); };
 const saveEditor = async () => {
  try { await post(`/contacts/${editContact._id}/lists`,{listIds:editLists}); setEditContact(null); toast('Categories updated'); load(); }
  catch(e){ notify(toast, e); }
 };
 const toggleEdit = id => setEditLists(v => v.includes(id) ? v.filter(x=>x!==id) : [...v,id]);

 const visible = items;
 const toggleSelected = id => setSelected(v => v.includes(id) ? v.filter(x=>x!==id) : [...v,id]);
 const doBulk = async (action, ids=selected) => {
  if(!ids.length || actionBusy)return;
  if(action==='add_to_list' && !targetList){toast('Choose a destination list','warn');return;}
  if(action==='delete' && !window.confirm(`Delete ${ids.length} contact(s) from the workspace and all lists? Re-importing the same email will restore the contact.`))return;
  setActionBusy(true);
  try {const r=await post('/contacts/bulk-action',{action,ids,...(action==='add_to_list'?{listId:targetList}:{})});toast(action==='delete'?`${r.matched} contact(s) deleted`:`${r.matched} contact(s) added to the list`);setSelected([]);await load();}
  catch(e){notify(toast,e);}finally{setActionBusy(false);}
 };
 const listName = id => lists.find(l=>l._id===id)?.name || id;

 // ── Full-detail export (same filters as the table) ──
 const exportContacts = async () => {
  if (exporting) return;
  setExporting(true);
  try {
   const q = new URLSearchParams({...(search ? {search}:{}),...(listFilter ? {listId:listFilter}:{}),
     ...(verifFilter ? {verification:verifFilter}:{})});
   const r = await get(`/contacts/export?${q}`);
   if (!r?.csv) { toast('Nothing to export yet','warn'); return; }
   const blob = new Blob([r.csv], { type:'text/csv;charset=utf-8' });
   const url = URL.createObjectURL(blob);
   const a = document.createElement('a');
   a.href = url; a.download = r.filename || 'contacts-export.csv'; a.click();
   URL.revokeObjectURL(url);
   toast({ title:`Exported ${r.total ?? 0} contact(s)`, message:'CSV includes profile, verification + TRAP RISK, suppression and personalization fields.' });
  } catch(e){ notify(toast,e); } finally { setExporting(false); }
 };

 // ── Contact detail slide-over (profile · verification · activity) ──
 const openDetail = async c => {
  setDetail(c); setDetailData(null); setDetailBusy(true);
  try { setDetailData(await get(`/contacts/${c._id}`)); }
  catch(e){ notify(toast,e); } finally { setDetailBusy(false); }
 };

 return <>
  <PageHead title="Contacts" subtitle="A clearer view of every contact, list and next opportunity."
   actions={<div className="row"><input aria-label="Search contacts in the selected list" placeholder={searchMode==='exact'?'Exact email, first name, last name or company…':'Search selected list…'} value={search} onChange={e=>{setPage(0);setSearch(e.target.value);}}/>
    <button className="btn secondary sm" onClick={exportContacts} disabled={exporting} title="Download every field as CSV (uses the current filters)">
      <Icon name="download" size={15}/> {exporting?'Exporting…':'Export CSV'}</button>
    <button className="btn secondary sm" onClick={()=>{setCsvOpen(true);setStep('upload');}}><Icon name="download" size={15}/> Upload CSV</button>
    <button className="btn ghost sm" onClick={()=>setPersonalizeOpen(true)}><Icon name="mail" size={15}/> Personalization</button>
    <button className="btn ghost sm" onClick={()=>{setPasteListId(listFilter);setBulkOpen(true);}}>Paste emails</button>
    <Link className="btn ghost sm" href="/dashboard/verification"><Icon name="check" size={15}/> Verify</Link></div>}/>

  {csvOpen && <div className="card luxe-card csv-panel">
   <div className="mini-row"><div><h2 style={{margin:0}}>Import contacts from a file</h2>
    <p className="muted">{step==='map'?'Step 2 · confirm column mapping and personalization':'Step 1 · upload a CSV or Excel export (UTF-8, max 5 MB)'}
     {listFilter?` · saved to ${listName(listFilter)}`:' · saved uncategorised'}</p></div>
    <button className="btn ghost sm" aria-label="Close CSV import" onClick={()=>{setCsvOpen(false);setCsvRows([]);setCsvName('');setStep('upload');}}><Icon name="close" size={14}/></button></div>
   <input ref={fileRef} type="file" accept=".csv,text/csv,text/plain" style={{display:'none'}}
    onChange={e=>{const f=e.target.files?.[0];if(f)readCsv(f);e.target.value='';}}/>

   {step==='upload' && <div className="csv-drop" onClick={()=>fileRef.current?.click()}
    onDragOver={e=>{e.preventDefault();e.currentTarget.classList.add('over');}}
    onDragLeave={e=>e.currentTarget.classList.remove('over')}
    onDrop={e=>{e.preventDefault();e.currentTarget.classList.remove('over');const f=e.dataTransfer.files?.[0];if(f)readCsv(f);}}>
    <Icon name="download" size={26}/><b>Choose a CSV file or drop it here</b>
    <span className="muted">Any column names work — we detect email, name and company for you</span>
   </div>}

   {step==='map' && <>
    <div className="map-head">
     <div><b>{csvName}</b><span className="muted"> · {csvRows.length} rows detected</span></div>
     <button className="btn ghost sm" onClick={()=>{setStep('upload');setCsvRows([]);}}>Choose another file</button>
    </div>
    <div className="map-grid">
     {(csvRows.columns||[]).map(col => {
      const target = mapping[col] || 'ignore';
      const sample = csvRows.find(r => r.__raw?.[col])?.__raw?.[col] || '—';
      return <div className={`map-row ${target==='custom'?'is-custom':''}`} key={col}>
       <div className="map-source"><b>{col}</b><span className="muted">e.g. {String(sample).slice(0,32)}</span></div>
       <Icon name="chevron" size={14}/>
       <select value={target} onChange={e=>setMapping({...mapping,[col]:e.target.value})}>
        <option value="email">Email address</option>
        <option value="firstName">First name</option>
        <option value="lastName">Last name</option>
        <option value="company">Company</option>
        <option value="phone">Phone</option>
        <option value="city">City</option>
        <option value="country">Country</option>
        <option value="title">Job title</option>
        <option value="cc">CC recipients (visible)</option><option value="bcc">BCC recipients (hidden)</option>
        <option value="custom">Personalization token</option>
        <option value="ignore">Don’t import</option>
       </select>
       {target==='custom' && <span className="badge ok">{'{{'+col.replace(/[^a-zA-Z0-9_.]/g,'_').toLowerCase()+'}}'}</span>}
      </div>;
     })}
    </div>
    <div className="notice ok" style={{marginTop:12}}>
     <b>Personalization is set up automatically.</b> Extra columns become tokens you can drop into any email —
     {' '}<code>{'{{city}}'}</code>, <code>{'{{phone}}'}</code> — each with a safe fallback. Change any mapping above before saving.
    </div>
    <div className="table-card" style={{marginTop:12}}><table><thead><tr><th>Email</th><th>Name</th><th>Company</th><th>CC · visible</th><th>BCC · hidden</th><th>Personalization</th></tr></thead><tbody>
     {buildContacts(csvRows, mapping).slice(0,4).map((r,i)=><tr key={i}><td>{r.email}</td><td>{r.firstName||'—'}</td><td>{r.company||'—'}</td>
      <td>{r.copyRecipients?.cc||'—'}</td><td>{r.copyRecipients?.bcc||'—'}</td><td className="muted" style={{fontSize:11}}>{Object.entries(r.customFields||{}).map(([k,v])=>`${k}: ${v}`).join(' · ')||'—'}</td></tr>)}
    </tbody></table></div>
    <div className="row" style={{justifyContent:'space-between',marginTop:12}}>
     <span className="muted">Preview shows the first 4 of {buildContacts(csvRows, mapping).length} valid contacts</span>
     <div className="row">
      <button className="btn ghost sm" onClick={()=>{setStep('upload');setCsvRows([]);}}>Back</button>
      <button className="btn sm" disabled={importing||!buildContacts(csvRows,mapping).length} onClick={uploadCsv}>
       {importing?'Saving…':`Confirm & save ${buildContacts(csvRows,mapping).length} contacts`}</button>
     </div>
    </div>
   </>}
  </div>}

  {bulkOpen && <FullPageDialog title="Paste email addresses" eyebrow="QUICK IMPORT" description="Bring your audience together in a few seconds. One email per line — existing contacts are safely added to your chosen list." onClose={()=>{if(!pasteBusy)setBulkOpen(false);}}>
   <div className="fp-grid"><section className="fp-card"><div className="fp-card-head"><div className="fp-icon"><Icon name="mail" size={20}/></div><div><h2>Your contacts</h2><p>Paste your email addresses below</p></div></div>
    <label htmlFor="paste-emails">Email addresses</label><textarea id="paste-emails" rows={12} placeholder={'one@example.com\ntwo@example.com'} value={bulk} onChange={e=>setBulk(e.target.value)} disabled={pasteBusy}/>
    <div className="fp-help">{bulk.split('\n').map(x=>x.trim()).filter(x=>/^\S+@\S+\.\S+$/.test(x)).length} valid lines · invalid lines are skipped</div>
    <label htmlFor="paste-list">Add to list</label><select id="paste-list" value={pasteListId} onChange={e=>setPasteListId(e.target.value)} disabled={pasteBusy}><option value="">No list · uncategorised</option>{lists.map(l=><option key={l._id} value={l._id}>{l.name}</option>)}</select>
    <div className="fp-actions"><button className="btn secondary" disabled={pasteBusy} onClick={()=>setBulkOpen(false)}>Cancel</button><button className="btn" disabled={pasteBusy||!bulk.trim()} onClick={importBulk}><Icon name="plus" size={15}/>{pasteBusy?'Importing…':'Import contacts'}</button></div>
   </section><aside className="fp-side"><div className="fp-side-icon">✦</div><h3>Good contacts.
No duplicates.</h3><p>Already in your workspace? We’ll reuse the contact and add it to the selected list instead of creating another record.</p><div className="fp-side-rule"/><span>ONE CONTACT · MULTIPLE LISTS</span></aside></div>
  </FullPageDialog>}

  {loadError&&<div className="notice danger" role="alert">{loadError} <button className="btn ghost sm" onClick={load}>Try again</button></div>}
  <ContactListRail lists={lists} active={listFilter} loading={contactsLoading} onSelect={id=>{setPage(0);setListFilter(id);}}
   onRename={l=>{setRenameId(l._id);setRenameValue(l.name);}} onRemove={removeList}
   onCreate={async value=>{await post('/contacts/lists',{name:value});toast('List created');await load();}}/>
  {renameId&&<Modal title="Rename list" onClose={()=>setRenameId('')} footer={<><button className="btn secondary" onClick={()=>setRenameId('')}>Cancel</button><button className="btn" onClick={()=>saveRename(renameId)}>Save name</button></>}><label htmlFor="rename-audience-list">List name</label><input id="rename-audience-list" autoFocus maxLength={80} value={renameValue} onChange={e=>setRenameValue(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')saveRename(renameId);}}/></Modal>}
  <div className="contacts-layout contacts-layout-r73">

   <div>
    <div className="card luxe-card" style={{padding:16}}>
     <h2>Add contact {listFilter?`to ${listName(listFilter)}`:'(uncategorised)'}</h2>
     <div className="contact-add">
      <input aria-label="New contact email" placeholder="Email address" type="email" value={email} onChange={e=>setEmail(e.target.value)}/>
      <input aria-label="New contact first name" placeholder="First name" value={name} onChange={e=>setName(e.target.value)}/>
      <input aria-label="New contact company" placeholder="Company" value={company} onChange={e=>setCompany(e.target.value)}/>
      <button className="btn sm" onClick={addContact}><Icon name="plus" size={14}/> Save contact</button>
     </div>
     <details className="contact-copy-details"><summary>Optional CC / BCC for this contact</summary><CopyRecipientsEditor contactMode value={newCopies} onChange={setNewCopies}/></details>
    </div>
    <div className="card table-card luxe-card" style={{marginTop:14}}>
     <div className="contacts-bulk-bar">
       <b>{selected.length} selected</b><span className="muted">Selection is for this page only</span>
       <select value={targetList} onChange={e=>setTargetList(e.target.value)} aria-label="Destination list"><option value="">Choose list…</option>{lists.map(l=><option key={l._id} value={l._id}>{l.name}</option>)}</select>
       <button className="btn secondary sm" disabled={!selected.length||actionBusy||contactsLoading} onClick={()=>doBulk('add_to_list')}>Add to list</button>
       <button className="btn sm" disabled={!selected.length||verifyBusy||contactsLoading||(vStats?.credits?.remaining===0)} onClick={()=>verifyContacts(selected)}
         title={vStats?.credits?.remaining===0?'No verification credits — buy a pack in Billing':'1 credit per check — every run'}>
         {verifyBusy?'Queuing…':'Verify selected'}</button>
       <button className="btn ghost sm" disabled={!selected.length||actionBusy||contactsLoading} onClick={()=>doBulk('delete')}>Delete selected</button>
     </div>
     <section className="contact-filters" aria-label="Verification filters for selected list" aria-busy={contactsLoading}>
      <div className="mini-row"><div><h2>{listFilter?listName(listFilter):'All contacts'}</h2><p className="muted">Verification results in this list{searchMode==='exact'?' · Encrypted search: exact values only; names are case-sensitive.':''}{search?' · matching your search':''}. Sending suppression remains separate.</p></div>
       <span className="badge">{contactsLoading?'Loading…':`${total.toLocaleString()} matching contacts`}</span></div>
      <div className="contact-status-facets">
       {[['','All results'],['VALID','Valid'],['INVALID','Invalid'],['UNVERIFIED','Not checked']].map(([status,label])=><button key={status} type="button" aria-pressed={verifFilter===status} className={`chip ${verifFilter===status?'chip-active':''}`} onClick={()=>{setPage(0);setVerifFilter(status);}}>{label} <b>{vStats?(status?vStats.counts?.[status]??0:vStats.total??0):'…'}</b></button>)}
       <label className="contact-status-select">More results<select aria-label="All verification statuses within selected list" value={verifFilter} onChange={e=>{setPage(0);setVerifFilter(e.target.value);}}>
        <option value="">All results{vStats?` (${vStats.total??0})`:''}</option>
        {['VALID','INVALID','UNVERIFIED','PENDING','DISPOSABLE','ROLE_ACCOUNT','FULL_INBOX','CATCH_ALL','RISKY','UNKNOWN','ERROR'].map(status=><option key={status} value={status}>{status.replaceAll('_',' ')}{vStats?` (${vStats.counts?.[status]??0})`:''}</option>)}
       </select></label>
      </div>
      {statsError&&<div className="notice" role="alert">{statsError} <button className="btn ghost sm" onClick={loadStats}>Retry counts</button></div>}
      <div className="mini-row"><span className="muted">{verifFilter?`Showing: ${verifFilter.replaceAll('_',' ')}`:'All verification results'}{search?` · Search: “${search}”`:''}</span>
       {(verifFilter||search)&&<button className="btn ghost sm" onClick={()=>{setPage(0);setVerifFilter('');setSearch('');}}>Clear filters</button>}
       {vStats?.credits&&<span className="muted">Verification credits: {vStats.credits.remaining<0?'unlimited':vStats.credits.remaining}</span>}</div>
     </section>
     <table aria-busy={contactsLoading} aria-label="Contacts in selected list"><thead><tr><th><input type="checkbox" disabled={contactsLoading} aria-label="Select all contacts on this page" checked={visible.length>0 && visible.every(c=>selected.includes(c._id))} onChange={e=>setSelected(e.target.checked?visible.map(c=>c._id):[])} /></th><th>Contact</th><th>Company</th><th>Categories</th><th>Status</th><th>Verified</th><th><span className="sr-only">Contact actions</span></th></tr></thead><tbody>
      {visible.map(c=><tr key={c._id} className={selected.includes(c._id)?'audience-row-selected':undefined}>
       <td><input type="checkbox" aria-label={`Select ${c.email}`} checked={selected.includes(c._id)} onChange={()=>toggleSelected(c._id)} /></td>
       <td><div className="row contact-open" onClick={()=>openDetail(c)} title="Open full detail" role="button" tabIndex={0}
         onKeyDown={e=>{if(e.key==='Enter')openDetail(c);}}>
        <span className="avatar">{(c.email||'?')[0].toUpperCase()}</span>
        <div><b>{c.firstName||c.email.split('@')[0]}</b><div className="muted" style={{fontSize:11}}>{c.email}</div></div></div></td>
       <td>{c.company||'—'}</td>
       <td><div className="row" style={{gap:4}}>{(c.listIds||[]).length
        ? (c.listIds||[]).map(x=><span className="badge" key={x}>{listName(x)}</span>)
        : <span className="muted">uncategorised</span>}</div></td>
       <td><span className={`badge ${c.status === 'bounced' ? 'danger' : c.status === 'unsubscribed' ? 'warn' : 'ok'}`}>
         {c.status || 'subscribed'}</span>
        <div className="muted" style={{fontSize:11}}>{c.consentSource ? `consent · ${c.consentSource}` : 'consent · not recorded'}</div></td>
       <td>{(() => { const v = effVerification(c);
        const trap = v ? (v.trapRisk || (v.riskFlags||[]).find(f=>String(f).startsWith('trap_risk'))||null) : null;
        const trapLvl = trap==='trap_risk_high'?'high':trap==='trap_risk_medium'?'medium':trap;
        return v
        ? <><span className={`badge ${{VALID:'ok',INVALID:'danger',DISPOSABLE:'danger',ROLE_ACCOUNT:'warn',FULL_INBOX:'warn',CATCH_ALL:'warn',RISKY:'warn',ERROR:'warn',PENDING:'',UNKNOWN:''}[v.status]||''}`}
            title={v.reason||''}>{v.status}</span>
          {trapLvl && <span className={`badge ${trapLvl==='high'?'danger':'warn'}`} style={{marginLeft:4}}
            title="TRAP RISK — typo · domain age · MX shape · patterns · bounce history">trap:{trapLvl}</span>}</>
        : <span className="muted" style={{fontSize:11}}>not checked</span>; })()}</td>
       <td><button className="btn ghost sm" onClick={()=>openDetail(c)} aria-label={`View ${c.email}`} title="Full detail"><Icon name="eye" size={14}/> View</button>
        <button className="btn ghost sm" onClick={()=>openEditor(c)}><Icon name="contacts" size={14}/> Lists</button>
        {c.verification?.status!=='VALID' && <button className="btn ghost sm" disabled={verifyBusy||vStats?.credits?.remaining===0}
          onClick={()=>verifyContacts([c._id])} aria-label={`Verify ${c.email}`}
          title={vStats?.credits?.remaining===0?'No verification credits — buy a pack in Billing':'Verify this address (1 credit if a real check is needed)'}>Verify</button>}
        <button className="btn ghost sm" disabled={actionBusy} onClick={()=>doBulk('delete',[c._id])} aria-label={`Delete ${c.email}`}>Delete</button></td>
      </tr>)}
      {contactsLoading && !visible.length && [0,1,2,3,4].map(r=><tr key={`sk${r}`} aria-hidden="true">
       {[0,1,2,3,4,5,6].map(cell=><td key={cell}><span className="skeleton-block" style={{display:'block',width:`${46+((r+cell)%3)*16}%`,height:9}}/></td>)}
      </tr>)}
      {!contactsLoading && !visible.length&&<tr><td colSpan={7}><div className="empty">{search||verifFilter?'No contacts match these filters in this list. Try another status or clear filters.':'This list has no contacts yet. Add a contact or import a file to get started.'}</div></td></tr>}
     </tbody></table>
     <div className="contacts-page-nav"><span>{total ? `${page*100+1}–${Math.min((page+1)*100,total)} of ${total}` : '0 contacts'}</span><button className="btn ghost sm" disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><button className="btn ghost sm" disabled={(page+1)*100>=total} onClick={()=>setPage(p=>p+1)}>Next</button></div>
    </div>
   </div>
  </div>

  {personalizeOpen && <FullPageDialog title="Make every email personal" eyebrow="PERSONALIZATION" description="Create reusable fields for more meaningful messages — with a fallback whenever a value is missing." onClose={()=>setPersonalizeOpen(false)}>
   <div className="fp-grid"><section className="fp-card"><div className="fp-card-head"><div className="fp-icon"><Icon name="code" size={20}/></div><div><h2>Your fields</h2><p>Use these tokens in your email subject or content.</p></div></div>
    <div className="fp-token-grid">{['first_name','last_name','company','email','sender_name'].map(t=><div className="fp-token" key={t}><code>{'{{'+t+'}}'}</code><span>Built-in</span></div>)}
     {customTokens.map(t=><div className="fp-token" key={t._id || t.token}><code>{'{{'+t.token+'}}'}</code><span>{t.label||'Custom'}</span></div>)}</div>
    <div className="fp-separator"/><h2>Create a field</h2><p className="fp-muted">Add a token, display name and optional fallback.</p>
    <div className="fp-fields"><div><label htmlFor="token-name">Token name</label><input id="token-name" placeholder="e.g. city" value={newToken.token} onChange={e=>setNewToken({...newToken,token:e.target.value})}/></div><div><label htmlFor="token-label">Label</label><input id="token-label" placeholder="e.g. City" value={newToken.label} onChange={e=>setNewToken({...newToken,label:e.target.value})}/></div><div><label htmlFor="token-fallback">Fallback <span>(optional)</span></label><input id="token-fallback" placeholder="e.g. your city" value={newToken.fallback} onChange={e=>setNewToken({...newToken,fallback:e.target.value})}/></div></div>
    <div className="fp-actions"><button className="btn secondary" onClick={()=>setPersonalizeOpen(false)}>Done</button><button className="btn" disabled={tokenBusy||!newToken.token.trim()} onClick={async()=>{setTokenBusy(true);try{await post('/personalization/tokens',newToken);setNewToken({token:'',label:'',fallback:''});toast('Field added');loadTokens();}catch(e){notify(toast,e);}finally{setTokenBusy(false);}}}><Icon name="plus" size={15}/> {tokenBusy?'Adding…':'Add field'}</button></div>
   </section><aside className="fp-side"><div className="fp-side-icon">✧</div><h3>Thoughtful messages,
at every scale.</h3><p>Tokens bring contact details into your templates. CSV imports can also create fields from extra columns.</p><div className="fp-side-rule"/><span>PERSONAL BY DESIGN</span></aside></div>
  </FullPageDialog>}

  {editContact && <Modal title={`Categories · ${editContact.email}`} onClose={()=>setEditContact(null)}
   footer={<><button className="btn secondary" onClick={()=>setEditContact(null)}>Cancel</button>
    <button className="btn" onClick={saveEditor}>Save</button></>}>
   <p className="muted">Select every list this contact belongs to. A contact can be in multiple categories.</p>
   <div className="picker" style={{marginTop:12,maxHeight:300}}>
    {lists.map(l=><label key={l._id} className="pick"><input type="checkbox" checked={editLists.includes(l._id)}
      onChange={()=>toggleEdit(l._id)}/>{l.name}</label>)}
    {!lists.length&&<span className="muted">Create a list first.</span>}
   </div>
  </Modal>}

  {copyEdit&&<Modal title="Contact CC / BCC" onClose={()=>{if(!copyBusy)setCopyEdit(null);}} footer={<><button className="btn secondary" disabled={copyBusy} onClick={()=>setCopyEdit(null)}>Cancel</button><button className="btn" disabled={copyBusy} onClick={async()=>{let value;try{value=normalizeCopySettings(copyEdit.value);}catch(e){toast(e.message,'warn');return;}setCopyBusy(true);try{await patch('/contacts/'+copyEdit.id,{copyRecipients:{...value,enabled:true}});setCopyEdit(null);toast('Copy recipients saved');setDetailData(d=>d?{...d,contact:{...d.contact,copyRecipients:value}}:d);await load();}catch(e){notify(toast,e);}finally{setCopyBusy(false);}}}>{copyBusy?'Saving…':'Save copy recipients'}</button></>}><CopyRecipientsEditor contactMode value={copyEdit.value} onChange={value=>setCopyEdit(e=>({...e,value}))} disabled={copyBusy}/></Modal>}
  {/* ── Contact detail: profile · verification + TRAP RISK · suppression · activity ── */}
  {detail && <SlideOver title={detail.firstName || detail.email.split('@')[0]}
   subtitle={detail.email} width={560} onClose={()=>{setDetail(null);setDetailData(null);}}
   footer={<>
    <span className="muted" style={{marginRight:'auto',fontSize:12}}>1 credit per re-check</span>
    <button className="btn secondary" onClick={()=>{setDetail(null);setDetailData(null);}}>Close</button>
    {detail.verification?.status!=='VALID' && <button className="btn" disabled={verifyBusy||vStats?.credits?.remaining===0}
      onClick={()=>{verifyContacts([detail._id]);setDetail(null);}}
      title={vStats?.credits?.remaining===0?'No verification credits — buy a pack in Billing':'Run a live check (1 credit)'}>
      {verifyBusy?'Queuing…':'Verify now'}</button>}
   </>}>
   {detailBusy && <div className="empty">Loading full detail…</div>}
   {!detailBusy && detailData && (() => {
    const c = detailData.contact || detail;
    const v = effVerification(c);
    const trap = v?.trapRisk || ((v?.riskFlags||[]).includes('trap_risk_high') ? 'high'
      : (v?.riskFlags||[]).includes('trap_risk_medium') ? 'medium' : null);
    const ev = detailData.events || [];
    const st = detailData.stats || {};
    const sup = detailData.suppression;
    const Row = ({k, children}) => <div className="detail-row"><span>{k}</span><div>{children}</div></div>;
    return <div className="contact-detail">
     <section className="contact-copy-overview"><h3>Copy recipients</h3><CopyRecipientsSummary contactMode value={c.copyRecipients}/><button className="btn secondary sm" onClick={()=>{setCopyEdit({id:c._id,value:c.copyRecipients||{enabled:true,cc:[],bcc:[]}});setDetail(null);setDetailData(null);}}>Edit CC / BCC</button><p className="muted">Only used by campaigns and automations that enable contact-specific copies.</p></section>
     {/* Profile */}
     <div className="detail-hero">
      <span className="avatar" style={{width:46,height:46,fontSize:19}}>{(c.email||'?')[0].toUpperCase()}</span>
      <div style={{minWidth:0}}>
       <b style={{fontSize:16}}>{[c.firstName,c.lastName].filter(Boolean).join(' ') || c.email.split('@')[0]}</b>
       <div className="muted" style={{fontSize:12.5,wordBreak:'break-all'}}>{c.email}</div>
       <div className="row" style={{gap:6,marginTop:6,flexWrap:'wrap'}}>
        <span className={`badge ${c.status==='bounced'?'danger':c.status==='unsubscribed'?'warn':'ok'}`}>{c.status||'subscribed'}</span>
        {v ? <span className={`badge ${{VALID:'ok',INVALID:'danger',DISPOSABLE:'danger',ROLE_ACCOUNT:'warn',FULL_INBOX:'warn',CATCH_ALL:'warn',RISKY:'warn',ERROR:'warn',PENDING:'',UNKNOWN:''}[v.status]||''}`}
          title={v.reason||''}>{v.status}</span>
         : <span className="badge">not checked</span>}
        {trap && <span className={`badge ${trap==='high'?'danger':'warn'}`} title="TRAP RISK — typo · domain age · MX shape · patterns · bounce history">
          trap risk: {trap}</span>}
       </div>
      </div>
     </div>

     {/* Suppression — the absolute "never send again" ledger */}
     {sup && <div className="notice warn" style={{marginTop:12}}>
      <b>Never send again</b> — on the suppression ledger ({sup.reason||'bounced'}) since {String(sup.createdAt||'').slice(0,10)}. Campaigns and automations skip this address automatically.
     </div>}

     {/* Verification detail */}
     <div className="detail-section">
      <h4>Verification</h4>
      {v ? <>
       <Row k="Status"><b>{v.status}</b> {v.reason?`· ${String(v.reason).replace(/_/g,' ')}`:''}</Row>
       <Row k="Confidence">{v.confidence||'—'}
        {typeof v.confidenceScore === 'number' && <>
         <b> · {v.confidenceScore}/100</b>
         <span className="muted"> — verification confidence</span>
        </>}</Row>
       {trap && <Row k="TRAP RISK"><b className={trap==='high'?'':''}>{trap}</b>
        <span className="muted"> — typo · domain age · MX shape · patterns · bounce history</span></Row>}
       {(v.riskFlags||[]).length>0 && <Row k="Risk flags"><div className="row" style={{gap:4,flexWrap:'wrap'}}>
        {v.riskFlags.map(f=><span className="badge warn" key={f}>{String(f).slice(0,42)}</span>)}</div></Row>}
       <Row k="Checked">{v.verifiedAt?new Date(v.verifiedAt).toLocaleString():'—'}</Row>
      </> : <span className="muted">Never checked — run a live multi-method check (1 credit).</span>}
     </div>

     {/* Profile fields */}
     <div className="detail-section">
      <h4>Profile</h4>
      <Row k="Company">{c.company||'—'}</Row>
      <Row k="Job title">{c.title||'—'}</Row>
      <Row k="Phone">{c.phone||'—'}</Row>
      <Row k="Location">{[c.city,c.country].filter(Boolean).join(', ')||'—'}</Row>
      <Row k="Lists">{(detailData.lists||[]).length
        ? <div className="row" style={{gap:4,flexWrap:'wrap'}}>{detailData.lists.map(l=><span className="badge" key={l.id}>{l.name}</span>)}</div>
        : <span className="muted">uncategorised</span>}</Row>
      <Row k="Tags">{(c.tags||[]).length
        ? <div className="row" style={{gap:4,flexWrap:'wrap'}}>{c.tags.map(t=><span className="badge" key={t}>{t}</span>)}</div>
        : <span className="muted">—</span>}</Row>
      <Row k="Consent">{c.consentSource?`recorded · ${c.consentSource}`:'not recorded'}</Row>
      <Row k="Added">{c.createdAt?new Date(c.createdAt).toLocaleString():'—'}</Row>
      {c.customFields && Object.keys(c.customFields).length>0 && <Row k="Custom fields">
       <div className="row" style={{gap:4,flexWrap:'wrap'}}>
        {Object.entries(c.customFields).map(([k,val])=><span className="badge" key={k}>{k}: {String(val).slice(0,28)}</span>)}</div></Row>}
     </div>

     {/* Sending activity */}
     <div className="detail-section">
      <h4>Activity</h4>
      <div className="row" style={{gap:8,flexWrap:'wrap',marginTop:2}}>
       {[['Sent',st.sent],['Opened',st.opened],['Clicked',st.clicked],['Bounced',st.bounced]].map(([k,n])=>
        <span className="badge" key={k} style={{padding:'6px 10px'}}>{k}: <b>{n||0}</b></span>)}
      </div>
      {ev.length>0 && <div style={{marginTop:10,display:'grid',gap:6}}>
       {ev.slice(0,8).map((e,i)=><div key={e._id||i} className="row" style={{gap:8,fontSize:12}}>
        <span className={`badge ${{bounced:'danger',complained:'danger',unsubscribed:'warn',sent:'',opened:'ok',clicked:'ok'}[e.type]||''}`}>{e.type}</span>
        <span className="muted">{String(e.createdAt||'').slice(0,16).replace('T',' ')}</span>
        {e.campaignId && <span className="muted" style={{fontSize:11}}>campaign</span>}
       </div>)}
      </div>}
      {!ev.length && <p className="muted" style={{fontSize:12,marginTop:8}}>No sends yet for this contact.</p>}
     </div>
    </div>;
   })()}
  </SlideOver>}
 </>;
}

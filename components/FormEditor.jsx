'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {getStrict as get,post,patch,del} from '../lib/api';
import {formSlugIssue} from '../lib/form-slug.mjs';
import {FORM_DEFAULTS} from '../lib/form-design.mjs';
import PageHead from './PageHead';
import PageSkeleton from './PageSkeleton';
import Icon from './Icon';
import FormDesignPanel from './FormDesignPanel';
import FormPreview from './FormPreview';
import {useToast} from './ToastProvider';
const arr=v=>Array.isArray(v)?v:v?.items||[];
const TYPE_LABELS={text:'Short text',email:'Email',tel:'Phone',textarea:'Long text',select:'Dropdown',number:'Number',date:'Date',checkbox:'Checkbox',radio:'Multiple choice',url:'Website URL'};
const blankField=()=>({key:`field_${crypto.randomUUID().slice(0,8)}`,label:'',type:'text',required:false,placeholder:'',width:'full'});
const emptyDraft=()=>({name:'',slug:'',headline:'',description:'',submitLabel:'Subscribe',successMessage:'Thanks — you are on the list.',redirectUrl:'',fields:[{key:'email',label:'Email',type:'email',required:true,placeholder:'you@company.com',locked:true},{key:'first_name',label:'First name',type:'text',required:false,placeholder:'Dana'}],listId:'',automationId:'',tags:'',appearance:{...FORM_DEFAULTS}});
const toFormDraft=f=>({name:f.name||'',slug:f.slug||'',headline:f.headline||'',description:f.description||'',submitLabel:f.submitLabel||'Subscribe',successMessage:f.successMessage||'',redirectUrl:f.redirectUrl||'',fields:f.fields||[],listId:f.listId||'',automationId:f.automationId||'',tags:(f.tags||[]).join(', '),appearance:f.appearance||{...FORM_DEFAULTS}});
const TABS=[['content','Content','01'],['fields','Fields','02'],['design','Design','03'],['connections','Settings','04'],['responses','Responses','05'],['embed','Embed','06']];
export default function FormEditor({formId=null,templateId=null,initialTab='content'}){
 const router=useRouter(),toast=useToast(),activeId=formId;
 const [active,setActive]=useState(null),[draft,setDraft]=useState(emptyDraft),[snapshot,setSnapshot]=useState(''),[tab,setTab]=useState(TABS.some(t=>t[0]===initialTab)?initialTab:'content');
 const [loading,setLoading]=useState(true),[loadError,setLoadError]=useState(''),[reload,setReload]=useState(0),[busy,setBusy]=useState(''),[saveError,setSaveError]=useState(''),[whiteLabel,setWhiteLabel]=useState(false),[options,setOptions]=useState({lists:[],automations:[]});
 const [subs,setSubs]=useState({items:[],total:0}),[subsLoading,setSubsLoading]=useState(false),[subsError,setSubsError]=useState(''),[embed,setEmbed]=useState(null),[embedError,setEmbedError]=useState('');
 const [showNewList,setShowNewList]=useState(false),[listName,setListName]=useState(''),[listBusy,setListBusy]=useState(false),[listError,setListError]=useState(''),[slugCheck,setSlugCheck]=useState({state:'idle',message:''});
 const alive=useRef(true),saving=useRef(false),subVersion=useRef(0),embedVersion=useRef(0);
 const dirty=!loading&&JSON.stringify(draft)!==snapshot,slugIssue=activeId?'':formSlugIssue(draft.slug);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;subVersion.current++;embedVersion.current++;};},[]);
 useEffect(()=>{let live=true;setLoading(true);setLoadError('');Promise.all([get('/forms/meta/options',{retry:false,probe:false,timeoutMs:10000}),formId||templateId?get('/forms/'+encodeURIComponent(formId||templateId),{retry:false,probe:false,timeoutMs:10000}):Promise.resolve(null)]).then(([meta,form])=>{if(!live)return;setOptions({lists:arr(meta.lists),automations:arr(meta.automations)});setWhiteLabel(meta.whiteLabel===true);const next=form?toFormDraft(form):emptyDraft();if(!formId&&form){next.name=form.name+' copy';next.slug='';next.listId='';next.automationId='';next.tags='';}setDraft(next);setSnapshot(JSON.stringify(next));setActive(formId?form:null);}).catch(e=>{if(live)setLoadError(e.status===404?'This form is no longer available in this workspace.':e.message||'Could not load the form. Please try again.');}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[formId,templateId,reload]);
 useEffect(()=>{if(!dirty)return;const warn=e=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
 useEffect(()=>{if(activeId||loading)return;let live=true;if(slugIssue){setSlugCheck({state:'idle',message:''});return;}setSlugCheck({state:'checking',message:'Checking availability…'});const timer=setTimeout(()=>{get('/forms/meta/slug?slug='+encodeURIComponent(draft.slug),{retry:false,probe:false,timeoutMs:8000}).then(result=>{if(live)setSlugCheck({state:result.available?'available':'taken',message:result.available?'Available — reserved when you create the form.':'This slug is unavailable. Choose another.'});}).catch(()=>{if(live)setSlugCheck({state:'unknown',message:'Availability could not be checked. We will check securely when you create the form.'});});},400);return()=>{live=false;clearTimeout(timer);};},[draft.slug,activeId,loading,slugIssue]);
 const set=(key,value)=>setDraft(d=>({...d,[key]:value}));
 const setField=(i,key,value)=>setDraft(d=>({...d,fields:d.fields.map((f,j)=>i===j?{...f,[key]:value}:f)}));
 const moveField=(i,step)=>setDraft(d=>{const fields=[...d.fields],target=i+step;if(target<0||target>=fields.length)return d;[fields[i],fields[target]]=[fields[target],fields[i]];return {...d,fields};});
 const duplicateField=i=>setDraft(d=>d.fields.length>=15?d:{...d,fields:d.fields.flatMap((f,j)=>j===i?[f,{...f,key:blankField().key,locked:false,label:f.label+' copy'}]:[f])});
 const back=()=>{if(!dirty||window.confirm('Discard your unsaved form changes?'))router.push('/dashboard/forms');};
 const loadSubs=async id=>{const version=++subVersion.current;setSubsLoading(true);setSubsError('');try{const r=await get(`/forms/${id}/submissions?limit=200`,{retry:false,probe:false,timeoutMs:10000});if(alive.current&&version===subVersion.current)setSubs({items:arr(r.items),total:r.total||0});}catch(e){if(alive.current&&version===subVersion.current)setSubsError(e.message||'Responses could not be loaded.');}finally{if(alive.current&&version===subVersion.current)setSubsLoading(false);}};
 const loadEmbed=async id=>{const version=++embedVersion.current;setEmbedError('');try{const result=await get(`/forms/${id}/embed?origin=${encodeURIComponent(window.location.origin)}`,{retry:false,probe:false,timeoutMs:10000});if(alive.current&&version===embedVersion.current)setEmbed(result);}catch(e){if(alive.current&&version===embedVersion.current)setEmbedError(e.message||'Embed code could not be loaded.');}};
 useEffect(()=>{if(!activeId||loading||loadError)return;if(tab==='responses')void loadSubs(activeId);if(tab==='embed'&&!dirty)void loadEmbed(activeId);},[tab,activeId,loading,loadError,dirty]);
 const createList=async()=>{if(!listName.trim()){setListError('Enter a list name.');return;}setListBusy(true);setListError('');try{const list=await post('/contacts/lists',{name:listName.trim()});if(!list?._id)throw Error('Could not create the list.');if(!alive.current)return;setOptions(o=>({...o,lists:[...o.lists,list]}));set('listId',list._id);setListName('');setShowNewList(false);toast('List created. Save the form to keep this selection.');}catch(e){if(alive.current)setListError(e.message);}finally{if(alive.current)setListBusy(false);}};
 const save=async()=>{
  if(saving.current)return;setSaveError('');if(draft.name.trim().length<2){setSaveError('Give the form a name (at least 2 characters).');setTab('content');return;}
  if(!activeId&&(slugIssue||slugCheck.state==='taken')){setSaveError(slugIssue||slugCheck.message);setTab('content');return;}
  if(draft.fields.some(f=>!f.label.trim())){setSaveError('Give every field a label before saving.');setTab('fields');return;}
  if(draft.fields.some(f=>['select','radio'].includes(f.type)&&!f.options?.some(o=>o.trim()))){setSaveError('Add at least one choice to every dropdown or multiple-choice field.');setTab('fields');return;}
  saving.current=true;setBusy('save');try{const body={...draft,tags:draft.tags.split(',').map(t=>t.trim()).filter(Boolean),listId:draft.listId||null,automationId:draft.automationId||null};if(activeId)delete body.slug;else body.status='paused';const saved=activeId?await patch('/forms/'+activeId,body):await post('/forms',body);if(!alive.current)return;setActive(saved);const next=toFormDraft(saved);setDraft(next);setSnapshot(JSON.stringify(next));setEmbed(null);toast(activeId?'Changes saved. Your public URL is unchanged.':'Form created and paused. Your slug is now permanently locked.');if(!activeId)router.replace('/dashboard/forms/'+encodeURIComponent(saved._id)+'/edit');}catch(e){if(alive.current){setSaveError(e.message||'Could not save. Please try again.');if(!activeId&&e.status===409){setSlugCheck({state:'taken',message:e.message});setTab('content');}}}finally{saving.current=false;if(alive.current)setBusy('');}
 };
 const toggleStatus=async()=>{if(dirty){setSaveError('Save your changes before changing publishing status.');return;}setBusy('status');try{const status=active.status==='paused'?'live':'paused';const result=await patch('/forms/'+activeId,{status});if(alive.current){setActive({...active,...result});toast(status==='live'?'Form is now live.':'Form paused. Existing responses are retained.');}}catch(e){if(alive.current)setSaveError(e.message);}finally{if(alive.current)setBusy('');}};
 const remove=async()=>{if(!window.confirm('Delete this form? Its public page turns off, but existing responses are retained.'))return;setBusy('delete');try{await del('/forms/'+activeId);if(alive.current){setSnapshot(JSON.stringify(draft));router.replace('/dashboard/forms');}}catch(e){if(alive.current)setSaveError(e.message);}finally{if(alive.current)setBusy('');}};
 const copy=async(text,what)=>{try{await navigator.clipboard.writeText(text);toast(what+' copied');}catch{toast('Copy failed. Select the code and copy it manually.','warn');}};
 const exportCsv=async()=>{try{const r=await get(`/forms/${activeId}/submissions?format=csv&limit=500`,{retry:false,probe:false,timeoutMs:10000}),url=URL.createObjectURL(new Blob([r.csv],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download=r.filename;a.click();URL.revokeObjectURL(url);toast(`Exported up to 500 responses (${r.total} total).`);}catch(e){toast(e.message,'warn');}};
 const previewFields=(active?.fields||draft.fields).filter(f=>f.label);
 if(loading)return <PageSkeleton kind="form-editor"/>;
 if(loadError)return <section className="card fe-load-error" role="alert"><h1>We could not open this form</h1><p>{loadError}</p><button className="btn" onClick={()=>setReload(n=>n+1)}>Try again</button><Link className="btn secondary" href="/dashboard/forms">Back to forms</Link></section>;
 return <div className="fe-workspace">
  <div className="fe-breadcrumb"><button onClick={back}>← All forms</button><span>/</span><span>{activeId?'Edit form':'Create a form'}</span></div>
  <PageHead title={activeId?active?.name||'Edit form':'Create your form'} subtitle={activeId?'Refine the experience. Your public URL stays the same.':'Start with your content and a permanent URL. Save when you are ready.'}/>
  <div className="fe-toolbar"><div className="fe-save-state" role="status"><span className={`badge ${active?.status==='live'?'ok':'warn'}`}>{activeId?active?.status==='paused'?'Paused':'Live':'New form'}</span><span>{dirty?'● Unsaved changes':activeId?'✓ All changes saved':'Paused until you publish'}</span></div><div className="fe-toolbar-actions">{activeId&&<><a className="btn secondary sm" href={'/f/'+active.slug} target="_blank" rel="noopener">Open page ↗</a><button className="btn secondary sm" disabled={!!busy||dirty} onClick={toggleStatus}>{active.status==='paused'?'Publish form':'Pause form'}</button></>}<button className="btn sm" onClick={save} disabled={!!busy||!!activeId&&!dirty}>{busy==='save'?'Saving…':activeId?'Save changes':'Create form'}</button></div></div>
  {saveError&&<div className="notice warn" role="alert">{saveError}</div>}
  <div className="fe-tabs" role="group" aria-label="Form editor sections">{TABS.map(([key,label,number])=><button key={key} aria-pressed={tab===key} onClick={()=>setTab(key)}><small>{number}</small>{label}</button>)}</div>
  {!['responses','embed'].includes(tab)&&<div className="fe-editor-grid"><section className="card fe-panel" aria-label={TABS.find(t=>t[0]===tab)?.[1]+' settings'}>
   {tab==='content'&&<><div className="fe-section-head"><span>01 / THE FIRST IMPRESSION</span><h2>Make it feel like you.</h2><p>A clear headline, a useful promise, and a URL you can keep.</p></div>
   <div className="fe-slug-card"><label htmlFor="form-slug">Public URL slug {activeId&&<span className="badge">Locked permanently</span>}</label><div className="fe-slug-input"><span>/f/</span><input id="form-slug" value={draft.slug} onChange={e=>set('slug',e.target.value.toLowerCase())} readOnly={!!activeId} maxLength={60} autoComplete="off" spellCheck={false} placeholder="your-newsletter" aria-invalid={!activeId&&!!draft.slug&&!!slugIssue} aria-describedby="form-slug-help"/></div><p id="form-slug-help">{activeId?'This URL was set when the form was created. It cannot be changed, even through the API.':'Choose once: 3–60 lowercase letters, numbers and single hyphens. No random suffix is added. It cannot be changed after creation.'}</p>{!activeId&&draft.slug&&<div role="status" className={'fe-slug-status '+slugCheck.state}>{slugIssue||slugCheck.message}</div>}</div>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
              <div><label htmlFor="form-name">Form name</label>
                <input style={{ width: '100%' }} id="form-name" value={draft.name} onChange={e => set('name', e.target.value)} placeholder="Newsletter signup" /></div>
              <div><label htmlFor="form-button">Button label</label>
                <input style={{ width: '100%' }} id="form-button" value={draft.submitLabel} onChange={e => set('submitLabel', e.target.value)} placeholder="Subscribe" /></div>
            </div>
            <label htmlFor="form-headline" style={{ marginTop: 10 }}>Headline</label>
            <input style={{ width: '100%' }} id="form-headline" value={draft.headline} onChange={e => set('headline', e.target.value)} placeholder="Get the weekly brief" />
            <label htmlFor="form-description" style={{ marginTop: 10 }}>Description <span className="muted">(optional)</span></label>
            <input style={{ width: '100%' }} id="form-description" value={draft.description} onChange={e => set('description', e.target.value)} placeholder="One short line about what people get." />

</>}
 {tab==='fields'&&<><div className="fe-section-head"><span>02 / ASK THE RIGHT QUESTIONS</span><h2>A thoughtful form starts with less.</h2><p>Reorder, duplicate and refine up to 15 fields.</p></div>            <h3 style={{ marginTop: 18 }}>Fields</h3>
            <p className="muted" style={{ fontSize: 11.5, margin: '0 0 8px' }}>Email is always collected — it is how the contact is identified.</p>
            {draft.fields.map((f, i) => <div className="fm-field-row" key={f.key || i}>
              <div className="fs-field-order"><b>Field {i+1}</b><button type="button" className="icon-btn sm" aria-label={`Move field ${i+1} up`} disabled={i===0} onClick={()=>moveField(i,-1)}>↑</button><button type="button" className="icon-btn sm" aria-label={`Move field ${i+1} down`} disabled={i===draft.fields.length-1} onClick={()=>moveField(i,1)}>↓</button><button type="button" className="btn ghost sm" disabled={f.key==='email'||draft.fields.length>=15} onClick={()=>duplicateField(i)}>Duplicate</button></div>
              <input className="fm-field-label" value={f.label ?? ''} onChange={e => setField(i, 'label', e.target.value)} placeholder="Label" maxLength={60} aria-label={`Field ${i + 1} label`} />
              <input className="fm-field-placeholder" value={f.placeholder ?? ''} onChange={e => setField(i, 'placeholder', e.target.value)} placeholder="Placeholder" maxLength={60} aria-label={`Field ${i + 1} placeholder`} />
              <select aria-label={`Field ${i+1} type`} value={f.type} disabled={f.locked} onChange={e => setField(i, 'type', e.target.value)}>
                {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              <label className="row" style={{ fontSize: 11.5, gap: 5, margin: 0 }}>
                <input type="checkbox" checked={!!f.required} disabled={f.locked}
                  onChange={e => setField(i, 'required', e.target.checked)} /> required</label>
              <button className="icon-btn sm" title={f.locked ? 'Email field cannot be removed' : 'Remove field'}
                disabled={f.locked} onClick={() => setDraft(d => ({ ...d, fields: d.fields.filter((_, j) => j !== i) }))}>
                <Icon name="close" size={12} /></button>
              <label className="fs-field-width">Width<select value={f.width||'full'} onChange={e=>setField(i,'width',e.target.value)}><option value="full">Full row</option><option value="half">Half row (2-column layout)</option></select></label><label className="fs-field-help">Help text<input value={f.helpText||''} onChange={e=>setField(i,'helpText',e.target.value)} maxLength={240} placeholder="A short hint below this field"/></label>
              {['select','radio'].includes(f.type) && <label className="fm-options">Choices <span className="muted">(one per line)</span>
                <textarea value={(f.options || []).join('\n')} onChange={e => setField(i, 'options', e.target.value.split('\n'))} rows={3} aria-label={`Field ${i + 1} dropdown choices`} /></label>}
            </div>)}
            <p className="muted" style={{fontSize:11, margin:'4px 0 8px'}}>Placeholders appear in text fields and dropdowns; browsers do not display them for checkboxes or date fields.</p>
            <button className="btn ghost sm" disabled={draft.fields.length>=15} onClick={() => setDraft(d => ({ ...d, fields: [...d.fields, blankField()] }))}>
              <Icon name="plus" size={12} /> Add field</button>

</>}
 {tab==='design'&&<FormDesignPanel value={draft.appearance} onChange={value=>set('appearance',value)} whiteLabel={whiteLabel}/>}
 {tab==='connections'&&<><div className="fe-section-head"><span>04 / AFTER THE RESPONSE</span><h2>Give every lead a next step.</h2><p>Connect your audience, automation and success experience.</p></div>            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 16 }}>
              <div><label>Save contacts to list</label>
                <select style={{ width: '100%' }} value={draft.listId} onChange={e => set('listId', e.target.value)}>
                  <option value="">No list</option>
                  {options.lists.map(l => <option key={l._id} value={l._id}>{l.name}</option>)}
                </select>
                <button type="button" className="btn ghost sm" style={{marginTop:6}} onClick={() => { setShowNewList(v => !v); setListError(''); }} aria-expanded={showNewList}>+ Create new list</button>
                {showNewList && <div className="fm-new-list">
                  <label htmlFor="fm-list-name">New list name</label>
                  <input id="fm-list-name" value={listName} onChange={e => setListName(e.target.value)} maxLength={80} placeholder="e.g. Newsletter" disabled={listBusy} onKeyDown={e => { if(e.key === 'Enter') { e.preventDefault(); createList(); } }} />
                  <button type="button" className="btn secondary sm" disabled={listBusy} onClick={createList}>{listBusy ? 'Creating…' : 'Create and select'}</button>
                  {listError && <p role="alert" className="fm-list-error">{listError}</p>}
                </div>}
              </div>
              <div><label>Start automation</label>
                <select style={{ width: '100%' }} value={draft.automationId} onChange={e => set('automationId', e.target.value)}>
                  <option value="">None</option>
                  {options.automations.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                </select></div>
            </div>
            <label style={{ marginTop: 10 }}>Tags added to new contacts <span className="muted">(comma separated)</span></label>
            <input style={{ width: '100%' }} value={draft.tags} onChange={e => set('tags', e.target.value)} placeholder="newsletter, website" />

            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
              <div><label>Success message</label>
                <input style={{ width: '100%' }} value={draft.successMessage} onChange={e => set('successMessage', e.target.value)} /></div>
              <div><label>Or redirect to <span className="muted">(optional URL)</span></label>
                <input style={{ width: '100%' }} value={draft.redirectUrl} onChange={e => set('redirectUrl', e.target.value)} placeholder="https://your.site/thanks" /></div>
            </div>

{activeId&&<div className="fe-danger"><h3>Delete this form</h3><p>Turns off the public page. Saved responses and the reserved URL are retained.</p><button className="btn ghost sm" disabled={!!busy} onClick={remove}>Delete form</button></div>}</>}

  </section><div className="fe-preview"><FormPreview draft={draft} whiteLabel={whiteLabel} formId={activeId}/><p className="muted fe-preview-note">Preview only — no responses are saved here.</p></div></div>}
        {tab === 'responses' && <div className="card luxe-card" style={{ padding: 16 }}>
          {!activeId ? <Empty text="Create the form first. Its saved responses will appear here after you publish and share it." />
            : <>
              <div className="fm-stat-row">
                <div className="fm-stat"><b>{subs.total}</b><span>Submissions</span></div>
                <div className="fm-stat"><b>{active?.views || 0}</b><span>Page views</span></div>
                <div className="fm-stat"><b>{subs.total && active?.views ? Math.round((subs.total / active.views) * 100) : 0}%</b><span>Conversion</span></div>
              </div>
              <div className="mini-row" style={{ marginBottom: 8 }}>
                <h3 style={{ margin: 0 }}>Latest submissions</h3>
                <div className="row">
                  <button className="btn ghost sm" onClick={() => loadSubs(activeId)}>Refresh</button>
                  <button className="btn secondary sm" onClick={exportCsv}>Export CSV</button>
                </div>
              </div>
              {subsError&&<p role="alert" className="notice warn">{subsError}</p>}{subsLoading&&<p role="status">Loading responses…</p>}
              {!subsLoading&&!subsError&&subs.items.length === 0
                ? <Empty text="No submissions yet. Open the public page and submit it once to see the whole path working." />
                : <div style={{ overflowX: 'auto' }}><table className="fm-subs">
                  <thead><tr><th>When</th><th>Email</th>{previewFields.filter(f => f.key !== 'email').map(f => <th key={f.key}>{f.label}</th>)}<th>Contact</th></tr></thead>
                  <tbody>{subs.items.map(s => <tr key={s._id}>
                    <td className="muted">{new Date(s.createdAt).toLocaleString()}</td>
                    <td><b>{s.email}</b></td>
                    {previewFields.filter(f => f.key !== 'email').map(f => <td key={f.key}>{s.data?.[f.key] || '—'}</td>)}
                    <td>{s.contactId ? <Link href="/dashboard/contacts" className="muted">in contacts</Link> : '—'}</td>
                  </tr>)}</tbody>
                </table></div>}
              <p className="muted" style={{ fontSize: 11.5, marginTop: 10 }}>
                Showing the latest 200 responses; repeated submissions update the contact but remain separate responses. CSV exports include up to 500 rows.
              </p>
            </>}
        </div>}

        {tab === 'embed' && <div className="card luxe-card" style={{ padding: 16 }}>
          {!activeId ? <Empty text="Save a form first to get its link and embed code." />
            : dirty ? <div className="fs-embed-warning"><b>Save your design before copying embed code.</b><p>Embed snippets reflect the last saved version. Your preview changes are not published yet.</p><button className="btn sm" onClick={save} disabled={busy==='save'}>Save changes</button></div> : !embed ? <div>{embedError&&<p role="alert">{embedError}</p>}<p className="muted" style={{ fontSize: 12.5 }}>Loading saved embed code…</p><button className="btn secondary sm" onClick={()=>loadEmbed(activeId)}>Retry</button></div>
              : <>
                <div className="fs-branding"><b>{embed.whiteLabel?'White-label active':'Standard branding'}</b><p>{embed.whiteLabel?'No visual Emavanta attribution. Network origin remains inspectable; custom domains are not included.':'Powered by Emavanta is included. White-label follows your workspace plan.'}</p></div>
                <h3 style={{ marginTop: 16 }}>Put “{active?.name}” on your website</h3>
                <p className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>
                  Add the form to a custom HTML block on any page of your website. The responsive embed stays on your page and grows to fit the form.
                </p>

                <label style={{ marginTop: 12 }}>1 · Share the hosted page</label>
                <div className="row">
                  <input readOnly value={embed.publicUrl} style={{ flex: 1, minWidth: 0 }} onFocus={e => e.target.select()} />
                  <button className="btn ghost sm" onClick={() => copy(embed.publicUrl, 'Link')}>Copy</button>
                  <a className="btn secondary sm" href={embed.publicUrl} target="_blank" rel="noopener">Open</a>
                </div>

                <label style={{ marginTop: 14 }}>2 · Responsive embed — recommended</label>
                <p className="muted">Paste into a Custom HTML / Embed block in WordPress, Webflow, Shopify or your own page. The script adjusts height automatically; your CMS must allow scripts and iframes.</p>
                <div className="fm-embed">{embed.responsiveSnippet}</div><button className="btn ghost sm" onClick={()=>copy(embed.responsiveSnippet,'Responsive embed')}>Copy responsive embed</button>
                <details className="fs-control-group"><summary>Iframe-only fallback (manual height)</summary>
                <div className="fm-embed">{embed.iframeSnippet}</div>
                <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => copy(embed.iframeSnippet, 'Iframe code')}>Copy iframe</button></details>

                <label style={{ marginTop: 14 }}>3 · Native styled HTML — advanced</label>
                <div className="fm-embed">{embed.htmlSnippet}</div>
                <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => copy(embed.htmlSnippet, 'HTML snippet')}>Copy HTML</button>

                <p className="muted" style={{ fontSize: 11.5, marginTop: 14 }}>
                  The endpoint accepts cross-origin posts: <code>{embed.endpoint}</code>
                  {' '}— 20 submissions per hour per IP, honeypot protected. Native HTML uses your saved style and submits without navigating away when scripts are allowed. Without scripts it opens a JSON response. Your CSP must permit inline styles/scripts and connections to this origin.
                </p>
              </>}
        </div>}
 </div>;
}
const Empty=({text})=><div className="empty"><p>{text}</p></div>;

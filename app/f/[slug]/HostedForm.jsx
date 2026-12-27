'use client';
import {payloadFetch} from '../../../lib/payload-transport.mjs';
import {useEffect,useRef,useState} from 'react';
import FormSurface from '../../../components/FormSurface';
import {formStyle,safeFormUrl} from '../../../lib/form-design.mjs';
export default function HostedForm({form}){
 const [values,setValues]=useState({}),[errors,setErrors]=useState({}),[state,setState]=useState('idle'),[notice,setNotice]=useState(''),[embedded,setEmbedded]=useState(false);const wrap=useRef(null),sending=useRef(false);
 useEffect(()=>{
  const active=new URLSearchParams(window.location.search).get('embed')==='1';setEmbedded(active);if(!active)return;
  let frame=0,lastHeight=0;const report=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const height=Math.ceil(wrap.current?.getBoundingClientRect().height||0);if(height&&height!==lastHeight){lastHeight=height;window.parent.postMessage({type:'form:resize',slug:form.slug,height},'*');}});};
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(report):null;if(wrap.current)observer?.observe(wrap.current);window.addEventListener('resize',report);report();return()=>{observer?.disconnect();cancelAnimationFrame(frame);window.removeEventListener('resize',report);};
 },[form.slug]);
 const change=(key,value)=>{setValues(v=>({...v,[key]:value}));setErrors(e=>({...e,[key]:null}));};
 const submit=async event=>{
  event.preventDefault();if(sending.current||form.status==='paused')return;const local={};
  for(const f of form.fields||[]){const v=f.type==='checkbox'?(values[f.key]?'on':''):String(values[f.key]??'').trim();if(f.required&&!v)local[f.key]=`${f.label} is required`;if(f.type==='email'&&v&&!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v))local[f.key]='That email address looks incomplete';if(f.type==='url'&&v&&!safeFormUrl(v))local[f.key]='Enter a full http or https URL';}
  if(Object.keys(local).length){setErrors(local);setNotice('Please fix the highlighted fields.');return;}
  sending.current=true;setState('sending');setNotice('');
  try{const res=await payloadFetch(`/api/v1/public/forms/${encodeURIComponent(form.slug)}/submit`,{method:'POST',headers:{'content-type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(20000),body:JSON.stringify({fields:values,_hp:values._hp||''})});const body=await res.json().catch(()=>({}));
   if(!res.ok){const fields=body?.error?.details?.fields;if(Array.isArray(fields))setErrors(Object.fromEntries(fields.map(f=>[f.field,f.message])));throw Error(body?.error?.message||'We could not save that just now. Please try again.');}
   const redirect=safeFormUrl(body.redirectUrl);if(redirect){window.location.assign(redirect);return;}setState('done');setNotice(body.message||form.successMessage||'Thank you for your response.');
  }catch(e){setState('idle');setNotice(e.name==='TimeoutError'?'The request timed out. It may have been saved; check before submitting again.':e.message||'We could not reach the service. Please try again.');}finally{sending.current=false;}
 };
 return <main ref={wrap} className={`ef-host ${embedded?'ef-embedded':''}`} style={formStyle(form.appearance)}><FormSurface form={form} values={values} errors={errors} onChange={change} onSubmit={submit} state={state} notice={notice}/></main>;
}

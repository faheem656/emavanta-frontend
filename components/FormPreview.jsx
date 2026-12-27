'use client';
import {useEffect,useState} from 'react';
import FormSurface from './FormSurface';
import {normaliseAppearance} from '../lib/form-design.mjs';
export default function FormPreview({draft,whiteLabel,formId}){
 const [device,setDevice]=useState('desktop'),[values,setValues]=useState({}),[state,setState]=useState('idle');const a=normaliseAppearance(draft.appearance);
 useEffect(()=>{setValues({});setState('idle');},[formId]);
 return <aside className="fs-preview" aria-label="Live form preview"><div className="fs-preview-toolbar"><div><span className="fs-live-dot"/> LIVE PREVIEW</div><div role="group" aria-label="Preview device">{['desktop','mobile'].map(d=><button key={d} type="button" aria-pressed={device===d} onClick={()=>setDevice(d)}>{d==='desktop'?'Desktop':'Mobile'}</button>)}</div></div>
  <div className="fs-preview-canvas" style={{background:a.background}}><div className={`fs-preview-device ${device==='mobile'?'fs-mobile':''}`}><FormSurface form={{...draft,whiteLabel}} values={values} onChange={(k,v)=>setValues(old=>({...old,[k]:v}))} onSubmit={e=>{e.preventDefault();setState('done');}} state={state} notice={state==='done'?draft.successMessage:''} preview/></div></div>
  <div className="fs-preview-foot"><span>Interactive preview · no submissions are saved</span><button type="button" onClick={()=>{setState('idle');setValues({});}}>Reset preview</button></div>
 </aside>;
}

'use client';
import {normaliseAppearance,formStyle} from '../lib/form-design.mjs';
export default function FormSurface({form,values={},errors={},onChange=()=>{},onSubmit=e=>e.preventDefault(),state='idle',notice='',preview=false}){
 const a=normaliseAppearance(form.appearance),done=state==='done',paused=!preview&&form.status==='paused';
 const control=(f)=>{const props={id:`field-${f.key}`,name:f.key,required:!!f.required,'aria-invalid':!!errors[f.key],'aria-describedby':[f.helpText?`help-${f.key}`:'',errors[f.key]?`error-${f.key}`:''].filter(Boolean).join(' ')||undefined};
  if(f.type==='checkbox')return <input {...props} type="checkbox" checked={!!values[f.key]} onChange={e=>onChange(f.key,e.target.checked)}/>;
  if(f.type==='textarea')return <textarea {...props} rows={4} value={values[f.key]??''} placeholder={f.placeholder||''} onChange={e=>onChange(f.key,e.target.value)} maxLength={2000}/>;
  if(f.type==='select')return <select {...props} value={values[f.key]??''} onChange={e=>onChange(f.key,e.target.value)}><option value="">{f.placeholder||'Choose…'}</option>{(f.options||[]).map(o=><option key={o} value={o}>{o}</option>)}</select>;
  return <input {...props} type={['email','url','tel','number','date'].includes(f.type)?f.type:'text'} value={values[f.key]??''} placeholder={f.placeholder||''} onChange={e=>onChange(f.key,e.target.value)} maxLength={2000}/>;
 };
 return <div className="ef-shell" style={formStyle(a)}><form className={`ef-surface ef-${a.layout}`} onSubmit={onSubmit} noValidate aria-label={form.name||'Signup form'}>
  <header className={`ef-header ${a.align==='center'?'ef-center':''}`}>{a.logoUrl&&<img className="ef-logo" src={a.logoUrl} alt={form.organizationName||'Logo'}/>}<h1 className="ef-title">{form.headline||form.name||'Your headline'}</h1>{form.description&&<p className="ef-description">{form.description}</p>}</header>
  {done?<><span className="ef-success-icon" aria-hidden="true">✓</span><div className="ef-result" role="status">{notice||form.successMessage}</div></>:paused?<div className="ef-result" role="status">This form is not accepting responses right now. Please check back later.</div>:<>
   <div className="ef-fields">{(form.fields||[]).map(f=>{const label=<>{f.label||'Untitled field'}{f.required&&<span className="ef-required" aria-hidden="true">*</span>}</>;
    return f.type==='radio'?<fieldset className={`ef-field ${f.width==='half'?'ef-half':''}`} key={f.key}><legend className="ef-label">{label}</legend><div className="ef-radio-options">{(f.options||[]).map((o,i)=><label className="ef-choice" key={o}><input type="radio" name={f.key} required={!!f.required} checked={values[f.key]===o} onChange={()=>onChange(f.key,o)} aria-invalid={!!errors[f.key]}/><span>{o}</span></label>)}</div>{f.helpText&&<small className="ef-help">{f.helpText}</small>}{errors[f.key]&&<small className="ef-error">{errors[f.key]}</small>}</fieldset>:<div className={`ef-field ${f.width==='half'?'ef-half':''}`} key={f.key}>
     {f.type==='checkbox'?<label className="ef-choice" htmlFor={`field-${f.key}`}>{control(f)}<span className="ef-label">{label}</span></label>:<><label className="ef-label" htmlFor={`field-${f.key}`}>{label}</label>{control(f)}</>}
     {f.helpText&&<small className="ef-help" id={`help-${f.key}`}>{f.helpText}</small>}{errors[f.key]&&<small className="ef-error" id={`error-${f.key}`}>{errors[f.key]}</small>}
    </div>;
   })}</div>
   {!preview&&<input className="ef-hp" name="_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={values._hp||''} onChange={e=>onChange('_hp',e.target.value)}/>}
   {notice&&<p className="ef-error" role="alert">{notice}</p>}
   <button className={`ef-button ef-${a.buttonStyle} ef-button-${a.buttonWidth}`} type="submit" disabled={state==='sending'}>{state==='sending'?'Sending…':form.submitLabel||'Subscribe'}</button>
  </>}
  {a.footerText&&<p className="ef-footer">{a.footerText}</p>}
  {!form.whiteLabel&&<p className="ef-credit">Powered by <a href="https://emavanta.com" target="_blank" rel="noopener noreferrer">Emavanta</a></p>}
 </form></div>;
}

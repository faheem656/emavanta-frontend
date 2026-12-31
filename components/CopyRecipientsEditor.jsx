'use client';
import {useId} from 'react';
import {normalizeCopySettings} from '../lib/recipient-copies.mjs';
export const EMPTY_COPIES={enabled:false,useContact:false,cc:[],bcc:[]};
const text=v=>Array.isArray(v)?v.join(', '):v||'';
export function CopyRecipientsSummary({value,contactMode=false}){
 const s={...EMPTY_COPIES,...value};let parsed;try{parsed=normalizeCopySettings(s);}catch{return <p className="notice warn">Review the CC/BCC addresses before saving.</p>;}
 if(!contactMode&&!parsed.enabled)return <p className="copy-off">CC/BCC is off. Each email goes only to its primary recipient.</p>;
 return <div className="copy-summary"><div><span>Visible CC</span><strong>{parsed.cc.join(', ')||'None'}</strong></div><div><span>Private BCC</span><strong>{parsed.bcc.join(', ')||'None'}</strong></div>{!contactMode&&parsed.useContact&&<p>Plus the individual contact’s saved CC/BCC. Addresses are deduplicated per email; BCC takes precedence.</p>}</div>;
}
export default function CopyRecipientsEditor({value=EMPTY_COPIES,onChange,disabled=false,contactMode=false}){
 const id=useId(),s={...EMPTY_COPIES,...value},update=patch=>onChange({...s,...patch}),shown=contactMode||s.enabled;
 let error='';try{normalizeCopySettings(s);}catch(e){error=e.message;}
 return <section className={'recipient-copies '+(shown?'is-enabled':'')} aria-label={contactMode?'Contact copy recipients':'Email copy settings'}>
  <div className="copies-heading"><span className="copies-icon" aria-hidden="true">↗</span><div><span className="copies-eyebrow">{contactMode?'CONTACT PREFERENCES':'THE RIGHT PEOPLE, IN THE LOOP'}</span><h3>{contactMode?'This contact’s CC & BCC':'A thoughtful copy. Not another campaign.'}</h3><p>{contactMode?'Used only when a campaign or automation explicitly enables contact-specific copies.':'Keep an account manager informed, without putting unrelated leads in the same email.'}</p></div></div>
  {!contactMode&&<label className="copies-switch" htmlFor={id+'-enabled'}><input id={id+'-enabled'} type="checkbox" role="switch" checked={s.enabled} disabled={disabled} onChange={e=>update({enabled:e.target.checked})}/><span><b>Enable CC / BCC</b><small>{s.enabled?'Copies are included on each eligible live email.':'Off by default. No surprise recipients.'}</small></span></label>}
  {shown&&<><div className="copies-inputs"><div><label htmlFor={id+'-cc'}>CC <span>Visible to everyone on the email</span></label><textarea id={id+'-cc'} rows={2} autoCapitalize="none" spellCheck={false} disabled={disabled} maxLength={2600} value={text(s.cc)} onChange={e=>update({cc:e.target.value})} placeholder="manager@company.com, colleague@company.com" aria-describedby={id+'-help'} aria-invalid={!!error}/></div><div><label htmlFor={id+'-bcc'}>BCC <span>Hidden from other recipients</span></label><textarea id={id+'-bcc'} rows={2} autoCapitalize="none" spellCheck={false} disabled={disabled} maxLength={2600} value={text(s.bcc)} onChange={e=>update({bcc:e.target.value})} placeholder="archive@company.com" aria-describedby={id+'-help'} aria-invalid={!!error}/></div></div>
   <p className="copies-help" id={id+'-help'}>Email addresses only, separated by commas or semicolons. Up to 10 per field; up to 20 combined copies after contact settings are merged. No names or template tokens.</p>
   {!contactMode&&<label className="copies-contact" htmlFor={id+'-contact'}><input id={id+'-contact'} type="checkbox" checked={s.useContact} disabled={disabled} onChange={e=>update({useContact:e.target.checked})}/><span><b>Also use each contact’s CC/BCC</b><small>Manage these on Contacts or import dedicated CC/BCC columns. Public signup forms cannot set copy recipients.</small></span></label>}
   {error&&<p className="notice danger" role="alert">{error}</p>}
   {!contactMode&&<div className="copies-expectations"><b>Before you switch it on</b><ul><li>The same manager copied on 1,000 leads can receive 1,000 separate emails.</li><li>All recipients count toward the mailbox’s daily allowance. Campaign and plan counters still count primary messages.</li><li>Open/click tracking is disabled on copied messages to avoid attributing a teammate’s activity to a lead.</li><li>Automation conditions based on opens/clicks need emails without copies; copied-message engagement is not treated as a negative result.</li><li>Reply all can include visible CCs. Copies share the email’s unsubscribe link; a copied person could unsubscribe the primary contact.</li><li>Test sends go only to the test address. Review live copy recipients separately before launching.</li></ul></div>}
  </>}
 </section>;
}

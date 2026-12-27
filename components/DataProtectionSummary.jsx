'use client';
import {useEffect,useState} from 'react';
import {getStrict} from '../lib/api';
import Icon from './Icon';
export default function DataProtectionSummary(){
 const [state,setState]=useState(null),[error,setError]=useState(false);
 useEffect(()=>{let alive=true;getStrict('/security/data-protection',{retry:false,probe:false}).then(r=>{if(alive)setState(r);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;};},[]);
 const verified=state?.contentEncryption==='verified';
 return <section className="card data-protection-card" aria-label="Stored data protection">
  <div className="mini-row"><h2><Icon name="shield" size={18}/> Stored data protection</h2><span className={`badge ${verified?'ok':'warn'}`}>{error?'Status unavailable':!state?'Checking…':verified?'Selected-field encryption active':state.mode==='memory'?'Local validation only':'Configuration needs review'}</span></div>
  <p>When database field encryption is active, configured sensitive fields—such as contact names and email addresses, template content and submitted form answers—are encrypted before storage. This does not encrypt every field or the entire database. The authorized server decrypts protected fields when needed.</p>
  <div className="data-protection-grid"><div><b>Private content</b><span>Only fields covered by the configured encryption policy are stored as ciphertext. Saved mailbox credentials use separate application encryption.</span></div><div><b>Working metadata</b><span>Record IDs, relationships, statuses, counters, timestamps and public slugs can remain readable. Published pages and uploaded public images are intended to be read.</span></div><div><b>Secure connection</b><span>Use HTTPS for this site. Administrators must also protect server access, keys and backups. The server and your email provider can read content they process.</span></div></div>
  <p className="muted">This is selected-field protection, not a promise that all data is encrypted. Browser-saved drafts, browser storage and emails after sending are outside this database protection.</p>
  {state?.searchMode==='exact'&&<p className="muted">Encrypted contact search uses exact email or name values; names are case-sensitive.</p>}
  {error&&<p className="muted" role="status">We could not verify the current protection status. Contact your workspace administrator before importing sensitive data.</p>}
 </section>;
}

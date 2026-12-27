'use client';
import {useEffect,useState} from 'react';
import {getStrict} from '../lib/api';
import Icon from './Icon';
export default function PayloadProtectionSummary(){
 const [state,setState]=useState(null),[error,setError]=useState(false);
 useEffect(()=>{let alive=true;getStrict('/security/payload-protection',{retry:false,probe:false}).then(r=>{if(alive)setState(r);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;};},[]);
 const active=state?.required&&state?.requestEncryption&&state?.responseEncryption;
 return <section className="card data-protection-card" aria-label="Browser exchange protection"><div className="mini-row"><h2><Icon name="shield" size={18}/> Browser exchange protection</h2><span className={`badge ${active?'ok':'warn'}`}>{error?'Status unavailable':!state?'Checking…':active?'Encrypted both ways':'Review configuration'}</span></div>
 <p>For protected private API routes, the browser encrypts request content for the server, and the server encrypts responses for this browser. Both decrypt content to use it; the server is not blind to your data. Private keys and database keys are not sent to the other side.</p>
 <div className="data-protection-grid"><div><b>HTTPS + encrypted content</b><span>An additional encryption envelope protects private API content in both directions. HTTPS is still required; this envelope does not hide every connection detail.</span></div><div><b>Replay checks</b><span>Short-lived request IDs are accepted once. An uncertain write is never automatically sent again.</span></div><div><b>Separate database keys</b><span>Database keys stay on the server. Displayed data is readable by the browser; database encryption does not protect local browser storage.</span></div></div>
 <p className="muted">Public pages, published articles and images, health checks and supported provider callbacks do not all use this extra API envelope. Emails sent to recipients are not end-to-end encrypted by this feature.</p>
 {state&&!state.persistentKeys&&<p className="muted" role="status">Local validation uses temporary server keys. Production requires a persistent, securely managed keyring.</p>}
 {error&&<p className="muted" role="status">We could not verify exchange protection. Reload or contact your administrator; the browser will not fall back to unencrypted API content.</p>}
 </section>;
}

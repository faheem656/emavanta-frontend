'use client';
import {useId,useState} from 'react';
import {PREVIEW_INTERVALS,previewOffsets,formatOffset} from '../lib/pacing-preview.mjs';
export default function PacingPreview(){
 const [seconds,setSeconds]=useState(60),id=useId();
 return <div className="pace-preview" aria-label="Interactive sending interval example">
  <div className="pace-preview-top"><span>THE SENDING RHYTHM</span><span className="pace-example">Interactive example</span></div>
  <div className="pace-preview-title"><div><span>Make room between messages.</span><h2>Your pace.<br/><em>Not a rush.</em></h2></div><span className="pace-seal" aria-hidden="true">↗</span></div>
  <label htmlFor={id}>Time between emails</label>
  <select id={id} value={seconds} onChange={e=>setSeconds(Number(e.target.value))}>{PREVIEW_INTERVALS.map(n=><option key={n} value={n}>{n<60?`${n} seconds`:`${n/60} minute${n===60?'':'s'}`}</option>)}</select>
  <ol className="pace-queue" aria-live="polite" aria-atomic="true">{previewOffsets(seconds).map((n,i)=><li key={i}><span className="pace-queue-icon" aria-hidden="true">✉</span><div><b>Message {String(i+1).padStart(2,'0')}</b><small>{i===0?'Example starting point':'After the selected interval'}</small></div><span className="pace-offset">{formatOffset(n)}</span></li>)}</ol>
  <div className="pace-preview-facts"><span>Selected sending window</span><span>Campaign & mailbox caps</span></div>
  <p className="pace-preview-note">Spacing illustration only. Nothing is sent. Actual timing also depends on working windows, limits, queues and provider processing.</p>
 </div>;
}

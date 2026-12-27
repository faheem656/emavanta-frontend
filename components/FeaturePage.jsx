import Link from 'next/link';
import FeatureHero from './FeatureHero';
import FAQ from './FAQ';
import PacingPreview from './PacingPreview';
const defaultSteps=[
 ['Connect','Add your supported sending account and check the connection. You remain responsible for your provider and its rules.'],
 ['Prepare','Choose your audience and content. Review tokens, saved verification results and sending-account availability.'],
 ['Configure','Set the controls available for your workflow. Save drafts before making an explicit launch or activation decision.'],
 ['Review','Monitor recorded activity and delivery feedback. Investigate failures rather than assuming a queued message reached an inbox.']
];
export default function FeaturePage({eyebrow,title,lead,chips=[],sections=[],cta='Create your workspace',steps=defaultSteps,faq=[],related=[],pacing=false}){
 const questions=faq.length?faq:[
 ['Do you provide mailboxes or email delivery?','No. Emavanta runs workflows around supported accounts you connect. Your provider transports the email and sets its own rules and charges.'],
 ['How do I check availability and limits?','Review the current pricing catalogue and your workspace subscription. Capacity, permissions and provider configuration can limit which actions are available.'],
 ['Does this guarantee delivery or inbox placement?','No. Pacing, verification and tracking are tools, not guarantees. Provider acceptance, estimated delivery and confirmed receipts are different signals.']
 ];
 return <><FeatureHero eyebrow={eyebrow} title={title} lead={lead} bullets={chips}/>
 {pacing&&<section className="section container r75-pace-detail"><div><span className="section-tag">OUR SIGNATURE SENDING EXPERIENCE</span><h2 className="section-title">Set the rhythm.<br/><em>Keep the control.</em></h2><p className="section-sub">Try the spacing example. These are supported interval choices, not a live queue or a guarantee of exact delivery time.</p><p className="r75-caption">Human-paced means controlled intervals—not a human typing, identity simulation or a way to avoid provider limits. Campaigns use the selected interval without random jitter.</p></div><PacingPreview/></section>}
 <section className="section container"><span className="section-tag">THE CAPABILITIES</span><h2 className="section-title">Useful by design.<br/><em>Clear in practice.</em></h2><div className="r75-feature-cards">{sections.map((s,i)=><article className="card2" key={s.title}><span className="r75-card-index">{String(i+1).padStart(2,'0')} / {eyebrow.toUpperCase()}</span><h3>{s.title}</h3><p>{s.body}</p>{s.points&&<ul className="feat">{s.points.map(p=><li key={p}>{p}</li>)}</ul>}</article>)}</div></section>
 <section className="r75-workflow-band"><div className="container"><span className="section-tag">FROM SETUP TO FEEDBACK</span><h2 className="section-title">A more considered workflow.</h2><div className="r75-workflow-grid">{steps.map(([t,b],i)=><div key={t}><span>{String(i+1).padStart(2,'0')}</span><h3>{t}</h3><p>{b}</p></div>)}</div></div></section>
 <section className="section container"><span className="section-tag">GOOD TO KNOW</span><h2 className="section-title">The details, <em>without the guesswork.</em></h2><FAQ items={questions}/></section>
 {related.length>0&&<section className="section container"><span className="section-tag">THE REST OF YOUR WORKSPACE</span><h2 className="section-title">Better, <em>together.</em></h2><div className="doc-grid">{related.map(([href,t,b])=><Link href={href} className="doc-card" key={href}><h3>{t} ↗</h3><p>{b}</p></Link>)}</div></section>}
 <section className="section container"><div className="r75-guide-callout"><div><span className="section-tag">A LITTLE CLARITY GOES A LONG WAY</span><h2>Understand the workflow before you send.</h2><p>Practical guides to setup, verification and what campaign numbers actually mean.</p></div><Link className="btn secondary" href="/guides">Read the guides ↗</Link></div></section>
 <section className="section container"><div className="footer-cta r75-final-cta"><span className="section-tag">THOUGHTFUL EMAIL STARTS HERE.</span><h2>Your next email.<br/><em>On your terms.</em></h2><Link className="btn r75-gold-btn" href="/signup">{cta} ↗</Link><p>Connect your own account. Review your settings. Launch when you are ready.</p></div></section></>;
}

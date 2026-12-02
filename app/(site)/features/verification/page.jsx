import {pageMetadata} from '../../../../lib/seo.mjs';
import Link from 'next/link';
import FeatureHero from '../../../../components/FeatureHero';
import FAQ from '../../../../components/FAQ';
export const metadata=pageMetadata({title:'Bulk Email Verification & Email List Checking',description:'Verify individual contacts or whole email lists. Review saved results and use separate one-time verification credits before launching campaigns.',path:'/features/verification'});
const steps=[
 ['01','Choose your audience','Select individual contacts or the lists you want to check. Importing a list does not automatically buy verification checks.'],
 ['02','Run verification','Start a check when you are ready. Emavanta saves the result returned for each requested email address.'],
 ['03','Review, filter, send','Filter any list by its saved result. Use a valid-only campaign audience when you want to send only to contacts with a saved Valid result.']
];
const statuses=[['Valid','A positive verification result. Future delivery and inbox placement are not guaranteed.'],['Invalid','A negative verification result. Invalid results are blocked from sending.'],['Catch-all','The result indicates a catch-all address or domain. Review before outreach.'],['Full inbox','The returned result reports a full mailbox. This is not a permanent invalid-address verdict.'],['Unknown / Error','The check did not return a definitive result. Its verification credit is refunded.'],['Other results','Disposable, role account and other returned categories stay visible as their own results.']];
export default function Verification(){return <>
 <FeatureHero eyebrow="EMAIL VERIFICATION" title="Know your list before you send." lead="Check contacts and whole lists in the same workspace you use for campaigns. Clear saved results, list-level filters and verification credits that stay separate from email sends." bullets={['Individual contacts or whole lists','One-time credit packs','Separate from sending usage']}/>
 <section className="section container"><div className="mini-row"><div><div className="section-tag">A clearer workflow</div><h2 className="section-title">Choose. Check. Review.</h2></div><Link className="btn" href="/signup">Start your workspace →</Link></div>
  <div className="cards3 verification-steps">{steps.map(([n,title,body])=><article className="card2" key={n}><span className="verification-step">{n}</span><h3>{title}</h3><p>{body}</p></article>)}</div>
 </section>
 <section className="section container"><div className="section-tag">Results you can work with</div><h2 className="section-title">A result, not a delivery promise.</h2><p className="section-sub">Verification and delivery tracking answer different questions. A later bounce does not overwrite your saved verification result; independent sending protections still apply.</p><div className="cards3">{statuses.map(([title,body])=><article className="card2" key={title}><h3>{title}</h3><p className="muted">{body}</p></article>)}</div></section>
 <section className="section container"><div className="verification-credit-banner"><div><div className="section-tag">Simple, separate credits</div><h2>Pay for checks. Keep your sends for emails.</h2><p>One credit per definitive verification run. Unknown and Error outcomes are refunded. Rechecking an address is a new run. Verification requests never count as content emails sent.</p><p>Credits are purchased separately from plans as one-time packs and never expire.</p></div><Link className="btn" href="/pricing#verification-credits">Explore credit packs →</Link></div></section>
 <section className="section container"><FAQ items={[
  ['Does importing a list start paid verification?','No. Select the contacts or lists you want to verify and explicitly start the check.'],
  ['Are verification requests counted as sends?','No. Verification uses verification credits. Sending usage is for actual content emails accepted for sending, not verification API requests or queued recipients.'],
  ['Does Valid guarantee delivery?','No. Verification is a point-in-time result. Mailboxes can fill up, sending policies can change and messages can bounce later.'],
  ['Are verification credits included in a plan?','No. Purchase a separate one-time credit pack. Purchased verification credits never expire.']
 ]}/></section>
 </>;}

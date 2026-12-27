'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FAQ from '../../../components/FAQ';
import { signupHrefForPlan } from '../../../lib/auth-flow';
import { FALLBACK_PAYLOAD, fmtLimit } from '../../../lib/plans';

const included = [
  'Human-paced campaigns with selected intervals',
  'Sending windows, timezone and daily caps',
  'Your own connected sending accounts',
  'Templates and supported contact tokens',
  'Preflight and independent sending protections',
  'Workspace roles and optional authenticator 2FA'
];

export default function Pricing(){
  const router = useRouter();
  const [data] = useState(FALLBACK_PAYLOAD);
  const [annual,setAnnual] = useState(false);

  const price = p => annual ? Math.round(p.yearly / 12) : p.monthly;
  const selectPlan = p => router.push(signupHrefForPlan(p.code, annual ? 'annual' : 'monthly'));

  return <>
    <section className="hero2 container" style={{paddingBottom:18}}>
      <div className="badge ok">YOUR WORKSPACE. YOUR CAPACITY.</div>
      <h1 style={{fontSize:52}}>Find your plan.<br/><span className="grad">Keep your rhythm.</span></h1>
      <p className="lead">Choose workspace capacity for human-paced campaigns and the tools around them. You connect and pay for your own sending provider. Verification credits are separate.</p>
      <div className="row r75-billing-toggle" role="group" aria-label="Billing interval" style={{justifyContent:'center',marginTop:22}}>
        <button className={`btn ${annual?'secondary':''}`} aria-pressed={!annual} onClick={()=>setAnnual(false)}>Monthly</button>
        <button className={`btn ${annual?'':'secondary'}`} aria-pressed={annual} onClick={()=>setAnnual(true)}>Yearly · 2 months free</button>
      </div>
      <div className="muted" style={{marginTop:12,fontSize:12}}>Standard USD catalogue · plans are identical in the dashboard</div>
    </section>

    <section className="section container" style={{paddingTop:18}}>
      <div className="cards3 plan-grid">
        {data.plans.map(p=><div className={`priceCard ${p.code==='growth'?'popular':''}`} key={p.code}>
          {p.code==='growth' && <div className="plan-badge">Featured plan</div>}
          <div className="stat-label">{p.name}</div>
          <div className="price">${price(p)}<small>/mo</small></div>
          <p className="muted" style={{fontSize:12}}>{annual?`$${p.yearly} billed once a year`:'billed monthly'}</p>
          <ul className="feat compact">
            <li><b>{fmtLimit(p.limits.sends)}</b> sends / month</li>
            <li><b>{fmtLimit(p.limits.contacts)}</b> contacts</li>
            <li><b>{fmtLimit(p.limits.seats)}</b> seats · <b>{p.limits.mailboxes}</b> connected accounts</li>
            <li><b>{p.limits.client_workspaces}</b> client workspaces</li>
            <li><b>{fmtLimit(p.limits.campaigns)}</b> campaigns · <b>{fmtLimit(p.limits.automations)}</b> automations</li>
            <li>{['growth','scale','business'].includes(p.code) ? <b>No Emavanta footer on campaign emails & hosted forms</b> : 'Emavanta footer on campaign emails & hosted forms'}</li>
          </ul>
          <button className={`btn ${p.code==='growth'?'':'secondary'}`} style={{marginTop:'auto'}} onClick={()=>selectPlan(p)}>
            {p.code==='free'?'Start free':'Choose '+p.name}
          </button>
        </div>)}
      </div>
      <p className="pricing-auth-note">Choose a plan to create your workspace or sign in first. Payment checkout opens only after authentication; signing up does not charge you.</p>
      <p className="muted" style={{fontSize:12,marginTop:18}}>Footer-free means no Emavanta attribution in customer-facing campaign emails or hosted forms. Hosted form URLs and tracking links can still use the platform domain; account and security emails remain Emavanta-branded.</p>
      <div className="strip" style={{marginTop:26}}>
        {included.map(x=><span className="chip" key={x}>✓ {x}</span>)}
      </div>
    </section>

    <section className="section container">
      <h2 className="section-title">Add-ons — raise one limit, not the whole plan</h2>
      <p className="section-sub">Available capacity packs are listed below. Review your subscription, billing interval and checkout total before confirming a purchase.</p>
      <div className="cards3 addon-grid">
        {Object.values(data.addons||{}).filter(a=>a.dimension!=='verification_credits').map(a=><div className="card2 addon" key={a.code}>
          <div className="mini-head">
            <h3>{a.label}</h3>
            <span className="addon-price">${a.price}</span>
          </div>
          <p>+{fmtLimit(a.amount)} {a.dimension.replace(/_/g,' ')} / month</p>
        </div>)}
      </div>
    </section>

    <section id="verification-credits" className="section container">
      <h2 className="section-title">Email verification credits</h2>
      <p className="section-sub">
        Verify selected contacts or entire lists before sending. Review clear saved results such as valid,
        invalid, catch-all and full inbox. Verification uses separate one-time credit packs:
        <b> no plan includes verification credits</b>, and purchased credits <b>never expire</b>.
      </p>
      <div className="cards3 addon-grid">
        {Object.values(data.addons||{}).filter(a=>a.dimension==='verification_credits').map(a=><div className="card2 addon" key={a.code}>
          <div className="mini-head">
            <h3>{fmtLimit(a.amount)} credits</h3>
            <span className="addon-price">${a.price}</span>
          </div>
          <p>${(a.price/(a.amount/1000)).toFixed(2)} per1,000 · one-time, never expires</p>
        </div>)}
      </div>
      <div className="strip" style={{marginTop:22}}>
        <span className="chip">Definitive result: 1 credit per run</span>
        <span className="chip">“Unknown” results refunded automatically</span>
        <span className="chip">Errors refunded automatically</span>
        <span className="chip">Credits never expire</span>
        <span className="chip">Bounce / unsubscribe / complaint protection always free</span>
        <span className="chip">Plans include none — verification is packs only</span>
        <span className="chip">Packs from $19 / 2,000 credits</span>
      </div>
    </section>

    <section className="section container"><div className="r75-guide-callout"><div><span className="section-tag">WHAT YOU ARE BUYING</span><h2>Workspace capacity. Not an inbox promise.</h2><p>Plan send allowances do not override campaign cadence, mailbox daily caps or provider restrictions. Your selected provider still handles transport and may charge separately.</p></div><Link className="btn secondary" href="/features/campaigns">Explore the sending controls ↗</Link></div></section>

    <section className="section container">
      <h2 className="section-title">Pricing questions</h2>
      <FAQ items={[
        ['What is a "send"?','An email submitted through the platform using your own connected account. We do not provide the mailbox or the delivery itself.'],
        ['Does my plan guarantee a sending speed?','No. Plan capacity, campaign pace, working windows, mailbox caps and provider processing all affect when work can run. The catalogue is a capacity allowance, not a performance guarantee.'],
        ['Do mailbox slots include a mailbox?','No. They allow you to connect that many of your own Google/Microsoft/SMTP/ESP accounts. You pay your provider directly.'],
        ['Where do I manage an existing subscription?','Sign in and open Subscriptions. Review the available change, cancellation and billing controls there before confirming a change.'],
        ['Do you provide an email API or mailboxes?','No. We do not provide email-sending APIs, IPs or mailbox supply. You connect your own provider; our internal service only powers the dashboard.'],
        ['How do verification credits work?','A definitive verification run uses one credit. Unknown and Error outcomes are refunded. No plan includes verification credits; purchase separate one-time packs that never expire. Rechecking is a new run.'],
        ['Is verification 100% accurate?','No verifier can honestly promise that. Verification reports the result returned for your requested address. It helps you review a list, but it cannot guarantee future delivery or inbox placement. A mailbox can change after a check.'],
        ['Do you offer GDPR compliance?','No compliance certification is marketed. The customer is the sender/controller and is responsible for their messages. Our legal pages are product-level summaries requiring operator/legal review; they are not a legal opinion or a compliance certificate.']
      ]}/>
      <div className="footer-cta">
        <div><h3>Start with 500 free sends</h3><p className="muted">Create a workspace and verify your email. Review paid choices separately.</p></div>
        <Link className="btn btn-lg" href="/signup">Create workspace</Link>
      </div>
    </section>
  </>;
}

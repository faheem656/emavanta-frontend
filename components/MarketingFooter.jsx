import Link from 'next/link';
const cols = [
  ['Product',[['/features/campaigns','Human-paced sending'],['/features/outreach','Personalized outreach'],['/features/verification','Email verification'],['/features/templates','Templates'],['/features/automation','Automation'],['/features/analytics','Analytics'],['/features/deliverability','Deliverability'],['/pricing','Pricing']]],
  ['Company',[['/blog','Journal'],['/guides','Email guides'],['/about','About us'],['/status','System status'],['/changelog','Changelog'],['/contact','Contact'],['/signup','Get started']]],
  ['Legal',[['/legal/privacy','Privacy'],['/legal/terms','Terms'],['/legal/cookies','Cookies']]]
];
export default function MarketingFooter(){
  return <footer className="footer"><div className="container"><div className="footer-grid">
    <div><div className="logo"><img className="logo-wordmark" src="/brand/r76/emavanta-lockup-dark.svg" alt="Emavanta" /></div>
      <p className="muted" style={{maxWidth:310,lineHeight:1.7,marginTop:14}}>Human-paced campaigns for thoughtful senders. Your accounts, your message, your rhythm—with the tools to prepare and review each send.</p>
      <Link className="r75-footer-contact" href="/contact">Let’s start a conversation ↗</Link></div>
    {cols.map(([title,links])=><div key={title}><h4>{title}</h4>{links.map(([h,l])=><Link key={h} href={h}>{l}</Link>)}</div>)}
  </div><p className="muted" style={{marginTop:32,fontSize:12}}>© {new Date().getFullYear()} Emavanta · Not an email provider. The customer is the sender and is responsible for their messages.</p></div></footer>;
}

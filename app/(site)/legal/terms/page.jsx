import {pageMetadata} from '../../../../lib/seo.mjs';
import Link from 'next/link';
export const metadata=pageMetadata({title:'Terms of Service',description:'Read the terms governing use of Emavanta email campaign and verification software.',path:'/legal/terms'});
export default function Terms(){return <>
 <section className="hero2 container"><div className="badge">Legal</div><h1 style={{fontSize:46}}>Terms of Service</h1>
  <p className="lead">The rules for using Emavanta. Final wording should be reviewed by counsel before production launch.</p></section>
 <section className="section container prose">
  <div className="legal-note">Summary version. We are not an email service provider and do not send email on your behalf as the sender. You connect your own account and remain responsible for what you send.</div>
  <h2>1. The service</h2>
  <p>Emavanta provides software for human-paced campaigns, separate automation workflows, personalization, contact organization, recorded activity and team controls. We provide tools, not mailboxes, IPs, delivery guarantees or a public email-sending API.</p>
  <h2>2. Your responsibilities</h2>
  <ul>
   <li>You own the accounts you connect and have permission to use them.</li>
   <li>You are the sender/controller of your messages and responsible for their content, targeting, consent and legal basis.</li>
   <li>You comply with the rules of your provider and with applicable laws, including anti-spam rules in the markets you send to.</li>
   <li>You do not use the service for unlawful, deceptive, harassing or infringing activity.</li>
  </ul>
  <h2>3. Accounts and access</h2>
  <p>Use an account you are authorized to access. Credentials must not be shared. Workspace actions depend on the configured role and permissions. Invitations have the expiry selected when issued; use the invitation message and current UI rather than assuming a seven-day validity.</p>
  <h2>4. Plans, billing and refunds</h2>
  <p>The catalogue shows USD monthly and yearly plan choices, available capacity packs and separate verification credits. Review the actual checkout total, interval, renewal and cancellation terms before purchasing. Provider costs are separate. Supported card payments are handled by Stripe; the application stores billing references, not card numbers. The deploying operator must publish its binding refund and billing terms.</p>
  <h2>5. Fair use and abuse</h2>
  <p>We may rate-limit, suspend or terminate workspaces that attack infrastructure, send unlawful mail, evade suppression, or pose a security risk. We will give notice where practical.</p>
  <h2>6. Your data</h2>
  <p>You retain ownership of your data. You can export or delete it as described in the <Link href="/legal/privacy">Privacy Policy</Link>. Suppression and audit records may be retained for safety and dispute resolution.</p>
  <h2>7. Liability</h2>
  <p>The service is provided as-is. To the maximum extent permitted by law, Emavanta is not liable for indirect losses, lost profits, or the content and consequences of messages you send. Nothing here limits liability that cannot lawfully be limited.</p>
  <h2>8. Changes</h2>
  <p>The <Link href="/changelog">release notes</Link> describe software changes. The deploying operator must define how material legal or billing changes are communicated; release notes are not proof that a notice was delivered.</p>
  <h2>9. Contact</h2>
  <p>Use the <Link href="/contact">contact page</Link> for questions. The deploying operator must provide its verified contracting entity, address and applicable legal notices before production use.</p>
 </section>
</>;}

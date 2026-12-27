import {pageMetadata} from '../../../../lib/seo.mjs';
import Link from 'next/link';
export const metadata=pageMetadata({title:'Privacy Policy',description:'Read how Emavanta describes its handling of account, contact and campaign data.',path:'/legal/privacy'});
export default function Privacy(){return <>
 <section className="hero2 container"><div className="badge">Legal</div><h1 style={{fontSize:46}}>Privacy Policy</h1>
  <p className="lead">Plain-language summary of how Emavanta handles data. Final wording should be reviewed by counsel before production launch.</p></section>
 <section className="section container prose">
  <div className="legal-note">This document is a product-level summary, not legal advice. Emavanta does not claim GDPR certification. The customer is the sender/controller of the messages they send.</div>
  <h2>Who is responsible</h2>
  <p>Emavanta provides software tools. The operator deploying this application must supply its verified legal identity and applicable contact details before production use. When you connect a sending account and send messages, you are the sender/controller. You are responsible for the content, recipient consent, legal basis and applicable rules in every jurisdiction you send to.</p>
  <h2>Data we process</h2>
  <ul>
   <li>Account details: name, work email, organization, hashed password, MFA settings.</li>
   <li>Workspace data: contacts you upload, templates, lists, campaigns, tasks, deals and notes.</li>
   <li>Message metadata: sender/recipient, subject, rendered content snapshots, provider message ID and delivery events.</li>
   <li>Saved connected-account credentials use application encryption. The authorized server decrypts them when connecting to your provider; secure key management is required.</li>
   <li>Billing: plan, usage counters and Stripe customer ID. We never store card numbers.</li>
  </ul>
  <h2>Why we process it</h2>
  <p>To provide the service, enforce plan limits, show analytics, prevent abuse, support you and meet accounting obligations. We do not sell personal data and we do not use your contacts to advertise to them.</p>
  <h2>Your controls</h2>
  <p>Use the export and deletion controls available for the relevant workspace records, disconnect accounts and revoke sessions in Security. Contact the operator about workspace deletion, retention and any records that cannot be removed through the interface. Exact retention depends on the deployment and its policies.</p>
  <h2>Sub-processors</h2>
  <p>Your selected sending provider processes email content; Stripe handles supported card payments. Verification checks send the requested address to the configured verification service. Uploaded images use public URLs. The deploying operator must publish the actual hosting, vendor, location and retention details for its environment.</p>
  <h2>Security</h2>
  <p>Passwords are hashed with Argon2id. The application supports optional authenticator-based 2FA, workspace-scoped access, role-based permissions and encrypted saved credentials. When configured and verified, database field encryption protects declared sensitive fields, not every record field or the whole database. Record IDs, statuses, counts, timestamps and public slugs may remain readable. No system is perfectly secure; report issues to <a href="mailto:security@emavanta.com">security@emavanta.com</a>.</p>
  <p>Protected private browser API routes use an additional request/response encryption envelope over HTTPS. The server decrypts the data to process it. Public pages, published content, images and supported provider callbacks have different access paths. This feature does not provide end-to-end email encryption or hide message content from your chosen email provider.</p>
  <p>Content shown on screen, drafts saved on a device and other local browser storage are not covered by database field encryption. Backups, hosting disks, logs, server permissions and encryption-key custody also require operational controls; we do not claim that every copy of every datum is encrypted.</p>
  <h2>Contact</h2>
  <p>Privacy requests: <a href="mailto:privacy@emavanta.com">privacy@emavanta.com</a> or the <Link href="/contact">contact page</Link>.</p>
 </section>
</>;}

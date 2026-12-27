import {pageMetadata} from '../../../../lib/seo.mjs';
export const metadata=pageMetadata({title:'Cookie Policy',description:'Read the Emavanta cookie policy and how the website uses cookies.',path:'/legal/cookies'});
export default function Cookies(){return <>
 <section className="hero2 container"><div className="badge">Legal</div><h1 style={{fontSize:46}}>Cookie Policy</h1>
  <p className="lead">What the site stores in your browser and why.</p></section>
 <section className="section container prose">
  <div className="legal-note">We keep cookie use minimal. The current dashboard stores a session token in browser local storage. It must not be described as an httpOnly-cookie-only session. The public UI does not require advertising cookies.</div>
  <h2>Essential</h2>
  <p>A session token saved in browser local storage authenticates dashboard requests. The browser’s scripts can access this storage; this is not an httpOnly cookie. Signing out revokes/removes the relevant session as supported by the application.</p>
  <h2>Preferences</h2>
  <p>Interface state such as sidebar width and expanded navigation groups may be stored locally in your browser. New-campaign autosave may also store draft content on the device. Local browser storage is not covered by database field encryption.</p>
  <h2>Analytics</h2>
  <p>We do not set advertising or cross-site tracking cookies on the public site. The operator must disclose any additional analytics or tracking added to its deployment.</p>
  <h2>Payments</h2>
  <p>Stripe handles checkout and may set its own cookies on its hosted pages. We never store card numbers on Emavanta servers. See Stripe's privacy notice for their practices.</p>
  <h2>Your choices</h2>
  <p>You can clear cookies and local storage in your browser at any time. Clearing the saved session token removes local sign-in; use Security to revoke sessions on other devices. Clearing local data can also remove device-saved drafts and interface preferences.</p>
  <h2>Contact</h2>
  <p>Questions: <a href="mailto:privacy@emavanta.com">privacy@emavanta.com</a>.</p>
 </section>
</>;}

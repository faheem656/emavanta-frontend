export default function MicrosoftConnectCard({available,email,onEmail,onConnect,onCheckSetup,busy}) {
 const checking=available===null,ready=available?.available===true,validEmail=/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email.trim());
 const buttonLabel=busy?'Opening Microsoft…':checking?'Checking setup…':!ready?'Microsoft setup required':'Connect with Microsoft';
 return <section className="ms-connect-card" aria-label="Connect with Microsoft">
  <div className="ms-connect-heading"><span className="ms-symbol" aria-hidden="true"><i/><i/><i/><i/></span><div><span className="ms-eyebrow">MICROSOFT 365 & OUTLOOK</span><h3>Your mailbox. A secure Microsoft connection.</h3></div></div>
  <p>Connect your primary Microsoft 365 or Outlook.com mailbox using Microsoft sign-in. No SMTP or IMAP password needed.</p>
  <div className="ms-permissions"><span>✓ Verify sender identity</span><span>✓ Send through Microsoft</span><span>✓ Track delivery reports</span></div>
  {!checking&&!ready&&<section className="ms-setup-panel" aria-label="Microsoft server setup">
   <strong>{available.code==='MICROSOFT_CHECK_FAILED'?'Setup check unavailable':'One-time server setup required'}</strong>
   <p role="status">{available.reason||'The Microsoft app registration is not configured on this backend. Entering a mailbox email alone cannot enable sign-in.'}</p>
   {available.issues?.length>0&&<><p>Backend settings to fix — values and secrets are never shown here:</p><ul>{available.issues.map(issue=><li key={issue.setting}><code>{issue.setting}</code><span>{issue.message}</span></li>)}</ul></>}
   <details><summary>How the Emavanta server administrator can enable it</summary>
    <ol><li>Open <a href="https://entra.microsoft.com/" target="_blank" rel="noopener noreferrer">Microsoft Entra admin center</a> → App registrations. Register an app supporting your intended Microsoft account types.</li>
     <li>Add a Web redirect URI on your public API host, ending <code>/api/v1/accounts/microsoft/callback</code>. Set the identical URL as <code>MICROSOFT_REDIRECT_URI</code> on the backend.</li>
     <li>Set <code>MICROSOFT_CLIENT_ID</code> to the Application (client) ID and <code>MICROSOFT_CLIENT_SECRET</code> to the secret value. Set <code>APP_URL</code> to the HTTPS frontend URL. Keep credentials server-side, not in frontend settings or chat.</li>
     <li>Configure delegated Graph permissions User.Read, Mail.Send and Mail.Read; sign-in also requests offline access. Keep your existing production encryption key. Restart the backend after updating its environment.</li>
     <li>Choose Check setup again below. When ready, enter your primary mailbox email and connect. Microsoft may separately require tenant administrator consent.</li></ol>
    <p>This setup is for the Emavanta application, not your mailbox password. No GoDaddy password is needed. Full operator guide: <code>docs/R59-MICROSOFT-CONNECTION.md</code> in the backend source.</p>
   </details>
   <button type="button" className="btn secondary sm ms-recheck" onClick={onCheckSetup} disabled={busy}>Check setup again</button>
  </section>}
  {checking&&<p className="ms-setup-note" role="status">Checking Microsoft server setup…</p>}
  <label htmlFor="microsoft-mailbox-email">Primary Microsoft mailbox email</label>
  <div className="ms-connect-actions"><input id="microsoft-mailbox-email" type="email" autoComplete="email" placeholder="you@yourcompany.com" value={email} onChange={event=>onEmail(event.target.value)} disabled={busy} aria-describedby="microsoft-connect-help"/>
   <button type="button" className="btn ms-connect-button" disabled={!ready||busy||!validEmail} onClick={onConnect} aria-describedby="microsoft-connect-help">{buttonLabel}</button></div>
  <p id="microsoft-connect-help" className="ms-admin-note">{checking?'Please wait for the setup check.':!ready?'Sign-in is unavailable until the server setup above is complete. Your entered email will be kept while you recheck.':!validEmail?'Enter a valid primary mailbox email to enable Connect with Microsoft.':'Server settings are present. Continue to Microsoft to verify your mailbox and permissions.'}</p>
  <details className="ms-consent-note"><summary>What access am I approving?</summary><p>Emavanta requests your basic profile to verify the sender, permission to send mail, read access to check delivery reports, and offline access to renew the connection. Microsoft grants mailbox read access—not access restricted only to bounce messages. Emavanta scans recent Inbox message metadata and downloads likely delivery reports for processing; it does not request mailbox write/delete permission.</p></details>
  <p className="ms-admin-note">Your Microsoft organization may require administrator approval. Shared mailboxes and aliases are not supported.</p>
 </section>;
}

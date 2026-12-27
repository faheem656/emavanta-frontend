'use client';
export default function SessionLoading({problem='',slow=false,onRetry}){
 const checking=!problem;
 return <div className={`session-screen ${checking?'':'session-screen-error'}`} role="status" aria-live="polite" aria-busy={checking}>
  <div className="session-orb session-orb-one" aria-hidden="true"/><div className="session-orb session-orb-two" aria-hidden="true"/>
  <main className="session-card">
   <div className="session-logo"><img className="r76-session-wordmark" src="/brand/r76/emavanta-lockup-light.svg" width="208" height="42" alt="Emavanta"/></div>
   <div className="session-illustration" aria-hidden="true">
    {checking&&<><svg className="session-ring" viewBox="0 0 144 144" fill="none"><circle cx="72" cy="72" r="65" stroke="#e5edff" strokeWidth="6"/><circle className="session-spinner-arc" cx="72" cy="72" r="65" stroke="#4263eb" strokeWidth="6" strokeLinecap="round" strokeDasharray="122 287"/><circle cx="72" cy="7" r="7" fill="#7952e8" stroke="white" strokeWidth="3"/></svg><div className="session-ring session-ring-alt"/></>}
    <div className="session-center">{checking?<img className="r76-session-mark" src="/brand/r76/emavanta-mark-gold.svg" alt="" width="46" height="40"/>:<svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M12 2.5l7 3v5.3c0 4.7-2.9 8.6-7 10.2-4.1-1.6-7-5.5-7-10.2V5.5l7-3z" stroke="currentColor" strokeWidth="1.6"/><path d="M12 8v5m0 3h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>}</div>
   </div>
   <span className="session-eyebrow">YOUR WORKSPACE, SECURELY</span>
   <h1>{checking?<>Getting everything ready<span className="session-dot">.</span></>:"Let's try that again."}</h1>
   <p>{checking?"We're making sure it's really you before opening your workspace.":problem}</p>
   {checking?<>
    <div className="session-progress" aria-hidden="true"><i/></div>
    <div className="session-bottom"><span className="session-working"><i/><i/><i/> Checking your session</span><span className="session-protection">Protected access</span></div>
    {slow&&<p className="session-slow">Taking a little longer than usual. We're still checking—please keep this page open.</p>}
   </>:<>
    <p className="session-retained">Your session has not been signed out. Your workspace stays private until the check succeeds.</p>
    <div className="session-actions"><button className="btn" type="button" onClick={onRetry}>Try again</button><a className="btn secondary" href="/signin">Back to sign in</a></div>
   </>}
  </main>
 </div>;
}

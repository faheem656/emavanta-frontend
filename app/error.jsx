'use client';
export default function Error({ reset }) {
 return <main className="hero2 container" style={{minHeight:'70vh'}}>
  <div className="badge">Emavanta</div>
  <h1 style={{fontSize:40}}>Let’s get you back.</h1>
  <p className="lead">This page couldn’t open. Please try again.</p>
  <div className="row"><button className="btn" onClick={reset}>Try again</button><button className="btn secondary" onClick={()=>window.location.reload()}>Reopen page</button></div>
 </main>;
}

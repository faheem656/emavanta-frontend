export default function SendUsageNote({usage,stale=false,compact=false}) {
 const range=usage?.window;
 const format=value=>new Date(value).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const valid=range&&Number.isFinite(Date.parse(range.start))&&Number.isFinite(Date.parse(range.end));
 return <div className={`send-usage-note ${compact?'compact':''}`} role="note">
  {valid&&<span className="send-cycle-range">{format(range.start)} – {format(new Date(Date.parse(range.end)-1).toISOString())} · UTC</span>}
  <span>Workspace content sends this cycle, including campaigns and automations. Tests and verification checks are excluded.</span>
  {stale&&<span className="send-usage-stale" role="status">Showing last known usage · reconnecting</span>}
 </div>;
}

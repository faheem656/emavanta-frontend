// Display labels only. The persisted queued/active states are worker contracts;
// changing them would stop scheduled sending and break pause/resume behavior.
export function campaignStatusLabel(status) {
 return status==='queued'||status==='running'?'Running':status==='launching'?'Preparing':String(status||'draft').replace(/^\w/,c=>c.toUpperCase());
}
export function automationStatusLabel(sequence={}) {
 if(sequence.status==='active')return sequence.executionEnabled===false?'Needs review':'Running';
 return String(sequence.status||'draft').replace(/^\w/,c=>c.toUpperCase());
}
export const isCampaignRunning=status=>['queued','running','launching'].includes(status);

export function mergeLiveRows(previous,updates) {
 const fresh=new Map((Array.isArray(updates)?updates:[]).map(row=>[row._id,row]));
 return previous.map(row=>{
  const update=fresh.get(row._id);
  if(!update||Date.parse(update.updatedAt||'')<Date.parse(row.updatedAt||''))return row;
  return {...row,...update,...(update.stats?{stats:{...row.stats,...update.stats}}:{})};
 });
}
export const campaignMatchesStatus=(status,filter)=>filter==='all'||(filter==='queued'?isCampaignRunning(status):status===filter);

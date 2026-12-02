export const ACTIVE_STATUSES=['queued','running','launching'];
export const detailLiveDelay=status=>ACTIVE_STATUSES.includes(status)?5000:status==='draft'?60000:15000;

// One timer after completion, optional browser wake listeners, no background
// network work while hidden/offline. Refresh on returning to this page, not the
// entire dashboard. Stop discards late results and removes every listener.
export function startLivePolling({task,onResult=()=>{},onError=()=>{},delay=()=>15000,
 isVisible=()=>true,isOnline=()=>true,events,visibilityEvents,
 schedule=setTimeout,cancel=clearTimeout,immediate=true,now=Date.now}){
 let stopped=false,timer,pending=null,failures=0,lastStart=-Infinity;
 const arm=()=>{if(!stopped)timer=schedule(refresh,Math.min(120000,delay()*2**Math.min(failures,4)));};
 function refresh(){
  if(stopped)return Promise.resolve();if(pending)return pending;
  cancel(timer);
  if(!isVisible()||!isOnline()){arm();return Promise.resolve();}
  lastStart=now();
  pending=Promise.resolve().then(()=>stopped?undefined:task()).then(value=>{if(!stopped){failures=0;onResult(value);}},e=>{if(!stopped){failures++;onError(e);}}).finally(()=>{pending=null;arm();});
  return pending;
 }
 const wake=()=>{if(!stopped&&isVisible()&&isOnline()&&now()-lastStart>=3000)void refresh();};
 events?.addEventListener('online',wake);events?.addEventListener('focus',wake);visibilityEvents?.addEventListener('visibilitychange',wake);
 if(immediate)void refresh();else arm();
 return {refresh,stop:()=>{stopped=true;cancel(timer);events?.removeEventListener('online',wake);events?.removeEventListener('focus',wake);visibilityEvents?.removeEventListener('visibilitychange',wake);}};
}

export function mergeLiveCampaign(previous,live){
 const {progress,updatedAt,...fields}=live;
 return {...previous,...fields,campaign:{...previous.campaign,...fields.campaign}};
}

export function localScheduleValue(iso){
 if(!iso)return '';const d=new Date(iso);if(!Number.isFinite(d.getTime()))return '';
 const pad=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
export function schedulePublicationTime(value,now=Date.now()){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))throw Error('Choose a publication date and time first.');
 const d=new Date(value);if(!Number.isFinite(d.getTime())||localScheduleValue(d.toISOString())!==value)throw Error('That local time is invalid or does not exist because the clock changes. Choose another time.');
 if(d.getTime()<now+60000||d.getTime()>now+366*86400000)throw Error('Choose a time at least one minute and no more than one year from now.');
 return d.toISOString();
}
export function publicationPayload(action,value,revision,now=Date.now()){
 if(action==='schedule')return {revision,publishAt:schedulePublicationTime(value,now)};
 return {revision}; // Publish now MUST NOT inherit a date from the schedule input.
}

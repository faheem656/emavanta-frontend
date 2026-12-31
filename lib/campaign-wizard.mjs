import {normalizeCopySettings} from './recipient-copies.mjs';
// Shared create/edit mapping. Never invent new sender/list selections when
// opening an existing campaign or reset policy fields the wizard does not edit.
export const CAMPAIGN_INITIAL={
 copyRecipients:{enabled:false,useContact:false,cc:[],bcc:[]},
 name:'',description:'',stream:'outreach',templateId:'',accountPool:[],sendMode:'human',gapSeconds:45,
 rotation:'round_robin',minDelaySec:45,maxDelaySec:90,dailyCap:50,listIds:[],segmentIds:[],audienceFilter:'all',
 schedule:'now',startAt:'',subject:'',preheader:'',timezone:'',startTime:'09:00',endTime:'17:00',daysOfWeek:[1,2,3,4,5],sequenceSteps:[]
};
const hour=value=>String(Math.max(0,Math.min(24,Number(value)||0))).padStart(2,'0')+':00';
export function campaignFormFromRecord(row,timezone='UTC'){
 const policy=row.sendPolicy||{},window=policy.schedule;
 return {...CAMPAIGN_INITIAL,copyRecipients:structuredClone(row.copyRecipients||CAMPAIGN_INITIAL.copyRecipients),name:row.name||'',description:row.description||'',stream:row.stream||'outreach',
  sendMode:row.sendMode||'human',gapSeconds:row.gapSeconds??policy.minDelaySec??45,dailyCap:policy.dailyCap??50,
  templateId:row.templateId||'',listIds:[...(row.listIds||[])],accountPool:[...(row.accountPool||[])],
  rotation:row.rotation||'round_robin',audienceFilter:row.audienceFilter==='valid_only'?'valid_only':'all',
  timezone:policy.timezone||timezone,startTime:window?.startTime??hour(policy.activeHours?.start??9),
  endTime:window?.endTime??hour(policy.activeHours?.end??17),
  daysOfWeek:[...(window?.daysOfWeek||(policy.weekend?[1,2,3,4,5,6,7]:[1,2,3,4,5]))],
  sequenceSteps:structuredClone(row.sequenceSteps||[])};
}
export function campaignPayloadFromForm(form,original=null){
 const blast=form.sendMode==='blast',gap=Number(form.gapSeconds),dailyCap=Number(form.dailyCap),old=original?.sendPolicy||{};
 return {copyRecipients:normalizeCopySettings(form.copyRecipients||CAMPAIGN_INITIAL.copyRecipients),name:form.name.trim(),description:form.description.trim(),stream:form.stream,sendMode:form.sendMode,
  ...(blast?{}:{gapSeconds:gap}),templateId:form.templateId,listIds:[...form.listIds],accountPool:[...form.accountPool],
  audienceFilter:form.audienceFilter==='valid_only'?'valid_only':'all',rotation:form.rotation,
  sendPolicy:{...old,minDelaySec:blast?10:Math.min(600,gap),maxDelaySec:blast?15:Math.max(10,Math.min(900,gap)),
   jitterPct:0,dailyCap,weeklyCap:old.weeklyCap??dailyCap*5,pauseOnReply:old.pauseOnReply??!blast,
   timezone:form.timezone||'UTC',schedule:blast?{startTime:'00:00',endTime:'24:00',daysOfWeek:[1,2,3,4,5,6,7]}:
    {startTime:form.startTime,endTime:form.endTime,daysOfWeek:[...form.daysOfWeek]},
   activeHours:blast?{start:0,end:24}:{start:Number(form.startTime.split(':')[0]),end:Math.min(24,Number(form.endTime.split(':')[0])+(form.endTime.endsWith(':00')?0:1))},
   weekend:blast||form.daysOfWeek.includes(6)||form.daysOfWeek.includes(7)},
  sequenceSteps:structuredClone(original?.sequenceSteps||[])};
}

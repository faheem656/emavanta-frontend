/** Address-only inputs. No display names, groups, interpolation or header fragments. */
export const MAX_COPY_RECIPIENTS=20;
export function copyAddresses(value,label='Copy recipients',limit=10){
 if(value===undefined||value===null||value==='')return [];
 if(!Array.isArray(value)&&typeof value!=='string')throw Error(`${label}: enter email addresses separated by commas.`);
 const parts=Array.isArray(value)?value:String(value).split(/[,;\n]/);
 if(parts.length>40)throw Error(`${label}: use at most 10 addresses.`);
 const out=[];
 for(const part of parts){if(typeof part!=='string')throw Error(`${label}: use email addresses only.`);const email=part.trim().toLowerCase();if(!email)continue;
  if(email.length>254||/[\x00-\x20\x7f<>:"\\]/.test(email)||! /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(email)||email.startsWith('.')||email.includes('..'))throw Error(`${label}: check the email addresses; names and email headers are not supported.`);
  if(!out.includes(email))out.push(email);
 }
 if(out.length>limit)throw Error(`${label}: use at most ${limit} addresses.`);return out;
}
export function normalizeCopySettings(value={}){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Check your CC/BCC settings.');
 if(value.enabled!==undefined&&typeof value.enabled!=='boolean'||value.useContact!==undefined&&typeof value.useContact!=='boolean')throw Error('Check your CC/BCC switches.');
 return {enabled:value.enabled===true,useContact:value.useContact===true,cc:copyAddresses(value.cc,'CC'),bcc:copyAddresses(value.bcc,'BCC')};
}
export function resolveCopyRecipients(primary,settings={},contactSettings={}){
 const s=normalizeCopySettings(settings);if(!s.enabled)return {cc:[],bcc:[],recipientCount:1};
 const c=s.useContact?normalizeCopySettings(contactSettings):{cc:[],bcc:[]};
 // Privacy wins: an address also present in BCC must never become visible CC.
 const to=String(primary||'').trim().toLowerCase(),bcc=[...new Set([...s.bcc,...c.bcc])].filter(x=>x!==to),cc=[...new Set([...s.cc,...c.cc])].filter(x=>x!==to&&!bcc.includes(x));
 if(cc.length+bcc.length>MAX_COPY_RECIPIENTS)throw Error('This contact resolves to more than 20 copy recipients. Reduce CC/BCC before sending.');
 return {cc,bcc,recipientCount:1+cc.length+bcc.length};
}

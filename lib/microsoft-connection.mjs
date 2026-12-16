export const MICROSOFT_RESULTS={
 connected:{tone:'ok',title:'Microsoft mailbox connected',message:'Mailbox identity and delivery-report read access were verified. You can now send a test from Connected accounts.'},
 denied:{tone:'warn',title:'Microsoft sign-in was not completed',message:'You cancelled sign-in or Microsoft did not allow access. No mailbox was added. Try again, or ask your Microsoft administrator to approve Emavanta.'},
 admin_required:{tone:'warn',title:'Microsoft administrator approval needed',message:'Your organization requires administrator consent for mailbox sending and delivery-report reading. Ask the email administrator to approve Emavanta, then connect again. Do not disable MFA or security defaults.'},
 identity_mismatch:{tone:'warn',title:'A different mailbox was selected',message:'Sign in to the same primary mailbox you entered. Aliases and shared/delegated mailboxes are not supported by this connection. Your existing mailbox was not replaced.'},
 session_changed:{tone:'warn',title:'Your workspace session changed',message:'Sign in again and restart Microsoft connection. Expired sessions or revoked workspace permissions cannot connect mailboxes.'},
 already_connected:{tone:'warn',title:'Mailbox already exists',message:'Use Connect with Microsoft on the existing mailbox row to reconnect or switch that mailbox. This keeps campaign and automation history linked to the same account.'},
 mailbox_unavailable:{tone:'warn',title:'Microsoft mailbox access could not be verified',message:'Use a primary mailbox with Mail.Send, Mail.Read and offline access consent. Your Microsoft administrator may need to enable or approve mailbox access.'},
 mailbox_limit:{tone:'warn',title:'Mailbox allowance reached',message:'Your workspace has reached its plan mailbox allowance. Reconnect an existing mailbox or review Billing before adding another.'},
 expired:{tone:'warn',title:'Microsoft connection link expired',message:'Return to this page and start again. Sign-in links are short-lived, single-use and bound to this browser.'},
 not_configured:{tone:'warn',title:'Microsoft connection needs setup',message:'Ask your Emavanta administrator to configure the Microsoft app registration and callback URL.'},
 failed:{tone:'warn',title:'Microsoft connection could not be completed',message:'No connection was confirmed. Check Connected accounts before trying again. If Microsoft shows an organization-policy message, ask your email administrator for approval.'}
};
export function microsoftResult(key){return MICROSOFT_RESULTS[key]||MICROSOFT_RESULTS.failed;}
export function validMicrosoftLaunch(url){try{const u=new URL(url);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password&&u.pathname==='/api/v1/accounts/microsoft/authorize'&&(u.protocol==='https:'||['localhost','127.0.0.1'].includes(u.hostname));}catch{return false;}}

// The Google callback also accepts fixed result enums only; provider text is never echoed.
export function googleResult(key){const result=microsoftResult(key);return {...result,title:result.title.replaceAll("Microsoft","Google"),message:result.message.replaceAll("Microsoft","Google").replaceAll("Mail.Send, Mail.Read","Gmail sending and reading")};}

export function validGoogleLaunch(url){try{const u=new URL(url);return !u.username&&!u.password&&u.pathname==='/api/v1/accounts/google/authorize'&&(u.protocol==='https:'||(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)));}catch{return false;}}

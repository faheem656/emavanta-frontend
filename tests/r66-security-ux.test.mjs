import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolveApiOrigin} from '../lib/api-origin.mjs';
import {resolveSiteOrigin} from '../lib/site-origin.mjs';
import {assertBrowserTransport} from '../lib/transport.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('production public frontend must use HTTPS; remote backend must also use TLS',()=>{
 assert.equal(resolveSiteOrigin({NODE_ENV:'production',NEXT_PUBLIC_SITE_URL:'https://app.example.test'}),'https://app.example.test');
 assert.throws(()=>resolveSiteOrigin({NODE_ENV:'production',NEXT_PUBLIC_SITE_URL:'http://app.example.test'}),/HTTPS/);
 assert.throws(()=>resolveApiOrigin({NODE_ENV:'production',API_ORIGIN:'http://api.example.test'}),/HTTPS/);
 assert.equal(resolveApiOrigin({NODE_ENV:'production',API_ORIGIN:'https://api.example.test'}),'https://api.example.test');
 assert.equal(resolveApiOrigin({NODE_ENV:'production',API_ORIGIN:'http://localhost:4000'}),'http://127.0.0.1:4000');
 assert.throws(()=>resolveApiOrigin({NODE_ENV:'production',API_ORIGIN:'http://127.0.0.1.attacker.test'}),/HTTPS/);
});
test('browser transport rejects public HTTP before an API request, but supports local development',()=>{
 for(const hostname of ['example.test','192.168.1.2','localhost.attacker.test'])assert.throws(()=>assertBrowserTransport({hostname,protocol:'http:'}),{code:'HTTPS_REQUIRED'});
 for(const hostname of ['localhost','127.0.0.1','[::1]'])assert.doesNotThrow(()=>assertBrowserTransport({hostname,protocol:'http:'}));
 assert.doesNotThrow(()=>assertBrowserTransport({hostname:'app.example.test',protocol:'https:'}));
 assert.ok(read('lib/api.js').includes('assertBrowserTransport();'));
});
test('unsafe login never reaches fetch or reads the session token',async()=>{
 const oldWindow=globalThis.window,oldFetch=globalThis.fetch;let calls=0;
 globalThis.window={location:{protocol:'http:',hostname:'public.example.test'},localStorage:{getItem(){throw Error('should not read token');}}};globalThis.fetch=async()=>{calls++;throw Error('should not send');};
 try{const {post}=await import('../lib/api.js');await assert.rejects(post('/auth/login',{email:'a@example.test',password:'test-only'}),{code:'HTTPS_REQUIRED'});assert.equal(calls,0);}finally{globalThis.fetch=oldFetch;if(oldWindow===undefined)delete globalThis.window;else globalThis.window=oldWindow;}
});
test('security headers protect auth/workspace and do not prohibit hosted form framing',()=>{
 const c=read('next.config.js');for(const name of ['Strict-Transport-Security','X-Content-Type-Options','Referrer-Policy','Permissions-Policy','X-Frame-Options'])assert.ok(c.includes(name));
 assert.ok(c.includes("'/dashboard/:path*'"));assert.ok(!c.includes("source: '/f/:path*'"));
});
test('whole-site navigation gets skip links, visible focus, reduced motion and mobile field sizing',()=>{
 for(const p of ['components/DashboardShell.jsx','components/MarketingLayout.jsx','components/AuthShell.jsx'])assert.ok(read(p).includes('className="skip-link"'),p);
 const css=read('styles/workspace-polish.css');for(const feature of [':focus-visible','prefers-reduced-motion','forced-colors','font-size:16px','min-height:44px'])assert.ok(css.includes(feature));
 assert.ok(read('app/layout.jsx').includes('styles/workspace-polish.css'));
});
test('pacing UI offers 10s and explains campaign-wide UTC limits without random jitter',()=>{
 const wizard=read('components/CampaignWizard.jsx');assert.ok(wizard.includes("label: '10 seconds', value: 10"));assert.ok(wizard.includes('without random jitter'));assert.ok(wizard.includes('00:00 UTC'));
 for(const p of ['app/dashboard/campaigns/page.jsx','components/CampaignEditor.jsx'])assert.doesNotMatch(read(p),/Daily cap per mailbox|Daily cap \/ account/);
 assert.doesNotMatch(read('app/dashboard/campaigns/[id]/page.jsx'),/Natural variation is added/);
 assert.ok(read('app/dashboard/campaigns/page.jsx').includes('campaign-wide'));
});
test('planning estimates respect the selected window and cap, including a one-hour window',async()=>{
 const {campaignCapacity}=await import('../lib/campaign-capacity.mjs');
 assert.deepEqual(campaignCapacity({gapSeconds:10,dailyCap:10000,startTime:'09:00',endTime:'18:00'}),{perHour:360,perDay:3240});
 assert.equal(campaignCapacity({gapSeconds:10,dailyCap:50}).perDay,50);
 assert.equal(campaignCapacity({gapSeconds:10,dailyCap:1000,startTime:'09:30',endTime:'10:30'}).perDay,360);
 assert.equal(campaignCapacity({gapSeconds:10,dailyCap:1000,startTime:'18:00',endTime:'09:00'}).perDay,0);
 const wizard=read('components/CampaignWizard.jsx');assert.ok(wizard.includes('id="blast-daily-cap"'));assert.doesNotMatch(wizard,/dailyCap: blast \? 5000/);
});

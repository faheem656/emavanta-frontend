import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {campaignStatusLabel,automationStatusLabel,isCampaignRunning} from '../lib/sending-status.mjs';
import {mergeLiveCampaign} from '../lib/live-polling.mjs';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('R58 user-facing Running labels preserve worker queue/active contracts',()=>{
 assert.equal(campaignStatusLabel('queued'),'Running');assert.equal(campaignStatusLabel('running'),'Running');assert.equal(campaignStatusLabel('paused'),'Paused');assert.equal(campaignStatusLabel('completed'),'Completed');assert.equal(isCampaignRunning('queued'),true);
 assert.equal(automationStatusLabel({status:'active',executionEnabled:true}),'Running');assert.equal(automationStatusLabel({status:'active',executionEnabled:false}),'Needs review');assert.equal(automationStatusLabel({status:'draft'}),'Draft');
});
test('R58 new live payload replaces Activity and Account performance together',()=>{
 const previous={campaign:{_id:'a',name:'Name'},timeline:{day:{sent:1}},byAccount:{mailbox:{sent:1}},problems:[{reason:'retained'}]};
 const next=mergeLiveCampaign(previous,{campaign:{_id:'a',status:'queued'},timeline:{day:{sent:3}},byAccount:{mailbox:{sent:3}},summary:{sent:3}});
 assert.equal(next.timeline.day.sent,3);assert.equal(next.byAccount.mailbox.sent,3);assert.equal(next.campaign.name,'Name');assert.deepEqual(next.problems,previous.problems);
});
test('R65 campaigns and the consolidated subscriptions page use one lightweight cycle-usage hook',()=>{
 for(const route of ['campaigns','subscriptions']){const text=read(`app/dashboard/${route}/page.jsx`);assert.match(text,/useSendUsage/);assert.match(text,/SendUsageNote/);assert.match(text,/Sends this cycle/);}
 assert.match(read('app/dashboard/billing/page.jsx'),/redirect\('\/dashboard\/subscriptions'/);
 const source=read('lib/use-send-usage.js');assert.match(source,/\/billing\/send-usage/);assert.match(source,/startLivePolling/);assert.match(source,/visibilityState/);assert.match(source,/navigator.onLine/);assert.match(source,/controller.stop/);assert.doesNotMatch(source,/billing\/invoices|billing\/subscription|\/contacts/);
 assert.match(read('app/dashboard/campaigns/page.jsx'),/Campaign sends · all time/);
});
test('R58 live list refreshes do not reload templates, contacts or mailboxes',()=>{
 assert.match(read('app/dashboard/campaigns/page.jsx'),/getStrict\('\/campaigns\/live'/);
 assert.match(read('app/dashboard/automation/page.jsx'),/getStrict\('\/sequences\/live'/);
 assert.match(read('components/SendUsageNote.jsx'),/including campaigns and automations/);
});
test('R58 compact live rows preserve settings, ignore older mutation responses and filter Running consistently',async()=>{
 const {mergeLiveRows,campaignMatchesStatus}=await import('../lib/sending-status.mjs');
 const previous=[{_id:'a',name:'Keep',updatedAt:'2026-11-26T12:00:00Z',stats:{sent:2,queued:5},sendPolicy:{dailyCap:25}}];
 const old=mergeLiveRows(previous,[{_id:'a',status:'queued',updatedAt:'2026-11-26T11:59:00Z'}]);assert.equal(old[0].status,undefined);
 const fresh=mergeLiveRows(previous,[{_id:'a',status:'completed',stats:{sent:7},updatedAt:'2026-11-26T12:01:00Z'}]);assert.equal(fresh[0].name,'Keep');assert.equal(fresh[0].stats.sent,7);assert.equal(fresh[0].sendPolicy.dailyCap,25);
 for(const status of ['queued','running','launching'])assert.equal(campaignMatchesStatus(status,'queued'),true);assert.equal(campaignMatchesStatus('paused','queued'),false);
});

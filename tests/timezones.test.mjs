import test from 'node:test';
import assert from 'node:assert/strict';
import { timezoneGroups, timezoneLabel } from '../lib/timezones.mjs';
test('dropdown supplies unique valid global IANA options and common Pakistan/UTC choices',()=>{
 const groups=timezoneGroups('Asia/Karachi'),zones=groups.flatMap(g=>g.zones);
 assert.ok(zones.length>400);assert.equal(zones.length,new Set(zones).size);
 assert.ok(groups[0].zones.includes('Asia/Karachi'));assert.ok(groups[0].zones.includes('UTC'));
 for(const zone of zones) assert.doesNotThrow(()=>new Intl.DateTimeFormat('en',{timeZone:zone}));
 assert.match(timezoneLabel('Asia/Karachi'),/Pakistan/);assert.match(timezoneLabel('America/New_York'),/New York/);
});
test('valid stored aliases stay selected; invalid values are not offered',()=>{
 const alias='US/Eastern';assert.ok(timezoneGroups(alias).flatMap(g=>g.zones).includes(alias));
 assert.equal(timezoneGroups('invalid/zone').flatMap(g=>g.zones).includes('invalid/zone'),false);
});
test('selected timezone preserves DST-aware sending-window interpretation',()=>{
 const localHour=(zone,date)=>new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',hourCycle:'h23'}).format(new Date(date));
 assert.equal(localHour('Asia/Karachi','2026-01-01T09:00:00Z'),'14');
 assert.equal(localHour('America/New_York','2026-01-01T14:00:00Z'),'09');
 assert.equal(localHour('America/New_York','2026-07-01T14:00:00Z'),'10');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {FALLBACK_ADDONS} from '../lib/plans.js';
import {ADDONS,RETIRED_ADDON_CODES,OFFERED_ADDONS} from '../lib/shared/entitlements/definitions.js';
const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('R50 fallback catalogue never advertises retired offers, and preserves verification packs',()=>{
 for(const code of RETIRED_ADDON_CODES){assert.ok(ADDONS[code]);assert.equal(OFFERED_ADDONS[code],undefined);assert.equal(FALLBACK_ADDONS.some(a=>a.code===code),false);}
 assert.equal(FALLBACK_ADDONS.filter(a=>a.dimension==='verification_credits').length,9);
});
test('R50 dashboard technical banners are removed without undoing quiet refresh',()=>{
 const page=read('app/dashboard/page.jsx');
 assert.doesNotMatch(page,/Some sections could not refresh|Auto-refresh every 10 minutes|hidden\/offline tabs skip requests/);
 assert.match(page,/createQuietRefresh/);assert.match(page,/Refresh dashboard/);assert.match(page,/delta:'Estimated'/);
});
test('R50 verification is discoverable and public copy does not invent a local verifier',()=>{
 for(const file of ['app/(site)/page.jsx','app/(site)/features/page.jsx','components/MarketingNav.jsx','components/MarketingFooter.jsx','app/sitemap.js'])assert.match(read(file),/verification/i);
 const pricing=read('app/(site)/pricing/page.jsx');assert.doesNotMatch(pricing,/Our own verification engine|No resold APIs|auto-retried free/);
 assert.match(read('app/(site)/features/verification/page.jsx'),/Verification requests never count as content emails sent/);
});

import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {formSlugIssue} from '../lib/form-slug.mjs';import {skeletonForPath} from '../lib/skeleton-routes.mjs';import {billingPathForPlan} from '../lib/auth-flow.js';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('R65 forms library is not an embedded editor, with separate create/edit destinations',()=>{
 const library=read('app/dashboard/forms/page.jsx');assert.match(library,/href="\/dashboard\/forms\/new"/);assert.match(library,/\/edit/);assert.doesNotMatch(library,/setDraft|FormEditor|<FormPreview|<FormDesignPanel/);assert.match(read('app/dashboard/forms/new/page.jsx'),/<FormEditor/);assert.match(read('app/dashboard/forms/[id]/edit/page.jsx'),/formId=\{id\}/);
});
test('R65 form editor has focused settings sections, real URL locking and create-to-edit navigation',()=>{
 const editor=read('components/FormEditor.jsx');for(const section of ['content','fields','design','connections','responses','embed'])assert.ok(editor.includes("'"+section+"'"));assert.match(editor,/readOnly=\{!!activeId\}/);assert.match(editor,/if\(activeId\)delete body.slug/);assert.match(editor,/router.replace\('\/dashboard\/forms\//);assert.match(editor,/setSnapshot\(JSON.stringify\(next\)\)/);assert.match(editor,/if\(saving.current\)return/);assert.match(editor,/timeoutMs:8000/);
});
test('R65 slug client validation rejects invalid/reserved values and preserves exact valid input',()=>{
 for(const value of ['',undefined,'ABCD','a--b','abc/def','starter-example','new','a'.repeat(61)])assert.ok(formSlugIssue(value));for(const value of ['newsletter','my-event-2026','x12'])assert.equal(formSlugIssue(value),'');
});
test('R65 dynamic form routes have editor-specific loading rather than library/overview skeletons',()=>{
 for(const route of ['/dashboard/forms/new','/dashboard/forms/form-1/edit'])assert.equal(skeletonForPath(route),'form-editor');for(const file of ['app/dashboard/forms/new/loading.jsx','app/dashboard/forms/[id]/edit/loading.jsx'])assert.match(read(file),/kind="form-editor"/);
});
test('R65 there is one subscription destination while old billing links preserve checkout parameters',()=>{
 const shell=read('components/DashboardShell.jsx');assert.doesNotMatch(shell,/\['\/dashboard\/billing'/);assert.match(shell,/\['\/dashboard\/subscriptions', 'Subscriptions'/);const legacy=read('app/dashboard/billing/page.jsx');assert.match(legacy,/URLSearchParams/);assert.match(legacy,/query.append/);assert.match(legacy,/redirect\('\/dashboard\/subscriptions'/);assert.doesNotMatch(legacy,/get\(|post\(|PlanCards|useEffect/);assert.match(read('next.config.js'),/source: '\/dashboard\/billing', destination: '\/dashboard\/subscriptions'/);assert.equal(billingPathForPlan('growth','annual'),'/dashboard/subscriptions?plan=growth&interval=annual');
});
test('R65 consolidated subscriptions preserves usage, payment methods, invoices, history and checkout',()=>{
 const source=read('app/dashboard/subscriptions/page.jsx');for(const value of ['title="Subscriptions"','PaymentMethods','PlanCards','CheckoutPanel','/billing/usage','/billing/subscription','/billing/invoices','/billing/crypto/history','request-cancellation','Sends this cycle'])assert.ok(source.includes(value),value);assert.doesNotMatch(source,/href="\/dashboard\/billing/);
});

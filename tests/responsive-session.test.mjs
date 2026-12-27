import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('R57 session checking is branded, accessible and does not fetch or delay',()=>{
 const source=read('components/SessionLoading.jsx');
 for(const text of ['YOUR WORKSPACE, SECURELY','Getting everything ready',"We're making sure it's really you before opening your workspace.",'aria-busy={checking}','role="status"','session-card'])assert.ok(source.includes(text),text);
 assert.doesNotMatch(source,/PageSkeleton|usePathname|Checking your session before|setTimeout|fetch\(/);
 const gate=read('components/SessionGate.jsx');assert.match(gate,/getStrict\('\/auth\/me',\{retry:false,probe:false,timeoutMs:8000\}\)/);assert.match(gate,/if\(state==='ready'\)return children/);assert.match(gate,/return <SessionLoading/);
});
test('R57 shared responsive rules cover body portals and intrinsic editor sizing',()=>{
 const css=read('styles/responsive.css');assert.match(read('app/layout.jsx'),/styles\/responsive.css/);
 for(const selector of ['.modal .grid','.slide-panel .grid','.node-body','.campaign-editor-grid > *','.automation-list-copy','.wizard-add','.shell .sidebar'])assert.ok(css.includes(selector),selector);
 assert.match(css,/100dvh/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/overflow-x:visible/);
 assert.doesNotMatch(css,/body\s*\{[^}]*overflow[^}]*hidden/);
});
test('R57 mobile menu exposes state and restores body scrolling',()=>{
 const source=read('components/DashboardShell.jsx');assert.match(source,/aria-expanded=\{mobileOpen\}/);assert.match(source,/aria-controls="workspace-navigation"/);assert.match(source,/id="workspace-navigation"/);assert.match(source,/document.body.style.overflow = 'hidden'/);assert.match(source,/document.body.style.overflow = previousOverflow/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {brandGeometry} from '../lib/brand-r76.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const light='/brand/r76/emavanta-lockup-light.svg',dark='/brand/r76/emavanta-lockup-dark.svg';
test('R76 selected identity has genuine transparent, path-only SVG exports in theme colors',()=>{
 for(const variant of ['light','dark']){
  const s=read(`public/brand/r76/emavanta-lockup-${variant}.svg`);
  assert.match(s,/<path/);assert.match(s,/fill="#B79B60"/);assert.match(s,new RegExp(variant==='dark'?'#FAF9F5':'#13282B'));
  assert.doesNotMatch(s,/<image|<rect|<text|https?:\/\/(?!www.w3.org)|data:image|filter=/);
  assert.match(s,/fill-rule="evenodd"/);
 }
 assert.equal(brandGeometry.width,2528);assert.equal(brandGeometry.height,513);
 assert.match(read('public/brand/r76/emavanta-lockup-dark.svg'),new RegExp(brandGeometry.goldPath.slice(0,20)));
});
test('R76 public, auth, sidebar, wizard, loader and not-found use selected variants',()=>{
 for(const p of ['components/MarketingNav.jsx','components/SessionLoading.jsx','components/CampaignWizard.jsx','components/WorkflowBuilder.jsx','app/not-found.jsx','app/(site)/not-found.jsx'])assert.ok(read(p).includes(light),p);
 for(const p of ['components/MarketingFooter.jsx','components/AuthShell.jsx','components/DashboardShell.jsx','app/(auth)/invite/page.jsx'])assert.ok(read(p).includes(dark),p);
 assert.match(read('components/DashboardShell.jsx'),/emavanta-mark-gold.svg/);
 assert.match(read('styles/r76-brand.css'),/session-logo img.r76-session-wordmark/);
 for(const p of ['app/layout.jsx','app/(auth)/layout.jsx','components/MarketingLayout.jsx'])assert.match(read(p),/styles\/r76-brand.css/);
});
test('R76 discovery and favicon include new identity, without adding external fonts or behavior',()=>{
 assert.match(read('app/opengraph-image.jsx'),/brand-r76.mjs/);assert.match(read('app/opengraph-image.jsx'),/brand.wordmarkPath/);
 assert.match(read('lib/seo.mjs'),/brand\/r76\/emavanta-lockup-light.png/);
 assert.match(read('app/layout.jsx'),/favicon.ico/);
 for(const p of ['app/icon.png','app/apple-icon.png','public/favicon.ico'])assert.ok(fs.statSync(new URL('../'+p,import.meta.url)).size>100,p);
 const css=read('styles/r76-brand.css');assert.doesNotMatch(css,/@import|url\(|invert\(|brightness\(/);
 const loader=read('components/SessionLoading.jsx');assert.match(loader,/YOUR WORKSPACE, SECURELY/);assert.doesNotMatch(loader,/setTimeout|fetch\(/);
});

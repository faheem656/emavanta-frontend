import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import Module,{createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {transform} from 'next/dist/build/swc/index.js';
import * as routing from '../lib/skeleton-routes.mjs';
import {guides,GUIDE_REVIEWED} from '../lib/guides.mjs';
import {sourcesForGuide} from '../lib/guide-sources.mjs';
import {guideEntity,guideCollection} from '../lib/seo.mjs';
const require=createRequire(import.meta.url),root=fileURLToPath(new URL('../',import.meta.url));
async function compile(name,mocks={}){
 const filename=path.join(root,'components',name+'.jsx');
 const {code}=await transform(fs.readFileSync(filename,'utf8'),{filename,jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
 const mod=new Module(filename);mod.paths=Module._nodeModulePaths(path.dirname(filename));mod.require=id=>mocks[id]||require(id);mod._compile(code,filename);return mod.exports;
}
const pageModule=await compile('PageSkeleton',{'../lib/skeleton-routes.mjs':routing});
const PageSkeleton=pageModule.default;
const sections=await compile('SectionSkeletons',{'./PageSkeleton':pageModule});
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
test('R54 every real page has a local, semantic route boundary',()=>{
 const pages=walk(path.join(root,'app')).filter(f=>f.endsWith('/page.jsx'));
 assert.ok(pages.length>=59);
 for(const file of pages){const boundary=file.replace(/page.jsx$/,'loading.jsx');assert.ok(fs.existsSync(boundary),file);const text=fs.readFileSync(boundary,'utf8');assert.match(text,/<PageSkeleton kind="[a-z-]+"/);assert.doesNotMatch(text,/variant="overview"|setTimeout|fetch\(/);}
});
test('R54 specific and dynamic routes do not inherit a generic overview layout',()=>{
 const pairs={'/dashboard/templates/new':'template-chooser','/dashboard/templates/abc':'template-editor','/dashboard/campaigns/abc/edit':'campaign-edit','/dashboard/campaigns/abc':'campaign-detail','/dashboard/campaigns/new':'campaign-wizard','/dashboard/automation/abc':'workflow-editor','/dashboard/billing?tab=plans':'subscriptions','/features/verification':'feature','/legal/privacy':'legal','/f/signup-form':'hosted-form'};
 for(const [route,kind]of Object.entries(pairs))assert.equal(routing.skeletonForPath(route),kind,route);
});
test('R54 all semantic skeletons render accessible placeholders with bounded primitives',()=>{
 for(const kind of new Set(Object.values(routing.SKELETON_ROUTES))){
  const html=renderToStaticMarkup(React.createElement(PageSkeleton,{kind}));
  assert.match(html,/role="status"/);assert.match(html,/aria-busy="true"/);assert.ok(html.includes(`data-skeleton="${kind}"`));assert.ok(html.includes('Loading '+routing.SKELETON_LABELS[kind]));assert.match(html,/aria-hidden="true"/);assert.doesNotMatch(html,/<input|<button|<iframe|<img|<script/);
 }
});
test('R54 key page designs differ structurally, not only by label',()=>{
 const render=kind=>renderToStaticMarkup(React.createElement(PageSkeleton,{kind}));
 assert.match(render('template-editor'),/ps-editor/);assert.match(render('workflow-editor'),/ps-workflow-canvas/);assert.match(render('campaign-wizard'),/ps-wizard/);assert.match(render('billing'),/ps-plan/);assert.match(render('campaign-list'),/ps-table/);assert.match(render('crm'),/ps-kanban/);assert.match(render('analytics'),/ps-chart-plot/);assert.match(render('contacts'),/ps-contacts/);
 assert.doesNotMatch(render('imports'),/ps-table|ps-kpis/);assert.doesNotMatch(render('template-chooser'),/ps-chart/);
});
test('R54 resource sections have contextual preview, workflow and form shapes',()=>{
 for(const name of ['TemplateCardsSkeleton','AutomationRowsSkeleton','FormRowsSkeleton','FormStarterSkeleton','CampaignTableSkeleton']){
  const html=renderToStaticMarkup(React.createElement(sections[name]));assert.match(html,/role="status"/);assert.match(html,/aria-busy="true"/);
 }
 const source=fs.readFileSync(path.join(root,'components/SessionLoading.jsx'),'utf8');assert.match(source,/session-card/);assert.match(source,/YOUR WORKSPACE, SECURELY/);assert.match(source,/Getting everything ready/);assert.match(source,/making sure it's really you before opening your workspace/);assert.doesNotMatch(source,/Checking your session before|PageSkeleton|usePathname/);assert.doesNotMatch(source,/fetch\(|get\(|{children}/);
});
test('R54 skeleton CSS supports responsive grids and reduced-motion',()=>{
 const css=fs.readFileSync(path.join(root,'styles/overhaul.css'),'utf8');assert.match(css,/@media\(max-width:760px\)/);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/\.ps-root \.skeleton-block\{animation:none/);assert.match(css,/\.ps-root \.ps-bone\{max-width:100%/);
});
test('R54 guide entities cite visible sources and collection discovers every guide',()=>{
 const collection=guideCollection(guides);assert.equal(collection['@type'],'CollectionPage');assert.equal(collection.mainEntity.numberOfItems,guides.length);
 assert.ok(guides.length>=4);
 for(const g of guides){const sources=sourcesForGuide(g.slug);assert.ok(sources.length);const entity=guideEntity(g,GUIDE_REVIEWED,sources);assert.deepEqual(entity.citation,sources.map(s=>s.url));assert.equal(entity.abstract,g.answer);assert.equal(entity.dateModified,GUIDE_REVIEWED);assert.equal(entity.aggregateRating,undefined);assert.equal(entity.isPartOf['@id'],collection['@id']);}
 const sender=guides.find(g=>g.slug==='smtp-authentication-and-unsubscribe-checklist');assert.ok(sender);assert.ok(sender.sections.length>=5);assert.match(sender.answer,/do not.*guarantee/);
});

import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import Module,{createRequire} from 'node:module';import{fileURLToPath}from'node:url';import React from'react';import{renderToStaticMarkup}from'react-dom/server';import{transform}from'next/dist/build/swc/index.js';
import{activeNavGroup,restoreNavGroup,toggleNavGroup}from'../lib/nav-accordion.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>fs.readFileSync(path.join(root,p),'utf8'),require=createRequire(import.meta.url),keys=['campaigns','audience','deliverability','insights','workspace'];
const groups=[{key:'home',label:null,items:[['/dashboard']]},{key:'campaigns',label:'Campaigns',items:[['/dashboard/campaigns'],['/dashboard/templates']]},{key:'audience',label:'Audience',items:[['/dashboard/contacts']]}];
test('R77 route group follows the active page without treating Overview as a prefix',()=>{
 assert.equal(activeNavGroup('/dashboard',groups),null);assert.equal(activeNavGroup('/dashboard/campaigns/id/edit',groups),'campaigns');assert.equal(activeNavGroup('/dashboard/templates/new',groups),'campaigns');assert.equal(activeNavGroup('/dashboard/contacts',groups),'audience');assert.equal(activeNavGroup('/dashboard/contacts-other',groups),null);
});
test('R77 old multi-open storage migrates to one valid group',()=>{
 assert.equal(restoreNavGroup({campaigns:true,audience:true,workspace:true},null,keys),'campaigns');assert.equal(restoreNavGroup({campaigns:false,audience:true},null,keys),'audience');assert.equal(restoreNavGroup(Object.fromEntries(keys.map(k=>[k,false])),null,keys),null);assert.equal(restoreNavGroup({},null,keys),'campaigns');
});
test('R77 route wins over stored selection and versioned all-closed state survives on Overview',()=>{
 assert.equal(restoreNavGroup({version:2,openGroup:'workspace'},'audience',keys),'audience');assert.equal(restoreNavGroup({version:2,openGroup:null},null,keys),null);assert.equal(restoreNavGroup({version:2,openGroup:'workspace'},null,keys),'workspace');assert.equal(restoreNavGroup('insights',null,keys),'insights');
});
test('R77 corrupt and unrecognized preferences fall back safely',()=>{
 for(const value of[null,[],false,42,'not-a-group',{version:2,openGroup:'unknown'}])assert.equal(restoreNavGroup(value,null,keys),'campaigns');assert.equal(restoreNavGroup({},null,[]),null);
});
test('R77 rapid group changes and re-clicks can never accumulate expanded groups',()=>{
 let state=null;for(let i=0;i<1000;i++){const key=keys[i%keys.length];state=toggleNavGroup(state,key,keys);assert.equal(state,key);assert.equal(keys.filter(k=>k===state).length,1);state=toggleNavGroup(state,key,keys);assert.equal(state,null);}assert.equal(toggleNavGroup('audience','invalid',keys),'audience');
});
test('R77 actual checking component has no start/stop controls, hooks, timers or fetching',async()=>{
 const source=read('components/SessionLoading.jsx'),file=path.join(root,'tests/r77-loader.cjs'),{code}=await transform(source,{filename:'SessionLoading.jsx',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}}),mod=new Module(file);mod.paths=Module._nodeModulePaths(path.dirname(file));mod.require=require;mod._compile(code,file);
 for(const slow of[false,true]){const html=renderToStaticMarkup(React.createElement(mod.exports.default,{slow}));assert.doesNotMatch(html,/<button|Animate loader|Pause animation|aria-pressed/);assert.match(html,/aria-busy="true"/);assert.match(html,/session-ring/);assert.match(html,/session-protection/);}
 assert.doesNotMatch(source,/useEffect|useState|matchMedia|setTimeout|fetch\(|session-motion/);
});
test('R77 nav disclosures expose exclusive state and use actual rotating SVG chevrons',()=>{
 const shell=read('components/DashboardShell.jsx'),nav=read('components/MarketingNav.jsx');assert.match(shell,/openGroup === key/);assert.doesNotMatch(shell,/open\[key\] !== false|\.\.\.o, \[key\]/);assert.match(shell,/aria-controls=\{`workspace-group-/);assert.match(shell,/hidden=\{!show\}/);assert.match(nav,/function NavChevron/);assert.match(nav,/open=\{sheetGroup===g.key\}/);assert.match(nav,/e.preventDefault\(\);setSheetGroup/);assert.doesNotMatch(nav,/⌄|aria-hidden="true">\+/);
});
test('R77 visual layer preserves native scrolling and has automatic reduced motion',()=>{
 const css=read('styles/r77-navigation.css');for(const s of['scrollbar-color','::-webkit-scrollbar-thumb','scrollbar-corner','aria-expanded=true','rotate(180deg)','prefers-reduced-motion:reduce','6s linear infinite','forced-colors:active'])assert.ok(css.includes(s),s);assert.doesNotMatch(css,/scrollbar-width:none|scroll-behavior:smooth|addEventListener|preventDefault|session-motion-toggle/);
 for(const p of['app/layout.jsx','app/(auth)/layout.jsx','components/MarketingLayout.jsx'])assert.match(read(p),/styles\/r77-navigation.css/);
});

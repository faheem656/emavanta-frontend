import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import Module,{createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import Renderer,{act} from 'react-test-renderer';import {transform} from 'next/dist/build/swc/index.js';
const require=createRequire(import.meta.url),root=fileURLToPath(new URL('../',import.meta.url));
async function compile(name,mocks={}){const filename=path.join(root,'components',name+'.jsx'),{code}=await transform(fs.readFileSync(filename,'utf8'),{filename,jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});const mod=new Module(filename);mod.paths=Module._nodeModulePaths(path.dirname(filename));mod.require=id=>mocks[id]||require(id);mod._compile(code,filename);return mod.exports.default;}
const SessionLoading=await compile('SessionLoading');
test('R63 checking surface preserves exact requested copy and an indeterminate accessible loader',()=>{
 const html=renderToStaticMarkup(React.createElement(SessionLoading));for(const text of ['YOUR WORKSPACE, SECURELY','Getting everything ready','making sure it','before opening your workspace.','aria-busy="true"','role="status"','session-ring','session-progress','Checking your session'])assert.ok(html.includes(text),text);assert.doesNotMatch(html,/aria-valuenow|progressbar|Try again|<input/);
});
test('R63 offline surface stops animation, releases busy state and exposes working retry without private children',()=>{
 let retries=0;const view=Renderer.create(React.createElement(SessionLoading,{problem:'Service could not be reached.',onRetry:()=>retries++}));assert.equal(view.root.findByProps({role:'status'}).props['aria-busy'],false);assert.equal(view.root.findAllByProps({className:'session-ring'}).length,0);assert.match(JSON.stringify(view.toJSON()),/session has not been signed out/);act(()=>view.root.findByType('button').props.onClick());assert.equal(retries,1);assert.equal(view.root.findByType('a').props.href,'/signin');view.unmount();
});
test('R63 loading motion is local CSS with reduced-motion and forced-colors fallbacks',()=>{
 const css=fs.readFileSync(path.join(root,'styles/loading.css'),'utf8');assert.match(css,/@keyframes emavanta-session-rotate/);assert.match(css,/@keyframes emavanta-skeleton-shimmer/);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/forced-colors:active/);assert.match(css,/ps-mobile-cols/);assert.match(css,/sidebar:not\(\.mobile-open\).*visibility:hidden/);assert.match(fs.readFileSync(path.join(root,'app/layout.jsx'),'utf8'),/styles\/loading.css/);
});
test('R63 account form does not wait for health; mailbox list distinguishes loading, failure and true empty',()=>{
 const page=fs.readFileSync(path.join(root,'app/dashboard/accounts/page.jsx'),'utf8'),connector=fs.readFileSync(path.join(root,'components/AccountConnector.jsx'),'utf8');assert.doesNotMatch(page,/if\(!loaded\)|setLoaded/);assert.match(page,/retry:false,probe:false,timeoutMs:8000/);assert.match(connector,/Loading connected mailboxes/);assert.match(connector,/accountsLoaded&&!accountsError&&!accounts.length/);assert.match(connector,/getStrict\('\/accounts',\{retry:false,probe:false,timeoutMs:10000\}/);assert.match(connector,/Your history|Reconnect required/);
});
test('R63 navigation status starts only for internal page changes and mobile selection closes the drawer',()=>{
 const link=fs.readFileSync(path.join(root,'components/ResilientNavLink.jsx'),'utf8'),shell=fs.readFileSync(path.join(root,'components/DashboardShell.jsx'),'utf8'),feedback=fs.readFileSync(path.join(root,'components/NavigationFeedback.jsx'),'utf8');assert.match(link,/if\(target\).*emavanta:navigation-start/);assert.match(shell,/onClick=\{\(\)=>setMobileOpen\(false\)\}/);assert.match(feedback,/u.origin!==window.location.origin/);assert.match(feedback,/role="status"/);assert.doesNotMatch(feedback,/fetch\(|getStrict|window.location.assign/);
});

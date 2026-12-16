import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import Module,{createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import React from 'react';
import Renderer,{act} from 'react-test-renderer';
import {transform} from 'next/dist/build/swc/index.js';
import {microsoftResult,validMicrosoftLaunch,MICROSOFT_RESULTS} from '../lib/microsoft-connection.mjs';
const require=createRequire(import.meta.url),root=fileURLToPath(new URL('../',import.meta.url));
const filename=path.join(root,'components/MicrosoftConnectCard.jsx');
const {code}=await transform(fs.readFileSync(filename,'utf8'),{filename,jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
const mod=new Module(filename);mod.paths=Module._nodeModulePaths(path.dirname(filename));mod._compile(code,filename);const Card=mod.exports.default;
const render=props=>Renderer.create(React.createElement(Card,{available:{available:true},email:'owner@example.test',onEmail:()=>{},onConnect:()=>{},busy:false,...props}));
test('R59 Microsoft card asks only for email, never SMTP/IMAP passwords',()=>{const view=render();assert.equal(view.root.findAllByType('input').length,1);assert.equal(view.root.findByType('input').props.type,'email');assert.equal(view.root.findByType('button').props.disabled,false);const text=JSON.stringify(view.toJSON());assert.match(text,/No SMTP or IMAP password/);assert.match(text,/mailbox read access/);assert.match(text,/administrator/);view.unmount();});
test('R59 Microsoft card handles configuration, invalid-email and busy states without misleading success',()=>{for(const props of [{available:null},{available:{available:false,reason:'Contact administrator'}},{email:'invalid'},{busy:true}]){const view=render(props);assert.equal(view.root.findAllByType('button').find(b=>b.props.className.includes('ms-connect-button')).props.disabled,true);view.unmount();}});
test('R59 Microsoft card calls the provided email/connect actions',()=>{let email,connected=0;const view=render({onEmail:value=>email=value,onConnect:()=>connected++});act(()=>{view.root.findByType('input').props.onChange({target:{value:'new@example.test'}});view.root.findByType('button').props.onClick();});assert.equal(email,'new@example.test');assert.equal(connected,1);view.unmount();});
test('R59 callback result notices are from a fixed map and do not echo query errors',()=>{assert.equal(microsoftResult('<script>token</script>'),MICROSOFT_RESULTS.failed);assert.match(microsoftResult('admin_required').message,/Do not disable MFA/);assert.match(microsoftResult('identity_mismatch').message,/Shared|shared/);});
test('R59 navigation rejects javascript, remote HTTP and unexpected launch paths',()=>{assert.equal(validMicrosoftLaunch('https://api.example.test/api/v1/accounts/microsoft/authorize?ticket=one'),true);for(const url of ['javascript:alert(1)','https://api.example.test/other','http://remote.example/api/v1/accounts/microsoft/authorize','https://user:pass@example.test/api/v1/accounts/microsoft/authorize'])assert.equal(validMicrosoftLaunch(url),false,url);});
test('R59 account UI uses Microsoft endpoints, safe same-tab navigation, managed tracking and reconnect',()=>{const source=fs.readFileSync(path.join(root,'components/AccountConnector.jsx'),'utf8');assert.match(source,/\/accounts\/microsoft\/config/);assert.match(source,/\/accounts\/microsoft\/start/);assert.match(source,/window.location.assign/);assert.match(source,/validMicrosoftLaunch/);assert.match(source,/Reconnect Microsoft/);assert.match(source,/!\['microsoft','google'\]\.includes\(a.authMethod\).*Update tracking/);assert.doesNotMatch(source,/Use an app password if your tenant requires modern auth/);});

test('R60 setup failures show field-specific guidance and a working manual recheck instead of a misleading Connect label',()=>{
 let checked=0;const view=render({available:{available:false,code:'MICROSOFT_SETUP_REQUIRED',issues:[{setting:'MICROSOFT_CLIENT_ID',message:'Add the client ID.'}]},onCheckSetup:()=>checked++});
 const primary=view.root.findAllByType('button').find(b=>b.props.className.includes('ms-connect-button'));
 assert.equal(primary.props.children,'Microsoft setup required');assert.equal(primary.props.disabled,true);
 const retry=view.root.findAllByType('button').find(b=>b.props.children==='Check setup again');act(()=>retry.props.onClick());assert.equal(checked,1);
 assert.match(JSON.stringify(view.toJSON()),/MICROSOFT_CLIENT_ID/);assert.match(JSON.stringify(view.toJSON()),/Restart the backend/);view.unmount();
});
test('R60 rechecking readiness preserves email and enables connect when configuration is fixed',()=>{
 const props={email:'info@example.test',onEmail:()=>{},onConnect:()=>{},onCheckSetup:()=>{},busy:false};const view=render({...props,available:{available:false}});
 act(()=>view.update(React.createElement(Card,{...props,available:null})));
 assert.equal(view.root.findByType('input').props.value,'info@example.test');
 act(()=>view.update(React.createElement(Card,{...props,available:{available:true}})));
 assert.equal(view.root.findByType('button').props.disabled,false);assert.equal(view.root.findByType('button').props.children,'Connect with Microsoft');view.unmount();
});

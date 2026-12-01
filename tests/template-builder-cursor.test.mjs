import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import Renderer,{act} from 'react-test-renderer';
import Module,{createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import {transform} from 'next/dist/build/swc/index.js';
import * as images from '../lib/template-images.mjs';
import * as insertion from '../lib/editor-insertion.mjs';
import * as engine from '../lib/shared/email-engine/template.js';
const require=createRequire(import.meta.url);
const code=(await transform(fs.readFileSync(new URL('../components/TemplateBuilder.jsx',import.meta.url),'utf8'),{filename:'TemplateBuilder.jsx',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}})).code;
function Upload(){return null;}
const api={post:async()=>({_id:'one',version:2}),patch:async()=>({_id:'one',version:2})};
const file=fileURLToPath(new URL('../components/TemplateBuilder.compiled.cjs',import.meta.url)),mod=new Module(file);mod.paths=Module._nodeModulePaths(path.dirname(file));
mod.require=id=>id==='../lib/api'?api:id==='../lib/template-images.mjs'?images:id==='../lib/editor-insertion.mjs'?insertion:id==='../lib/shared/email-engine/template.js'?engine:id==='./Icon'?{__esModule:true,default:()=>null}:id==='./TemplateImageUpload'?{__esModule:true,default:Upload}:id==='./ToastProvider'?{useToast:()=>()=>{}}:id==='../lib/notify'?{notify:()=>{}}:require(id);
mod._compile(code,file);const Builder=mod.exports.default;
const asset={url:'http://localhost:3000/api/v1/public/template-images/'+'a'.repeat(48),width:1600};
const initial=(mode='code')=>({_id:'one',mode,name:'Test template',subject:'Dear reader',html:'<body>Before After</body>',blocks:[{id:'text',type:'text',content:'Before After'}]});
const node=(value,start,end=start)=>({value,selectionStart:start,selectionEnd:end,focus(){},setSelectionRange(){}});
const findField=(root,label)=>root.root.findAll(x=>x.type==='textarea'||x.type==='input').find(x=>x.props['aria-label']===label);
const tokenButton=(root,token)=>root.root.findAllByType('button').find(b=>b.children.includes(token));
async function mount(mode){globalThis.window={location:{origin:'http://localhost:3000'},confirm:()=>true};let root;await act(async()=>{root=Renderer.create(React.createElement(Builder,{initial:initial(mode)}),{createNodeMock:el=>node(el.props.value||'',0)});});return root;}

test('R52 rendered builder inserts repeated tokens at HTML caret and subject selection',async()=>{
 let root=await mount('code');
 try{
  await act(async()=>findField(root,'Email HTML').props.onSelect({currentTarget:node('<body>Before After</body>',13)}));
  await act(async()=>tokenButton(root,'{{city}}').props.onClick());
  assert.equal(findField(root,'Email HTML').props.value,'<body>Before {{city}}After</body>');
  await act(async()=>tokenButton(root,'{{sender_name}}').props.onClick());
  assert.equal(findField(root,'Email HTML').props.value,'<body>Before {{city}}{{sender_name}}After</body>');
  await act(async()=>findField(root,'Subject line').props.onSelect({currentTarget:node('Dear reader',5,11)}));
  await act(async()=>tokenButton(root,'{{first_name|there}}').props.onClick());
  assert.equal(findField(root,'Subject line').props.value,'Dear {{first_name|there}}');
 }finally{await act(async()=>root.unmount());delete globalThis.window;}
});
test('R52 pending HTML upload inserts at original caret using newest text, not stale render snapshot',async()=>{
 let root=await mount('code');
 try{
  await act(async()=>findField(root,'Email HTML').props.onSelect({currentTarget:node('<body>Before After</body>',13)}));
  const oldUpload=root.root.findByType(Upload).props,context=oldUpload.onUploadStart();
  await act(async()=>findField(root,'Email HTML').props.onChange({target:{value:'<body>NEW Before After</body>'},currentTarget:node('<body>NEW Before After</body>',17)}));
  await act(async()=>oldUpload.onUploaded(asset,context));
  const html=findField(root,'Email HTML').props.value;
  assert.match(html,/<body>NEW Before <img src=/);assert.ok(html.endsWith('After</body>'));
 }finally{await act(async()=>root.unmount());delete globalThis.window;}
});
test('R52 direct visual canvas cursor inserts tokens and splits picture between before/after text',async()=>{
 let root=await mount('blocks');
 try{
  await act(async()=>findField(root,'Canvas text text').props.onSelect({currentTarget:node('Before After',7)}));
  await act(async()=>tokenButton(root,'{{company|your team}}').props.onClick());
  assert.equal(findField(root,'Canvas text text').props.value,'Before {{company|your team}}After');
  // Select the token, then replace it with an uploaded picture.
  await act(async()=>findField(root,'Canvas text text').props.onSelect({currentTarget:node('Before {{company|your team}}After',7,28)}));
  const upload=root.root.findAllByType(Upload).find(x=>x.props.insert).props,context=upload.onUploadStart();
  await act(async()=>upload.onUploaded(asset,context));
  const values=root.root.findAllByType('textarea').filter(x=>x.props['aria-label']==='Canvas text text').map(x=>x.props.value);
  assert.deepEqual(values,['Before ','After']);
  assert.ok(root.root.findAllByType('img').some(x=>x.props.src===asset.url));
 }finally{await act(async()=>root.unmount());delete globalThis.window;}
});
test('R52 changing mode cancels a pending insertion without corrupting the new mode',async()=>{
 let root=await mount('code');
 try{
  const upload=root.root.findByType(Upload).props,context=upload.onUploadStart();
  await act(async()=>root.root.findAllByType('button').find(b=>b.children.includes('Visual')).props.onClick());
  let inserted;await act(async()=>{inserted=upload.onUploaded(asset,context);});assert.equal(inserted,false);
  assert.ok(root.root.findAllByType('textarea').some(x=>x.props['aria-label']==='Block content'));
 }finally{await act(async()=>root.unmount());delete globalThis.window;}
});

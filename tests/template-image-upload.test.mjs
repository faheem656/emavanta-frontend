import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import Renderer,{act} from 'react-test-renderer';
import Module,{createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import {transform} from 'next/dist/build/swc/index.js';
import * as helpers from '../lib/template-images.mjs';
const require=createRequire(import.meta.url);
const code=(await transform(fs.readFileSync(new URL('../components/TemplateImageUpload.jsx',import.meta.url),'utf8'),{filename:'TemplateImageUpload.jsx',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}})).code;
const flush=()=>new Promise(r=>setImmediate(r));
function component(post){
 const file=fileURLToPath(new URL('../components/TemplateImageUpload.compiled.cjs',import.meta.url));
 const mod=new Module(file);mod.paths=Module._nodeModulePaths(path.dirname(file));
 mod.require=id=>id==='../lib/api'?{post}:id==='../lib/template-images.mjs'?helpers:id==='./Icon'?{__esModule:true,default:()=>null}:require(id);
 mod._compile(code,file);return mod.exports.default;
}
const file={name:'photo.png',type:'image/png',size:100};
const image={id:'asset',url:'https://app.test/photo',width:100,height:80,size:90};
const reader=()=>{
 const old=globalThis.FileReader;
 globalThis.FileReader=class{readAsDataURL(){this.result='data:image/png;base64,YQ==';queueMicrotask(()=>this.onload());}};
 return ()=>{if(old===undefined)delete globalThis.FileReader;else globalThis.FileReader=old;};
};

test('R51 upload UI handles file choice, preview metadata and remove without re-uploading',async()=>{
 const restore=reader();let root,calls=0,asset,removed=0;
 const Upload=component(async(url,payload)=>{calls++;assert.equal(url,'/templates/images');assert.equal(payload.mimeType,'image/png');return image;});
 try{
  await act(async()=>{root=Renderer.create(React.createElement(Upload,{value:'',onUploaded:x=>asset=x,onRemove:()=>removed++}));});
  await act(async()=>{root.root.findByType('input').props.onChange({target:{files:[file]}});await flush();});
  assert.equal(calls,1);assert.equal(asset.url,image.url);assert.match(JSON.stringify(root.toJSON()),/Uploaded/);
  await act(async()=>{root.update(React.createElement(Upload,{value:image.url,onUploaded:x=>asset=x,onRemove:()=>removed++}));});
  assert.equal(root.root.findByType('img').props.src,image.url);
  await act(async()=>{root.root.findAllByType('button').find(b=>b.children.includes('Remove from template')).props.onClick();});
  assert.equal(removed,1);assert.equal(calls,1);
 }finally{await act(async()=>root?.unmount());restore();}
});

test('R51 invalid/multiple dropped files show an error without API calls',async()=>{
 let root,calls=0;const Upload=component(async()=>{calls++;return image;});
 try{
  await act(async()=>{root=Renderer.create(React.createElement(Upload,{onUploaded:()=>{}}));});
  const drop=()=>root.root.findAllByType('button').find(b=>b.props.onDrop);
  await act(async()=>drop().props.onDrop({preventDefault(){},dataTransfer:{files:[file,file]}}));assert.match(JSON.stringify(root.toJSON()),/one image at a time/);
  await act(async()=>drop().props.onDrop({preventDefault(){},dataTransfer:{files:[{...file,type:'image/svg+xml'}]}}));assert.match(JSON.stringify(root.toJSON()),/not supported/);assert.equal(calls,0);
 }finally{await act(async()=>root?.unmount());}
});

test('R51 changing the selected block during upload never writes the completed URL into another block',async()=>{
 const restore=reader();let root,resolve,results=0,calls=0;
 const Upload=component(()=>{calls++;return new Promise(r=>resolve=r);});
 try{
  await act(async()=>{root=Renderer.create(React.createElement(Upload,{key:'first',onUploaded:()=>results++}));});
  await act(async()=>{const input=root.root.findByType('input');input.props.onChange({target:{files:[file]}});input.props.onChange({target:{files:[file]}});await flush();});
  assert.equal(calls,1);assert.equal(root.root.findByType('input').props.disabled,true);
  await act(async()=>root.update(React.createElement(Upload,{key:'second',onUploaded:()=>results++})));
  await act(async()=>{resolve(image);await flush();});assert.equal(results,0);
 }finally{await act(async()=>root?.unmount());restore();}
});

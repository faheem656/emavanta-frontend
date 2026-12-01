import test from 'node:test';
import assert from 'node:assert/strict';
import {replaceRange,bookmark,insertText,insertUploadedImage,rebaseRange} from '../lib/editor-insertion.mjs';
import {editorImageUrl,editorPreviewHtml} from '../lib/template-images.mjs';
const asset={url:'https://app.example.com/api/v1/public/template-images/'+'a'.repeat(48),width:100};

test('R52 all requested tokens insert at cursor or replace selection, including position zero',()=>{
 for(const token of ['{{first_name|there}}','{{company|your team}}','{{sender_name}}','{{city}}','{{unsubscribe_url}}']){
  const tpl={subject:'Hello friend'};
  const result=insertText(tpl,bookmark(tpl,{field:'subject',start:6,end:12}),token);
  assert.equal(result.template.subject,'Hello '+token);assert.equal(result.focus.start,6+token.length);
  assert.equal(replaceRange('AB',token,0,0).value,token+'AB');
 }
});
test('R52 HTML images insert at saved caret, not closing body, and retain concurrent edits',()=>{
 const tpl={mode:'code',html:'<body>before after</body>'};
 const target=bookmark(tpl,{field:'html',start:12,end:12});
 const latest={...tpl,html:'<body>NEW before after</body>'};
 const result=insertUploadedImage(latest,target,asset);
 assert.match(result.template.html,/<body>NEW before<img src=/);
 assert.ok(result.template.html.endsWith(' after</body>'));
 assert.doesNotMatch(result.template.html,/base64/);
});
test('R52 visual image splits the clicked block and preserves surrounding text/styles',()=>{
 const tpl={mode:'blocks',blocks:[{id:'first',type:'text',content:'Before After',color:'#123456'},{id:'last',type:'text',content:'Untouched'}]};
 const target=bookmark(tpl,{field:'content',blockId:'first',start:7,end:7});
 const r=insertUploadedImage(tpl,target,asset,{newImageId:'photo',trailingId:'suffix'});
 assert.deepEqual(r.template.blocks.map(b=>b.type),['text','image','text','text']);
 assert.equal(r.template.blocks[0].content,'Before ');assert.equal(r.template.blocks[2].content,'After');assert.equal(r.template.blocks[2].color,'#123456');
 assert.equal(r.template.blocks[1].href,asset.url);assert.equal(r.template.blocks[3].content,'Untouched');
 assert.equal(r.focus.blockId,'suffix');
 const deleted={...tpl,blocks:[tpl.blocks[1]]};assert.equal(insertUploadedImage(deleted,target,asset).template,deleted);
});
test('R52 raw HTML selection replacement, image-block fallback and changed selection safety',()=>{
 const tpl={mode:'blocks',blocks:[{id:'html',type:'raw_html',content:'<p>replace</p>'}]};
 const result=insertUploadedImage(tpl,bookmark(tpl,{field:'content',blockId:'html',start:3,end:10}),asset);
 assert.match(result.template.blocks[0].content,/^<p><img .*<\/p>$/);
 assert.deepEqual(rebaseRange('ABCD','ABnewCD',3,3),{start:6,end:6});
 assert.deepEqual(rebaseRange('ABCD','AXD',1,3),{start:2,end:2});
 const images={mode:'blocks',blocks:[{id:'image',type:'image',href:'https://old.test/old.jpg'}]};
 const added=insertUploadedImage(images,null,asset,{afterId:'image'});assert.equal(added.template.blocks[0].href,images.blocks[0].href);assert.equal(added.template.blocks[1].href,asset.url);
});
test('R52 loopback editor preview uses the same-origin API proxy without changing production URLs',()=>{
 const path='/api/v1/public/template-images/'+'a'.repeat(48);
 for(const origin of ['http://localhost:3000','http://127.0.0.1:3001','http://[::1]:3000'])assert.equal(editorImageUrl(asset.url,origin),origin+path);
 assert.equal(editorImageUrl(asset.url,'https://app.real.test'),asset.url);
 assert.equal(editorImageUrl('https://external.test/photo.png','http://localhost:3000'),'https://external.test/photo.png');
 assert.ok(editorPreviewHtml(`<img src="${asset.url}" alt="Hello">`,'http://localhost:3000').includes(`src="http://localhost:3000${path}"`));
 assert.equal(editorImageUrl('https://external.test'+path+'?private=1','http://localhost:3000'),'https://external.test'+path+'?private=1');
});

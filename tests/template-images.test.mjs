import test from 'node:test';
import assert from 'node:assert/strict';
import {imageFileError,imageHtml,insertImageHtml,keyedTemplate,mergeTemplateSave} from '../lib/template-images.mjs';
test('R51 image client validation is clear and bounded',()=>{
 for(const type of ['image/jpeg','image/png','image/webp'])assert.equal(imageFileError({type,size:100}),'');
 assert.match(imageFileError({type:'image/svg+xml',size:100}),/not supported/);
 assert.match(imageFileError({type:'image/png',size:4*1024*1024}),/3 MB/);
 assert.match(imageFileError({type:'image/png',size:0}),/3 MB/);
});
test('R51 code insertion escapes attributes and keeps the image inside body',()=>{
 const asset={url:'https://app.test/api/v1/public/template-images/abc',width:1600};
 const html=insertImageHtml('<html><body><p>Hello</p></body></html>',asset,'A "photo" <test>');
 assert.match(html,/alt="A &quot;photo&quot; &lt;test&gt;"/);assert.match(html,/width="640"/);
 assert.ok(html.indexOf('<img')<html.indexOf('</body>'));assert.doesNotMatch(html,/base64|data:image/);
 assert.throws(()=>imageHtml({url:'javascript:alert(1)'}),/hosted image/);
});
test('R51 editor block ids stay stable across saved data and remain unique for new blocks',()=>{
 const one=keyedTemplate({blocks:[{type:'image'},{type:'text'}]});assert.ok(one.blocks[0].id);assert.notEqual(one.blocks[0].id,one.blocks[1].id);
 assert.equal(keyedTemplate(one).blocks[0].id,one.blocks[0].id);
});
test('R51 a late autosave never overwrites an image upload or newer typing',()=>{
 const snapshot={_id:'one',subject:'Old',blocks:[{id:'image',href:''}]},saved={...snapshot,version:2};
 const current={...snapshot,subject:'Typed while saving',blocks:[{id:'image',href:'https://app.test/new-photo'}]};
 const next=mergeTemplateSave(current,snapshot,saved);assert.equal(next.subject,current.subject);assert.equal(next.blocks[0].href,current.blocks[0].href);assert.equal(next.version,2);
 const other={_id:'other',subject:'Different template'};assert.equal(mergeTemplateSave(other,snapshot,saved),other);
 const draft={subject:'Draft'},changed={...draft,subject:'Latest'};assert.equal(mergeTemplateSave(changed,draft,{_id:'new',version:1})._id,'new');
});

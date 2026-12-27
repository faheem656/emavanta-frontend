import {parseBlogMarkdown,inlineBlogTokens} from './blog-format.mjs';
import {normalizeRichDoc,richArticleText,safeArticleUrl} from './shared/blog-rich.mjs';
const paragraph=content=>({type:'paragraph',...(content.length?{content}:{})});
function inline(value){return inlineBlogTokens(value).map(t=>({type:'text',text:t.text,...(t.type==='strong'?{marks:[{type:'bold'}]}:t.type==='code'?{marks:[{type:'code'}]}:t.type==='link'?{marks:[{type:'link',attrs:{href:t.href}}]}:{})})).filter(n=>n.text);}
export function markdownArticleDoc(body=''){
 const content=parseBlogMarkdown(body).map(b=>b.type==='heading'?{type:'heading',attrs:{level:b.level},content:inline(b.text)}:b.type==='list'?{type:b.ordered?'orderedList':'bulletList',content:b.items.map(s=>({type:'listItem',content:[paragraph(inline(s))]}))}:b.type==='quote'?{type:'blockquote',content:[paragraph(inline(b.text))]}:b.type==='code'?{type:'codeBlock',content:b.text?[{type:'text',text:b.text}]:[]}:paragraph(inline(b.text)));
 return {type:'doc',content:content.length?content:[paragraph([])]};
}
export function articleEditorDoc(draft){if(draft.bodyFormat==='richtext'&&draft.bodyDoc)return normalizeRichDoc(draft.bodyDoc);return markdownArticleDoc(draft.body);}
export function richDraftPatch(doc){const bodyDoc=normalizeRichDoc(doc);return {bodyDoc,bodyFormat:'richtext',body:richArticleText(bodyDoc)};}
// DOMParser creates an inert document. Remove active elements before Tiptap parses
// the remaining supported headings/text/inline styles into the bounded JSON schema.
export function inertArticleHtml(raw){
 if(typeof DOMParser==='undefined')throw Error('HTML import is available in the browser.');
 if(raw.length>300000)throw Error('Use an HTML fragment smaller than 300 KB.');
 const doc=new DOMParser().parseFromString(raw,'text/html');
 doc.querySelectorAll('script,style,iframe,object,embed,svg,math,form,input,button,textarea,select,video,audio,link,meta,base').forEach(n=>n.remove());
 for(const node of doc.querySelectorAll('*'))for(const attr of [...node.attributes])if(/^on/i.test(attr.name)||['srcset','srcdoc','formaction','action','autofocus'].includes(attr.name))node.removeAttribute(attr.name);
 for(const img of doc.querySelectorAll('img'))if(!safeArticleUrl(img.getAttribute('src'),true))img.remove();
 for(const a of doc.querySelectorAll('a[href]'))if(!safeArticleUrl(a.getAttribute('href')))a.removeAttribute('href');
 return (doc.querySelector('article')||doc.querySelector('main')||doc.body).innerHTML;
}

// Shared bounded rich-article format. Stored inside the existing encrypted content field.
const BLOCKS=new Set(['doc','paragraph','heading','bulletList','orderedList','listItem','blockquote','codeBlock','hardBreak','horizontalRule','image','table','tableRow','tableCell','tableHeader','text']);
const MARKS=new Set(['bold','italic','underline','strike','code','link','textStyle','highlight']);
export function safeArticleUrl(value,image=false){
 if(typeof value!=='string'||value.length>2048||/[\u0000-\u0020\\]/.test(value))return null;
 if(image&&/^\/api\/v1\/public\/template-images\/[a-f0-9]{48}$/.test(value))return value;
 if(!image&&/^\/(?!\/)/.test(value)&&!/%(?:00|0a|0d|2f|5c)/i.test(value))return value;
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}
}
export function articleColor(value){
 if(typeof value!=='string')return null;
 if(/^#[a-f\d]{3}(?:[a-f\d]{3})?$/i.test(value))return value.toLowerCase();
 const m=/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/.exec(value);
 return m&&m.slice(1).every(x=>Number(x)<=255)?'#'+m.slice(1).map(x=>Number(x).toString(16).padStart(2,'0')).join(''):null;
}
const FONTS=['Arial','Georgia','Verdana','Tahoma','Trebuchet MS','Times New Roman','Courier New'];
const short=(s,max=180)=>typeof s==='string'?s.slice(0,max):'';
export function normalizeRichDoc(input){
 let count=0,characters=0;
 function walk(node,depth=0){
  if(++count>12000||depth>28)throw Error('Article formatting is too complex. Simplify nested content.');
  if(!node||typeof node!=='object'||Array.isArray(node)||!BLOCKS.has(node.type))throw Error('Unsupported article content.');
  const out={type:node.type},a=node.attrs||{},attrs={};
  if(node.type==='text'){
   if(typeof node.text!=='string')throw Error('Invalid article text.');characters+=node.text.length;if(characters>100000)throw Error('Article exceeds 100,000 text characters.');out.text=node.text;
   if(node.marks){if(!Array.isArray(node.marks)||node.marks.length>12)throw Error('Invalid text formatting.');out.marks=node.marks.map(mark=>{
    if(!mark||!MARKS.has(mark.type))throw Error('Unsupported text formatting.');const m={type:mark.type},s=mark.attrs||{},v={};
    if(mark.type==='link'){const href=safeArticleUrl(s.href);if(!href)throw Error('Article links must use HTTPS or a safe site path.');v.href=href;v.target=s.target==='_blank'?'_blank':null;v.rel='noopener noreferrer';}
    if(mark.type==='highlight'){const color=articleColor(s.color);if(color)v.color=color;}
    if(mark.type==='textStyle'){
     const color=articleColor(s.color),background=articleColor(s.backgroundColor);if(color)v.color=color;if(background)v.backgroundColor=background;
     if(FONTS.includes(String(s.fontFamily||'').replace(/['"]/g,'')))v.fontFamily=String(s.fontFamily).replace(/['"]/g,'');
     if(typeof s.fontSize==='string'&&/^(?:1[0-9]|[2-6][0-9]|7[0-2])px$/.test(s.fontSize))v.fontSize=s.fontSize;
    }
    if(Object.keys(v).length)m.attrs=v;return m;
   });}
   return out;
  }
  if(node.type==='heading')attrs.level=node.attrs?.level===3?3:2;
  if(['paragraph','heading','image'].includes(node.type)&&['left','center','right','justify'].includes(a.textAlign))attrs.textAlign=a.textAlign;
  if(node.type==='orderedList')attrs.start=Number.isInteger(a.start)&&a.start>0&&a.start<=100000?a.start:1;
  if(node.type==='codeBlock'&&typeof a.language==='string')attrs.language=a.language.replace(/[^a-z0-9+-]/gi,'').slice(0,30);
  if(node.type==='image'){
   const src=safeArticleUrl(a.src,true);if(!src)throw Error('Article images must use HTTPS or an uploaded site image.');attrs.src=src;attrs.alt=short(a.alt);if(a.title)attrs.title=short(a.title);
   if(a.width&&Number.isInteger(Number(a.width))&&Number(a.width)>=40&&Number(a.width)<=2400)attrs.width=Number(a.width);
  }
  if(['tableCell','tableHeader'].includes(node.type)){
   for(const key of['colspan','rowspan'])attrs[key]=Number.isInteger(a[key])&&a[key]>=1&&a[key]<=20?a[key]:1;
   if(Array.isArray(a.colwidth)&&a.colwidth.length<=20&&a.colwidth.every(n=>Number.isInteger(n)&&n>=20&&n<=1600))attrs.colwidth=a.colwidth;
   const color=articleColor(a.backgroundColor);if(color)attrs.backgroundColor=color;
  }
  if(Object.keys(attrs).length)out.attrs=attrs;
  if(node.content){if(!Array.isArray(node.content))throw Error('Invalid article structure.');out.content=node.content.map(child=>walk(child,depth+1));}
  const inline=new Set(['text','hardBreak']),blocks=new Set(['paragraph','heading','bulletList','orderedList','blockquote','codeBlock','horizontalRule','image','table']);
  let allowed=blocks;
  if(['paragraph','heading'].includes(node.type))allowed=inline;
  if(node.type==='codeBlock')allowed=new Set(['text']);
  if(['bulletList','orderedList'].includes(node.type))allowed=new Set(['listItem']);
  if(node.type==='table')allowed=new Set(['tableRow']);
  if(node.type==='tableRow')allowed=new Set(['tableCell','tableHeader']);
  if(['text','hardBreak','horizontalRule','image'].includes(node.type))allowed=new Set();
  if(out.content?.some(child=>!allowed.has(child.type)))throw Error('Invalid nested article structure.');
  return out;
 }
 const doc=walk(input);if(doc.type!=='doc')throw Error('Article must contain a document root.');return doc;
}
export function richArticleText(doc){
 function text(n){if(n.type==='text')return n.text||'';if(n.type==='hardBreak')return '\n';if(n.type==='image')return n.attrs?.alt||'';const s=(n.content||[]).map(text).join('');return s+(['paragraph','heading','listItem','blockquote','tableRow','codeBlock'].includes(n.type)?'\n':'');}
 return text(doc).trim();
}
export function richArticleHeadings(doc){let number=0;const out=[];function visit(n){if(n.type==='heading')out.push({type:'heading',level:n.attrs?.level===3?3:2,text:richArticleText(n),id:'article-section-'+(++number)});for(const c of n.content||[])visit(c);}visit(doc);return out;}

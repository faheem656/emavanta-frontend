import { imageHtml, blockKey } from './template-images.mjs';

export const TEXT_BLOCKS = ['heading','text','card','address','unsubscribe','raw_html','button','link','columns'];
export function replaceRange(value, text, start, end=start) {
 value=String(value||'');start=Math.max(0,Math.min(Number(start)||0,value.length));
 end=Math.max(start,Math.min(Number(end) || 0,value.length));
 return {value:value.slice(0,start)+text+value.slice(end),caret:start+text.length};
}
// Keep an upload bookmark aligned if the user types while the request runs.
// One contiguous changed region covers ordinary typing/deleting and paste.
export function rebaseRange(before, after, start, end=start) {
 before=String(before||'');after=String(after||'');
 if(before===after)return {start,end};
 let left=0;while(left<before.length&&left<after.length&&before[left]===after[left])left++;
 let oldRight=before.length,newRight=after.length;
 while(oldRight>left&&newRight>left&&before[oldRight-1]===after[newRight-1]){oldRight--;newRight--;}
 const map=p=>p<=left?p:p>=oldRight?p+(newRight-oldRight):newRight;
 // If the selected contents changed, don't silently replace newly typed text.
 if(end>start&&left<end&&oldRight>start)return {start:map(end),end:map(end)};
 return {start:map(start),end:map(end)};
}
export function fieldValue(template,target){
 if(!template||!target)return null;
 if(target.field==='subject'||target.field==='html')return String(template[target.field]||'');
 const block=(template.blocks||[]).find(b=>b.id===target.blockId);
 return block&&TEXT_BLOCKS.includes(block.type)?String(block.content||''):null;
}
export function bookmark(template,target){
 const value=fieldValue(template,target);if(value===null)return null;
 return {...target,value,start:Math.max(0,Math.min(target.start??value.length,value.length)),end:Math.max(0,Math.min(target.end??target.start??value.length,value.length))};
}
export function insertText(template,target,text){
 const value=fieldValue(template,target);if(value===null)return {template};
 const range=rebaseRange(target.value??value,value,target.start,target.end);
 const inserted=replaceRange(value,text,range.start,range.end);
 const next=target.field==='content'?{...template,blocks:template.blocks.map(b=>b.id===target.blockId?{...b,content:inserted.value}:b)}:{...template,[target.field]:inserted.value};
 return {template:next,focus:{...target,value:inserted.value,start:inserted.caret,end:inserted.caret}};
}
export function defaultHtmlPosition(html=''){
 const match=/<\/body\s*>/i.exec(html);return match?match.index:html.length;
}
export function insertUploadedImage(template,target,asset,{afterId,newImageId=blockKey(),trailingId=blockKey()}={}){
 if(!template)return {template};
 if(template.mode==='code'){
  if(target?.field!=='html')return {template};
  return insertText(template,target,imageHtml(asset));
 }
 const blocks=template.blocks||[];
 const index=blocks.findIndex(b=>b.id===(target?.blockId||afterId));
 if(index<0)return {template}; // Deleted target: never insert into a different block.
 const block=blocks[index];
 if(target?.field==='content'&&block.type==='raw_html')return insertText(template,target,imageHtml(asset));
 const image={id:newImageId,type:'image',href:asset.url,alt:'',width:100,align:'center',radius:0};
 if(target?.field==='content'&&['text','heading','card','address'].includes(block.type)){
  const value=String(block.content||''),range=rebaseRange(target.value??value,value,target.start,target.end);
  const before=value.slice(0,range.start),after=value.slice(range.end);
  const replacement=[];
  if(before)replacement.push({...block,content:before});
  replacement.push(image);
  // Preserve block styling on both sides. Empty suffix is a useful typing target.
  replacement.push({...block,id:trailingId,content:after});
  return {template:{...template,blocks:[...blocks.slice(0,index),...replacement,...blocks.slice(index+1)]},selectedId:newImageId,
   focus:{field:'content',blockId:trailingId,value:after,start:0,end:0}};
 }
 return {template:{...template,blocks:[...blocks.slice(0,index+1),image,...blocks.slice(index+1)]},selectedId:newImageId};
}

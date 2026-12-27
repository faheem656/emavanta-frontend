// Small explicit Markdown subset. No raw HTML, embedded scripts or arbitrary
// MDX execution. Rendering uses React text nodes, never dangerouslySetInnerHTML.
export function safeContentLink(value){
 if(typeof value!=='string'||value.length>2048||/[\u0000-\u0020\\]/.test(value))return null;
 if(/^\/(?!\/)/.test(value)&&!/%(?:00|0a|0d|2f|5c)/i.test(value))return value;
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}
}
export function parseBlogMarkdown(raw=''){
 const lines=String(raw).replace(/\r/g,'').split('\n'),blocks=[];let i=0,heading=0;
 while(i<lines.length){const line=lines[i];if(!line.trim()){i++;continue;}
  if(line.startsWith('```')){const code=[];i++;while(i<lines.length&&!lines[i].startsWith('```'))code.push(lines[i++]);if(i<lines.length)i++;blocks.push({type:'code',text:code.join('\n')});continue;}
  const h=/^(#{1,3})\s+(.+)$/.exec(line);if(h){blocks.push({type:'heading',level:Math.min(3,Math.max(2,h[1].length)),text:h[2],id:'article-section-'+(++heading)});i++;continue;}
  if(/^[-*]\s+/.test(line)||/^\d+\.\s+/.test(line)){const ordered=/^\d+\./.test(line),items=[];const pattern=ordered?/^\d+\.\s+/:/^[-*]\s+/;while(i<lines.length&&pattern.test(lines[i]))items.push(lines[i++].replace(pattern,''));blocks.push({type:'list',ordered,items});continue;}
  if(/^>\s?/.test(line)){blocks.push({type:'quote',text:line.replace(/^>\s?/,'')});i++;continue;}
  const text=[line];i++;while(i<lines.length&&lines[i].trim()&&!/^(#{1,3}\s|[-*]\s|\d+\.\s|>|```)/.test(lines[i]))text.push(lines[i++]);blocks.push({type:'paragraph',text:text.join(' ')});
 }
 return blocks;
}
export function inlineBlogTokens(value){
 const tokens=[];let offset=0;const pattern=/(\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^\s)]+)\))/g;let match;
 while((match=pattern.exec(value))){if(match.index>offset)tokens.push({type:'text',text:value.slice(offset,match.index)});if(match[2])tokens.push({type:'strong',text:match[2]});else if(match[3])tokens.push({type:'code',text:match[3]});else{const href=safeContentLink(match[5]);tokens.push(href?{type:'link',text:match[4],href}:{type:'text',text:match[4]});}offset=pattern.lastIndex;}
 if(offset<value.length)tokens.push({type:'text',text:value.slice(offset)});return tokens;
}
export const xmlEscape=value=>String(value??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));

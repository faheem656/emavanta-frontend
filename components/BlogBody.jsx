import {inlineBlogTokens,parseBlogMarkdown} from '../lib/blog-format.mjs';
import {normalizeRichDoc} from '../lib/shared/blog-rich.mjs';
function Inline({text}){return inlineBlogTokens(text).map((t,i)=>t.type==='strong'?<strong key={i}>{t.text}</strong>:t.type==='code'?<code key={i}>{t.text}</code>:t.type==='link'?<a key={i} href={t.href} rel={t.href.startsWith('https:')?'noopener noreferrer':undefined}>{t.text}</a>:t.text);}
function RichArticle({doc}){
 let heading=0;
 function render(node,key){
  const a=node.attrs||{},children=(node.content||[]).map((n,i)=>render(n,i));
  if(node.type==='text')return (node.marks||[]).reduce((value,mark,i)=>{
   const attrs=mark.attrs||{},k=key+'-mark-'+i;
   if(mark.type==='bold')return <strong key={k}>{value}</strong>;if(mark.type==='italic')return <em key={k}>{value}</em>;if(mark.type==='underline')return <u key={k}>{value}</u>;if(mark.type==='strike')return <s key={k}>{value}</s>;if(mark.type==='code')return <code key={k}>{value}</code>;
   if(mark.type==='link')return <a key={k} href={attrs.href} target={attrs.target||undefined} rel="noopener noreferrer">{value}</a>;
   if(mark.type==='highlight')return <mark key={k} style={{backgroundColor:attrs.color||'#f1e6c7'}}>{value}</mark>;
   if(mark.type==='textStyle')return <span key={k} style={{color:attrs.color,backgroundColor:attrs.backgroundColor,fontSize:attrs.fontSize,fontFamily:attrs.fontFamily}}>{value}</span>;
   return value;
  },node.text);
  if(node.type==='paragraph')return <p key={key} style={{textAlign:a.textAlign}}>{children.length?children:<br/>}</p>;
  if(node.type==='heading'){const id='article-section-'+(++heading);return a.level===3?<h3 key={key} id={id} style={{textAlign:a.textAlign}}>{children}</h3>:<h2 key={key} id={id} style={{textAlign:a.textAlign}}>{children}</h2>;}
  if(node.type==='bulletList')return <ul key={key}>{children}</ul>;if(node.type==='orderedList')return <ol key={key} start={a.start}>{children}</ol>;if(node.type==='listItem')return <li key={key}>{children}</li>;
  if(node.type==='blockquote')return <blockquote key={key}>{children}</blockquote>;if(node.type==='codeBlock')return <pre key={key}><code>{children}</code></pre>;if(node.type==='hardBreak')return <br key={key}/>;if(node.type==='horizontalRule')return <hr key={key}/>;
  if(node.type==='image')return <figure key={key} className="editorial-inline-image"><img src={a.src} alt={a.alt} title={a.title} width={a.width} loading="lazy" style={{width:a.width?`${a.width}px`:undefined,maxWidth:'100%',height:'auto'}}/></figure>;
  if(node.type==='table')return <div key={key} className="editorial-rich-table"><table><tbody>{children}</tbody></table></div>;
  if(node.type==='tableRow')return <tr key={key}>{children}</tr>;
  if(node.type==='tableCell'||node.type==='tableHeader'){const Tag=node.type==='tableHeader'?'th':'td';return <Tag key={key} colSpan={a.colspan} rowSpan={a.rowspan} style={{backgroundColor:a.backgroundColor}}>{children}</Tag>;}
  return <span key={key}>{children}</span>;
 }
 return <div className="editorial-prose editorial-rich">{(doc.content||[]).map((n,i)=>render(n,i))}</div>;
}
export default function BlogBody({body='',bodyFormat='markdown',bodyDoc=null}){
 if(bodyFormat==='richtext'&&bodyDoc){try{return <RichArticle doc={normalizeRichDoc(bodyDoc)}/>;}catch{return <p>This article’s formatting could not be displayed.</p>;}}
 return <div className="editorial-prose">{parseBlogMarkdown(body).map((b,i)=>b.type==='heading'?(b.level===3?<h3 key={i} id={b.id}>{b.text}</h3>:<h2 key={i} id={b.id}>{b.text}</h2>):b.type==='code'?<pre key={i}><code>{b.text}</code></pre>:b.type==='quote'?<blockquote key={i}><Inline text={b.text}/></blockquote>:b.type==='list'?(b.ordered?<ol key={i}>{b.items.map((x,j)=><li key={j}><Inline text={x}/></li>)}</ol>:<ul key={i}>{b.items.map((x,j)=><li key={j}><Inline text={x}/></li>)}</ul>):<p key={i}><Inline text={b.text}/></p>)}</div>;
}

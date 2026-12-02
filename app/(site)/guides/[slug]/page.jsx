import Link from 'next/link';
import {notFound} from 'next/navigation';
import {guides,GUIDE_REVIEWED} from '../../../../lib/guides.mjs';
import {pageMetadata,breadcrumbs,guideEntity} from '../../../../lib/seo.mjs';
import StructuredData from '../../../../components/StructuredData';
import FAQ from '../../../../components/FAQ';
import {sourcesForGuide,GUIDE_EDITORIAL_NOTE} from '../../../../lib/guide-sources.mjs';
export const dynamicParams=false;
export function generateStaticParams(){return guides.map(g=>({slug:g.slug}));}
export async function generateMetadata({params}){const {slug}=await params;const guide=guides.find(g=>g.slug===slug);return guide?pageMetadata({title:guide.title,description:guide.description,path:'/guides/'+slug,type:'article'}):{};}
export default async function Guide({params}){
 const {slug}=await params,g=guides.find(g=>g.slug===slug);if(!g)notFound();
 const sources=sourcesForGuide(slug);
 const reviewedLabel=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(GUIDE_REVIEWED+'T00:00:00Z'));
 return <main className="container guide-page"><article>
  <StructuredData data={breadcrumbs([['Home','/'],['Guides','/guides'],[g.title,'/guides/'+slug]])}/>
  <StructuredData data={guideEntity(g,GUIDE_REVIEWED,sources)}/>
  <nav aria-label="Breadcrumb" className="guide-breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/guides">Guides</Link></nav>
  <div className="section-tag">PRACTICAL EMAIL GUIDE</div><h1>{g.title}</h1>
  <p className="guide-byline">By Emavanta · Reviewed <time dateTime={GUIDE_REVIEWED}>{reviewedLabel}</time></p>
  <div className="guide-answer"><strong>Short answer</strong><p>{g.answer}</p></div>
  <nav aria-label="On this page" className="guide-toc"><strong>In this guide</strong><ul>{g.sections.map((s,i)=><li key={s.title}><a href={'#section-'+i}>{s.title}</a></li>)}</ul></nav>
  {g.sections.map((s,i)=><section key={s.title} id={'section-'+i}><h2>{s.title}</h2>{s.paragraphs?.map(p=><p key={p}>{p}</p>)}
   {s.steps&&<ol>{s.steps.map(step=><li key={step}>{step}</li>)}</ol>}
   {s.table&&<div className="guide-table"><table><thead><tr>{s.table.headers.map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{s.table.rows.map(row=><tr key={row[0]}>{row.map((cell,j)=>j===0?<th scope="row" key={j}>{cell}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>}
  </section>)}
  <section><h2>Frequently asked questions</h2><FAQ items={g.faq}/></section>
  <section aria-labelledby="guide-sources"><h2 id="guide-sources">Sources and editorial scope</h2><p>{GUIDE_EDITORIAL_NOTE}</p><ul>{sources.map(source=><li key={source.url}><a href={source.url} rel="noreferrer">{source.name}</a><p>{source.note}</p></li>)}</ul><p>Reviewed on <time dateTime={GUIDE_REVIEWED}>{reviewedLabel}</time>. Provider requirements may change after this review. For a correction to a product description, <Link href="/contact">contact Emavanta</Link>.</p></section>
  <section><h2>Continue exploring</h2><div className="row guide-related">{g.related.map(([href,title])=><Link className="chip" href={href} key={href}>{title} →</Link>)}</div></section>
  <section className="guide-answer"><h2>Bring the workflow into one workspace</h2><p>Explore campaigns, template image uploads and separately purchased verification credits. Delivery remains subject to your provider and receiving mail systems.</p><div className="row"><Link className="btn" href="/signup">Create a workspace</Link><Link className="btn secondary" href="/pricing">View pricing</Link></div></section>
 </article></main>;
}

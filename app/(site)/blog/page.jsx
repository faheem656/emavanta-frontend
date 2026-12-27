import Link from 'next/link';
import {cache} from 'react';
import {pageMetadata,breadcrumbs} from '../../../lib/seo.mjs';
import {readBlogList} from '../../../lib/blog-public.mjs';
import {blogCollectionEntity} from '../../../lib/blog-seo.mjs';
import StructuredData from '../../../components/StructuredData';
export const dynamic='force-dynamic';
const read=cache(readBlogList);
const pageNumber=query=>Math.max(1,Math.min(10000,Math.trunc(Number(query?.page)||1)));
export async function generateMetadata({searchParams}){
 const page=pageNumber(await searchParams),path='/blog'+(page>1?'?page='+page:'');
 const metadata={...pageMetadata({title:'The Emavanta Journal — Practical email strategy',description:'Clear answers and practical perspectives on email verification, responsible campaigns and growing better customer relationships.',path}),alternates:{canonical:path,types:{'application/rss+xml':'/blog/feed.xml'}}};
 try{const data=await read(page);if(page>1&&!data?.items?.length)metadata.robots={index:false,follow:true};}catch{metadata.robots={index:false,follow:true};}
 return metadata;
}
export default async function Blog({searchParams}){
 const page=pageNumber(await searchParams);let result;
 try{result=await read(page);}catch{return <main className="container editorial-index"><h1>The journal is taking a short break.</h1><p>We couldn’t load the latest articles. Please try again shortly.</p><Link className="btn secondary" href="/blog">Try again</Link></main>;}
 const posts=result?.items||[];
 return <main className="container editorial-index"><StructuredData data={breadcrumbs([['Home','/'],['Journal','/blog']])}/><StructuredData data={blogCollectionEntity(posts)}/>
  <header className="editorial-hero"><span className="section-tag">THE EMAVANTA JOURNAL</span><h1>Better email starts<br/>with a clearer idea.</h1><p>Practical thinking on the craft of email. Less noise, more useful answers—and a healthier relationship with your audience.</p><div className="editorial-hero-links"><Link href="/guides">Explore our field guides ↗</Link><a href="/blog/feed.xml">Subscribe via RSS ↗</a></div></header>
  <div className="editorial-section-label"><span>THE LATEST PERSPECTIVES</span><span>{result.total||0} articles</span></div>
  <div className="editorial-grid">{posts.map((post,i)=><article key={post.slug} className={'editorial-card '+(page===1&&i===0?'editorial-featured':'')}><Link href={'/blog/'+post.slug} className="editorial-card-image" tabIndex={-1} aria-hidden="true">{post.coverImage?<img src={post.coverImage} alt="" loading={i===0?'eager':'lazy'}/>:<div className="editorial-cover-art"><span>EMAVANTA / JOURNAL</span><b>{post.category}</b><span>Ideas worth opening. ↗</span></div>}</Link><div className="editorial-card-copy"><span className="editorial-category">{post.category} · {post.readingMinutes} min read</span><h2><Link href={'/blog/'+post.slug}>{post.title}</Link></h2><p>{post.excerpt}</p><div className="editorial-card-meta"><time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString('en-GB',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}</time><Link href={'/blog/'+post.slug} aria-label={'Read '+post.title}>Read the story ↗</Link></div></div></article>)}</div>
  {!posts.length&&<section className="editorial-empty"><span>GOOD THINGS TAKE THOUGHT.</span><h2>{page>1?'You’ve reached the end of the journal.':'A fresh perspective is on its way.'}</h2><p>Our editorial team is preparing new articles. In the meantime, explore practical email guides.</p><Link className="btn secondary" href="/guides">Read the guides</Link></section>}
  {result.pages>1&&<nav className="editorial-pagination" aria-label="Blog pagination">{page>1?<Link href={'/blog'+(page>2?'?page='+(page-1):'')}>← Newer articles</Link>:<span/>}<span>Page {page} of {result.pages}</span>{page<result.pages?<Link href={'/blog?page='+(page+1)}>Older articles →</Link>:<span/>}</nav>}
  <aside className="editorial-endnote"><h2>Make your next send more thoughtful.</h2><p>Bring your audience, content and sending workflow together.</p><Link className="btn" href="/signup">Build your workspace ↗</Link></aside>
 </main>;
}

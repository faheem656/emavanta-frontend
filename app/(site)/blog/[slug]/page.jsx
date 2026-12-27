import Link from 'next/link';
import {notFound} from 'next/navigation';
import {cache} from 'react';
import {readBlogPost} from '../../../../lib/blog-public.mjs';
import {blogMetadata,blogArticleEntity} from '../../../../lib/blog-seo.mjs';
import {breadcrumbs} from '../../../../lib/seo.mjs';
import {richArticleHeadings} from '../../../../lib/shared/blog-rich.mjs';
import {parseBlogMarkdown} from '../../../../lib/blog-format.mjs';
import StructuredData from '../../../../components/StructuredData';
import BlogBody from '../../../../components/BlogBody';
export const dynamic='force-dynamic';
const read=cache(readBlogPost);
export async function generateMetadata({params}){const {slug}=await params;try{const post=await read(slug);return post?blogMetadata(post):{title:'Article not found',robots:{index:false,follow:false}};}catch{return {title:'Journal temporarily unavailable',robots:{index:false,follow:false}};}}
export default async function Article({params}){
 const {slug}=await params;let post;try{post=await read(slug);}catch{return <main className="container editorial-index"><h1>This article is temporarily unavailable.</h1><p>Please try again shortly.</p><Link href="/blog">Back to the journal</Link></main>;}if(!post)notFound();
 const headings=post.bodyFormat==='richtext'&&post.bodyDoc?richArticleHeadings(post.bodyDoc):parseBlogMarkdown(post.body).filter(b=>b.type==='heading');
 return <main className="container editorial-article"><StructuredData data={blogArticleEntity(post)}/><StructuredData data={breadcrumbs([['Home','/'],['Journal','/blog'],[post.title,'/blog/'+slug]])}/>
  <nav className="editorial-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/blog">Journal</Link></nav>
  <article><header className="editorial-article-head"><span className="editorial-category">{post.category} · {post.readingMinutes} MIN READ</span><h1>{post.title}</h1><p className="editorial-deck">{post.excerpt}</p><div className="editorial-byline"><span className="editorial-author-mark">E</span><div><strong>{post.author}</strong><p>Published <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString('en-GB',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'})}</time>{post.modifiedAt!==post.publishedAt&&<> · Updated <time dateTime={post.modifiedAt}>{new Date(post.modifiedAt).toLocaleDateString('en-GB',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'})}</time></>}</p></div></div></header>
  {post.coverImage&&<figure className="editorial-cover"><img src={post.coverImage} alt={post.coverAlt} fetchPriority="high"/></figure>}
  <div className="editorial-reading-layout"><aside className="editorial-toc"><span>IN THIS ARTICLE</span><nav aria-label="Article contents">{headings.map(h=><a key={h.id} href={'#'+h.id}>{h.text}</a>)}</nav><Link href="/blog">← All articles</Link></aside><div className="editorial-reading-main">
   {post.answer&&<section className="editorial-short-answer"><span>THE SHORT ANSWER</span><p>{post.answer}</p></section>}
   <BlogBody body={post.body} bodyFormat={post.bodyFormat} bodyDoc={post.bodyDoc}/>
   {!!post.faq?.length&&<section className="editorial-faq"><h2>Questions, answered.</h2>{post.faq.map((item,i)=><details key={i}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</section>}
   {!!post.sources?.length&&<section className="editorial-sources"><h2>Sources & further reading</h2><p>References selected by the editorial team. External guidance can change; consult the linked source for its latest requirements.</p><ul>{post.sources.map((s,i)=><li key={i}><a href={s.url} rel="noopener noreferrer">{s.label} ↗</a></li>)}</ul></section>}
   <div className="editorial-tags">{post.tags?.map(tag=><span key={tag}>{tag}</span>)}</div>
   <aside className="editorial-editor-note"><strong>Our editorial approach</strong><p>Written by the Emavanta team for practical understanding, not guaranteed delivery or search outcomes. <Link href="/contact">Send a correction or question.</Link></p></aside>
  </div></div></article>
  <aside className="editorial-endnote"><h2>Turn a good idea into your next campaign.</h2><p>Explore the tools behind more thoughtful email.</p><Link className="btn" href="/signup">Explore Emavanta ↗</Link></aside>
 </main>;
}

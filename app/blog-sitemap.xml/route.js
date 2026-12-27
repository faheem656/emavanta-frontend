import {readBlogDiscovery} from '../../lib/blog-public.mjs';
import {resolveSiteOrigin} from '../../lib/site-origin.mjs';
import {xmlEscape as x} from '../../lib/blog-format.mjs';
export const dynamic='force-dynamic';
export async function GET(){try{const posts=await readBlogDiscovery(),base=resolveSiteOrigin();return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${posts.map(p=>`<url><loc>${x(base+'/blog/'+p.slug)}</loc><lastmod>${x(p.modifiedAt)}</lastmod></url>`).join('')}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-store'}});}catch{return new Response('Journal sitemap temporarily unavailable',{status:503,headers:{'Cache-Control':'no-store','Retry-After':'60'}});}}

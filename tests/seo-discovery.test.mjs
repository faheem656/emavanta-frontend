import test from 'node:test';
import assert from 'node:assert/strict';
import {pageMetadata,siteEntities,softwareEntity,breadcrumbs,jsonLd} from '../lib/seo.mjs';
import {guides} from '../lib/guides.mjs';
import sitemap from '../app/sitemap.js';
import robots from '../app/robots.js';
import {GET} from '../app/llms.txt/route.js';
process.env.NEXT_PUBLIC_SITE_URL='https://app.emavanta.test';
test('R53 canonical, OpenGraph and Twitter describe the same page and safe origin',()=>{
 const m=pageMetadata({title:'SMTP email campaigns',path:'/guides/smtp-email-campaigns',description:'A useful description',type:'article'});
 assert.equal(m.alternates.canonical,'/guides/smtp-email-campaigns');assert.equal(m.openGraph.url,'https://app.emavanta.test/guides/smtp-email-campaigns');assert.equal(m.openGraph.title,m.title);assert.equal(m.twitter.description,m.description);assert.equal(m.twitter.card,'summary_large_image');
});
test('R53 entity and article-support schemas have stable organization IDs, no fabricated ratings/prices',()=>{
 const data=siteEntities();assert.equal(data['@graph'][0]['@id'],'https://app.emavanta.test/#organization');assert.equal(data['@graph'][1].publisher['@id'],data['@graph'][0]['@id']);
 const app=softwareEntity();assert.equal(app.name,'Emavanta');assert.equal(app.offers,undefined);assert.equal(app.aggregateRating,undefined);
 const crumbs=breadcrumbs([['Home','/'],['Guides','/guides']]);assert.equal(crumbs.itemListElement[1].position,2);assert.equal(crumbs.itemListElement[1].item,'https://app.emavanta.test/guides');
 assert.doesNotMatch(jsonLd({text:'</script><script>alert(1)</script>'}),/<\/script>/);
});
test('R53 guides are in sitemap and llms summary; private data is excluded',async()=>{
 const entries=sitemap();const urls=entries.map(x=>x.url);assert.equal(new Set(urls).size,urls.length);
 for(const g of guides){assert.ok(urls.includes('https://app.emavanta.test/guides/'+g.slug));assert.ok(g.answer.length>100);assert.ok(g.sections.length>=4);assert.ok(g.faq.length>=2);}
 assert.ok(!urls.some(u=>/\/dashboard|\/api|signin|signup/.test(u)));
 const response=GET(),text=await response.text();assert.match(response.headers.get('content-type'),/text\/plain/);
 for(const g of guides)assert.ok(text.includes('/guides/'+g.slug));assert.match(text,/not a crawler permission file or a search-ranking guarantee/);assert.doesNotMatch(text,/localhost|YOUR_API_KEY|Bearer /);
});
test('R53 wildcard crawl policy covers search and AI crawlers without relaxing private path restrictions',()=>{
 const config=robots();assert.equal(config.rules.userAgent,'*');assert.equal(config.rules.allow,'/');assert.ok(config.rules.disallow.includes('/dashboard'));assert.ok(config.rules.disallow.includes('/api'));assert.deepEqual(config.sitemap,['https://app.emavanta.test/sitemap.xml','https://app.emavanta.test/blog-sitemap.xml']);
});

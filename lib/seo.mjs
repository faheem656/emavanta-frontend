import {resolveSiteOrigin} from './site-origin.mjs';
export const BRAND='Emavanta';
export const DEFAULT_DESCRIPTION='Human-paced email campaigns through your own sending accounts. Choose intervals, working windows and daily caps, with templates, verification and campaign feedback.';
export function pageMetadata({title,description=DEFAULT_DESCRIPTION,path='/',type='website'}){
 const base=resolveSiteOrigin();const fullTitle=title.includes('Emavanta')?title:`${title} — Emavanta`;
 return {title:fullTitle,description,alternates:{canonical:path},
  openGraph:{title:fullTitle,description,url:base+(path==='/'?'/':path),siteName:BRAND,type,locale:'en_US',images:[{url:'/opengraph-image',width:1200,height:630,alt:'Emavanta — human-paced campaigns with your own accounts'}]},
  twitter:{card:'summary_large_image',title:fullTitle,description,images:['/opengraph-image']}};
}
export const jsonLd=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
export function siteEntities(){
 const url=resolveSiteOrigin();return {'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':url+'/#organization',name:BRAND,url,logo:url+'/brand/r76/emavanta-lockup-light.png'},
  {'@type':'WebSite','@id':url+'/#website',name:BRAND,url,publisher:{'@id':url+'/#organization'},inLanguage:'en'}
 ]};
}
export function breadcrumbs(items){const base=resolveSiteOrigin();return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:base+path}))};}
export function softwareEntity(){const url=resolveSiteOrigin();return {'@context':'https://schema.org','@type':'SoftwareApplication',name:BRAND,url,applicationCategory:'BusinessApplication',operatingSystem:'Web browser',description:DEFAULT_DESCRIPTION,featureList:['Human-paced campaigns with controlled intervals and sending windows','Individual and bulk email verification','Campaign sending with customer-owned SMTP accounts','Visual and HTML email templates with image uploads','Sending schedules and daily caps','Campaign analytics with estimated delivery'],publisher:{'@id':url+'/#organization'}};}

// Structured entities describe visible editorial content; no ratings, invented authors or prices.
export function guideEntity(guide,reviewed,sources=[]){
 const base=resolveSiteOrigin(),url=base+'/guides/'+guide.slug;
 return {'@context':'https://schema.org','@type':'Article','@id':url+'#article',headline:guide.title,description:guide.description,abstract:guide.answer,mainEntityOfPage:{'@type':'WebPage','@id':url},url,inLanguage:'en',author:{'@type':'Organization',name:BRAND,'@id':base+'/#organization'},publisher:{'@id':base+'/#organization'},dateModified:reviewed,image:base+'/opengraph-image',isPartOf:{'@id':base+'/guides#collection'},citation:sources.map(s=>s.url),about:{'@type':'Thing',name:'Email campaign operations'}};
}
export function guideCollection(guides){
 const base=resolveSiteOrigin(),url=base+'/guides';
 return {'@context':'https://schema.org','@type':'CollectionPage','@id':url+'#collection',url,name:'Email campaign & verification guides',inLanguage:'en',isPartOf:{'@id':base+'/#website'},publisher:{'@id':base+'/#organization'},mainEntity:{'@type':'ItemList',numberOfItems:guides.length,itemListElement:guides.map((g,i)=>({'@type':'ListItem',position:i+1,url:base+'/guides/'+g.slug,name:g.title}))}};
}

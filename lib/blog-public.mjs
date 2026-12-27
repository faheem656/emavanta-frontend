import {resolveApiOrigin} from './api-origin.mjs';
// Server-side only call sites. Never forward cookies, bearer tokens or draft
// credentials. No Next fetch cache: publication status is checked every request.
export class BlogUnavailable extends Error{}
async function read(path){
 try{const response=await fetch(resolveApiOrigin()+'/api/v1/public/blog/'+path,{cache:'no-store',signal:AbortSignal.timeout(8000),headers:{accept:'application/json'}});if(response.status===404)return null;if(!response.ok)throw new BlogUnavailable();return await response.json();}catch{throw new BlogUnavailable('The journal is temporarily unavailable. Please try again shortly.');}
}
export async function readBlogList(page=1){return read('posts?'+new URLSearchParams({page:String(page),limit:'12'}));}
export async function readBlogPost(slug){if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>100)return null;return read('posts/'+encodeURIComponent(slug));}
export async function readBlogDiscovery(){return (await read('discovery'))?.items||[];}

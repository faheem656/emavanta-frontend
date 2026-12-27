import {redirect} from 'next/navigation';
// Compatibility for saved links/payment returns; there is one visible workspace page.
export default async function LegacyBilling({searchParams}){
 const values=await searchParams,query=new URLSearchParams();
 for(const [key,value] of Object.entries(values||{}))for(const item of Array.isArray(value)?value:[value])if(item!==undefined)query.append(key,String(item));
 redirect('/dashboard/subscriptions'+(query.size?'?'+query.toString():''));
}

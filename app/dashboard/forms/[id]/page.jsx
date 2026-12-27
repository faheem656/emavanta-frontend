import {redirect} from 'next/navigation';
export default async function FormDetail({params}){const {id}=await params;redirect('/dashboard/forms/'+encodeURIComponent(id)+'/edit');}

import FormEditor from '../../../../../components/FormEditor';
export default async function EditForm({params,searchParams}){
 const {id}=await params,query=await searchParams;
 return <FormEditor key={id} formId={id} initialTab={typeof query?.tab==='string'?query.tab:'content'}/>;
}

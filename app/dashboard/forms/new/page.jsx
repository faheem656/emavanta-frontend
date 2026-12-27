import FormEditor from '../../../../components/FormEditor';
export default async function NewForm({searchParams}){
 const query=await searchParams;
 return <FormEditor key={typeof query?.template==='string'?query.template:'blank'} templateId={typeof query?.template==='string'?query.template:null}/>;
}

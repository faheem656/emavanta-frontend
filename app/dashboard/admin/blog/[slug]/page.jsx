import BlogEditor from '../../../../../components/BlogEditor';
export default async function EditArticle({params}){const{slug}=await params;return <BlogEditor slug={slug}/>;}

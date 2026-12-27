import {skeletonForPath,SKELETON_LABELS} from '../lib/skeleton-routes.mjs';

const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
export const Bone=({w='100%',h=12,round=false,className=''})=><span aria-hidden="true" className={`skeleton-block ps-bone ${round?'ps-round':''} ${className}`} style={{width:w,height:h}}/>;
const Lines=({n=3})=><div className="ps-lines">{times(n,i=><Bone key={i} w={i===n-1?'66%':'94%'} h={9}/>)}</div>;
const Row=({children})=><div className="ps-row">{children}</div>;
const Grid=({n=2,children,className=''})=><div className={`ps-grid ps-grid-${n} ${className}`}>{children}</div>;
const Panel=({children,className=''})=><div className={`ps-panel ${className}`}>{children}</div>;
const Field=({wide=false})=><div className={`ps-field ${wide?'ps-wide':''}`}><Bone w="38%" h={9}/><Bone h={39}/></div>;
const Fields=({n=4})=><Grid n={2}>{times(n,i=><Field key={i}/>)}</Grid>;
const Buttons=({n=2})=><Row>{times(n,i=><Bone key={i} w={i?120:98} h={36}/>)}</Row>;
const Tabs=({n=4})=><div className="ps-tabs">{times(n,i=><Bone key={i} w={88} h={32}/>)}</div>;
const Kpis=({n=4})=><Grid n={n} className="ps-kpis">{times(n,i=><Panel key={i}><Row><Bone w={30} h={30} round/><Bone w={46} h={18}/></Row><Bone w="55%" h={9}/><Bone w="38%" h={28}/><Bone w="74%" h={8}/></Panel>)}</Grid>;
const Chart=({donut=false})=><Panel className="ps-chart"><Bone w="48%" h={15}/>{donut?<div className="ps-donut"/>:<div className="ps-chart-plot">{times(9,i=><Bone key={i} w="7%" h={35+(i*29)%115}/>)}</div>}<Lines n={1}/></Panel>;
export const SkeletonTable=({rows=5,columns=5})=><div className="ps-table" aria-hidden="true"><div className="ps-table-row ps-table-heading" style={{'--ps-cols':columns,'--ps-mobile-cols':Math.min(3,columns)}}>{times(columns,i=><Bone key={i} w="60%" h={9}/>)}</div>{times(rows,i=><div className="ps-table-row" key={i} style={{'--ps-cols':columns,'--ps-mobile-cols':Math.min(3,columns)}}>{times(columns,j=><Bone key={j} w={j?'68%':'90%'} h={11}/>)}</div>)}</div>;
const TablePanel=({rows=5,columns=5,toolbar=false})=><Panel>{toolbar&&<Toolbar/>}<SkeletonTable rows={rows} columns={columns}/></Panel>;
const Toolbar=()=> <Row><Bone w="42%" h={36}/><Bone w={105} h={36}/><Bone w={82} h={36}/></Row>;
const List=({n=4,preview=false})=><div className="ps-list">{times(n,i=><Panel key={i}>{preview&&<Bone h={110}/>}<Row><Bone w={32} h={32} round/><div className="ps-grow"><Bone w="62%" h={12}/><div className="ps-gap"/><Bone w="84%" h={8}/></div><Bone w={64} h={23}/></Row>{preview&&<Lines n={2}/>}</Panel>)}</div>;
const FormPanel=({n=4,large=false})=><Panel><Bone w="40%" h={16}/><Lines n={1}/><Fields n={n}/>{large&&<Bone h={150}/>}<Buttons/></Panel>;
const Hero=({center=false,image=false})=><div className={`ps-hero ${center?'ps-hero-center':''}`}><div><Bone w={130} h={18}/><Bone w="86%" h={44}/><Bone w="69%" h={44}/><Lines n={3}/><Buttons/></div>{image&&<Bone className="ps-hero-art" h={300}/>}</div>;
const Editor=()=> <><Panel><Row><Bone w="30%" h={36}/><Bone w="40%" h={36}/><Bone w={98} h={36}/></Row><Tabs n={5}/></Panel><div className="ps-editor"><Panel><Bone w="62%" h={13}/>{times(6,i=><Bone key={i} h={39}/>)}</Panel><Panel className="ps-paper"><Bone w="65%" h={24}/><Lines n={4}/><Bone h={155}/><Lines n={3}/><Bone w="38%" h={38}/></Panel><Panel><Bone w="58%" h={14}/><Bone h={250}/><Lines/></Panel></div><FormPanel n={4}/></>;
const Plan=()=> <Panel className="ps-plan"><Row><div className="ps-grow"><Bone w="34%" h={12}/><Bone w="48%" h={30}/></div><Bone w={80} h={25}/></Row><Grid n={3}>{times(3,i=><div key={i}><Bone w="60%" h={9}/><div className="ps-gap"/><Bone w="86%" h={16}/></div>)}</Grid><Lines n={1}/></Panel>;
const Workflow=()=> <><Panel><Row><Bone w="48%" h={36}/><Buttons/></Row></Panel><div className="ps-workflow"><Panel><Tabs n={2}/>{times(5,i=><Bone key={i} h={48}/>)}</Panel><div className="ps-workflow-canvas">{times(3,i=><div className="ps-node" key={i}><Panel><Row><Bone w={30} h={30} round/><Bone w="67%" h={13}/></Row><Lines n={2}/></Panel>{i<2&&<div className="ps-connector"/>}</div>)}</div><FormPanel n={4}/></div></>;

function Shape({kind}){
 switch(kind){
 case 'overview':return <><Kpis/><Panel><Bone w={175} h={17}/><Grid n={2}><div><Bone w="40%" h={30}/><Lines n={2}/></div><Grid n={3}>{times(6,i=><Bone key={i} h={55}/>)}</Grid></Grid></Panel><Grid n={3}><Chart/><Chart donut/><List n={3}/></Grid><Grid n={2}><Chart/><TablePanel rows={4} columns={3}/></Grid></>;
 case 'analytics':return <><Grid n={2}><Chart/><Chart donut/></Grid><TablePanel rows={6} columns={4}/></>;
 case 'campaign-detail':return <><Panel><Lines n={2}/></Panel><Panel><Bone w="30%" h={15}/><Lines/></Panel><Plan/><Panel><Bone w="35%" h={16}/><Bone h={10}/><Lines n={1}/></Panel><Grid n={2}><FormPanel n={2}/><FormPanel n={2}/></Grid><Kpis n={4}/><Grid n={2}><Chart/><TablePanel rows={4} columns={4}/></Grid></>;
 case 'campaign-list':return <><Panel className="ps-banner"><Bone w="45%" h={25}/><Lines n={2}/><Buttons/></Panel><Toolbar/><TablePanel rows={6} columns={7}/></>;
 case 'contacts':return <><Kpis n={3}/><div className="ps-contacts"><Panel><Bone w="55%" h={17}/><Bone h={35}/><List n={5}/></Panel><div className="ps-stack"><Toolbar/><Tabs n={5}/><TablePanel rows={7} columns={7}/></div></div></>;
 case 'accounts':return <><Panel><Tabs n={4}/><div className="ps-smart-connect"><Row><Bone w={42} h={42} round/><div className="ps-grow"><Bone w="40%" h={9}/><div className="ps-gap"/><Bone w="76%" h={23}/></div></Row><Lines n={2}/><div className="ps-smart-steps">{times(3,i=><Bone key={i} h={15}/>)}</div><Bone w={110} h={10}/><Row><Bone w="75%" h={44}/><Bone w={105} h={44}/></Row><Lines n={1}/></div></Panel><Panel><Bone w={165} h={18}/><SkeletonTable rows={4} columns={5}/></Panel></>;
 case 'billing':return <><Plan/><Kpis n={3}/><Tabs n={2}/><Grid n={4}>{times(4,i=><Panel key={i}><Bone w="60%" h={18}/><Bone w="65%" h={35}/><Lines n={5}/><Bone h={38}/></Panel>)}</Grid><TablePanel rows={4} columns={4}/></>;
 case 'subscriptions':return <><Plan/><Grid n={3}>{times(3,i=><Panel key={i}><Bone w="58%" h={14}/><Bone w="42%" h={27}/><Lines/><Bone h={8}/></Panel>)}</Grid><TablePanel rows={4} columns={5}/></>;
 case 'verification':return <><Kpis n={2}/><Panel><Bone w="45%" h={16}/><Lines n={1}/><Toolbar/></Panel><Tabs n={5}/><Grid n={3}>{times(6,i=><Panel key={i}><Bone w="68%" h={11}/><Bone w="38%" h={24}/></Panel>)}</Grid><Toolbar/><TablePanel rows={6} columns={6}/></>;
 case 'template-library':return <><Panel className="ps-banner"><Bone w="44%" h={26}/><Lines n={2}/><Buttons/></Panel><Toolbar/><Tabs n={3}/><Grid n={3}>{times(6,i=><Panel key={i}><Bone h={150}/><Bone w="70%" h={16}/><Lines n={2}/><Buttons n={1}/></Panel>)}</Grid></>;
 case 'template-chooser':return <><Grid n={2}>{times(2,i=><Panel key={i} className="ps-choice"><Bone w={50} h={50} round/><Bone w="58%" h={22}/><Lines/><Bone w={112} h={24}/></Panel>)}</Grid></>;
 case 'template-editor':return <Editor/>;
 case 'campaign-wizard':return <><Panel><Toolbar/></Panel><Tabs n={5}/><div className="ps-wizard"><FormPanel n={6} large/><Panel><Bone w="70%" h={18}/><Lines n={5}/><Bone h={130}/></Panel></div></>;
 case 'campaign-edit':return <><FormPanel n={4}/><Grid n={2}><FormPanel n={4}/><FormPanel n={2} large/></Grid><Panel><Lines n={2}/><Buttons/></Panel></>;
 case 'workflow-editor':return <Workflow/>;
 case 'automation-list':return <><Panel><Lines n={2}/></Panel><Tabs n={4}/><Toolbar/><List n={5}/></>;
 case 'form-editor':return <><Panel><Row><Bone w={120} h={18}/><Buttons/></Row></Panel><Tabs n={6}/><Grid n={2}><FormPanel n={4} large/><FormPanel n={3}/></Grid></>;
 case 'forms':return <><Panel className="ps-banner"><Bone w="50%" h={28}/><Lines/><Buttons/></Panel><div className="ps-forms"><Panel><Toolbar/><List n={4}/></Panel><Panel><Tabs n={3}/><Grid n={2}><FormPanel n={4}/><div className="ps-stack"><Bone h={175}/><Lines n={4}/></div></Grid></Panel></div></>;
 case 'crm':return <Grid n={4} className="ps-kanban">{times(4,i=><Panel key={i}><Row><Bone w="55%" h={17}/><Bone w={25} h={22}/></Row><List n={i%2?2:3}/></Panel>)}</Grid>;
 case 'imports':return <FormPanel n={0} large/>;
 case 'segments':return <><FormPanel n={3}/><TablePanel rows={5} columns={4}/></>;
 case 'consent':return <><FormPanel n={3}/><TablePanel rows={5} columns={5}/></>;
 case 'team':return <><Tabs n={3}/><FormPanel n={3}/><TablePanel rows={6} columns={5}/><TablePanel rows={3} columns={4}/></>;
 case 'security':return <><Kpis n={2}/><div className="ps-wizard"><TablePanel rows={4} columns={6}/><FormPanel n={3}/></div></>;
 case 'settings':return <Grid n={2}><div className="ps-stack"><FormPanel n={0}/><FormPanel n={4}/></div><div className="ps-stack"><FormPanel n={3}/><Panel><Bone w="54%" h={17}/><Lines n={4}/><Buttons/></Panel></div></Grid>;
 case 'deliverability':return <><Grid n={3}><Chart donut/><Panel><Bone w="45%" h={15}/><List n={3}/></Panel><Panel><Bone w="47%" h={15}/><Lines n={5}/><Buttons/></Panel></Grid><TablePanel rows={4} columns={5}/><Grid n={2}><Chart/><FormPanel n={2}/></Grid></>;
 case 'operations':return <><Kpis n={4}/><Tabs n={4}/><Grid n={2}><TablePanel rows={5} columns={4}/><Panel><Bone w="50%" h={14}/><List n={4}/></Panel></Grid><TablePanel rows={5} columns={5}/></>;
 case 'admin':return <><Tabs n={5}/><Kpis n={3}/><Grid n={3}>{times(3,i=><FormPanel key={i} n={2}/>)}</Grid><TablePanel rows={5} columns={5}/></>;
 case 'home':return <><Hero image/><Grid n={3}>{times(3,i=><FormPanel key={i} n={0}/>)}</Grid><Hero image/></>;
 case 'feature':return <><Hero center/><Panel><Bone h={145}/></Panel><Grid n={3}>{times(6,i=><Panel key={i}><Bone w={36} h={36}/><Bone w="65%" h={18}/><Lines n={4}/></Panel>)}</Grid></>;
 case 'features':return <><Hero center/><Grid n={3}>{times(9,i=><Panel key={i}><Bone w={42} h={42}/><Bone w="74%" h={20}/><Lines/></Panel>)}</Grid></>;
 case 'pricing':return <><Hero center/><Tabs n={2}/><Grid n={4}>{times(4,i=><Panel key={i}><Bone w="60%" h={18}/><Bone w="54%" h={38}/><Lines n={6}/><Bone h={42}/></Panel>)}</Grid><TablePanel rows={6} columns={5}/></>;
 case 'guide-hub':return <><Hero/><Grid n={3}>{times(3,i=><Panel key={i}><Bone w="88%" h={28}/><Lines n={6}/><Buttons n={1}/></Panel>)}</Grid></>;
 case 'guide':return <div className="ps-article"><Bone w={160} h={13}/><Bone w="95%" h={37}/><Bone w="70%" h={37}/><Bone w="48%" h={12}/><Panel><Lines n={4}/></Panel><Panel><Lines n={5}/></Panel>{times(3,i=><section className="ps-stack" key={i}><Bone w="75%" h={23}/><Lines n={6}/></section>)}</div>;
 case 'legal':return <><Hero/><div className="ps-article">{times(4,i=><Panel key={i}><Bone w="55%" h={20}/><Lines n={5}/></Panel>)}</div></>;
 case 'about':return <><Hero/><Grid n={2}><Panel><Lines n={8}/></Panel><Panel><Lines n={8}/></Panel></Grid><Grid n={3}>{times(3,i=><FormPanel key={i} n={0}/>)}</Grid></>;
 case 'contact':return <><Hero/><Grid n={2}><Panel><List n={3}/></Panel><FormPanel n={4} large/></Grid></>;
 case 'status':return <><Hero center/><Panel><Row><Bone w={22} h={22} round/><Bone w="55%" h={20}/></Row><List n={4}/></Panel></>;
 case 'changelog':return <><Hero/>{times(3,i=><Panel key={i}><Bone w={100} h={18}/><Bone w="58%" h={23}/><Lines n={5}/></Panel>)}</>;
 case 'signin':case 'signup':return <div className="ps-auth"><div className="ps-auth-story"><Bone w={148} h={30}/><Bone w="78%" h={38}/><Lines n={4}/><Bone h={180}/></div><Panel><Bone w={130} h={28}/><Bone w="72%" h={27}/><Fields n={kind==='signup'?6:2}/><Bone h={42}/><Lines n={2}/></Panel></div>;
 case 'forgot-password':case 'reset-password':case 'verify-email':return <div className="ps-auth-compact"><Panel><Bone w={140} h={30}/><Bone w="80%" h={27}/><Lines n={2}/><Fields n={kind==='reset-password'?2:1}/><Bone h={42}/></Panel></div>;
 case 'invite':return <div className="iv-loading"><div className="iv-loading-story"><Bone w={160} h={36}/><Bone w="85%" h={48}/><Bone w="75%" h={48}/><Lines n={3}/><Bone h={210}/></div><div className="iv-loading-card ps-stack"><Bone w={56} h={56}/><Bone w="85%" h={32}/><Lines n={2}/><Field/><Field/><Bone h={52}/></div></div>;
 case 'hosted-form':return <div className="ps-auth-compact"><FormPanel n={3}/></div>;
 default:return <FormPanel n={4}/>;
 }
}
export default function PageSkeleton({kind,path,showHeader=true,embedded=false}){
 kind=kind||skeletonForPath(path);const label=SKELETON_LABELS[kind]||'Page';
 const isPublic=['home','features','feature','pricing','about','contact','status','changelog','guide-hub','guide','legal'].includes(kind);
 const auth=['signin','signup','forgot-password','reset-password','verify-email','invite','hosted-form'].includes(kind);
 return <div className={`page-skeleton ps-root ps-${kind} ${isPublic?'ps-public container':''} ${auth?'ps-auth-root':''} ${embedded?'ps-embedded':''}`} role="status" aria-label={`Loading ${label}`} aria-busy="true" data-skeleton={kind}>
  <span className="ps-sr-only">Loading {label}…</span>
  <div className="ps-loading-caption" aria-hidden="true"><i/> Loading {label.toLowerCase()}…</div>
  <div aria-hidden="true" className="ps-stack">
   {showHeader&&!isPublic&&!auth&&!embedded&&<div className="ps-head"><div className="ps-stack"><Bone w={190} h={25}/><Bone w={300} h={10}/></div><Buttons/></div>}
   <Shape kind={kind}/>
  </div>
 </div>;
}

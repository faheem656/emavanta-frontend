import Link from 'next/link';
import {guides} from '../../../lib/guides.mjs';
import {pageMetadata,breadcrumbs,guideCollection} from '../../../lib/seo.mjs';
import StructuredData from '../../../components/StructuredData';
export const metadata=pageMetadata({title:'Email campaign & verification guides',description:'Practical guides to SMTP email campaigns, bulk email verification, bounce tracking and campaign metrics. Clear definitions without delivery guarantees.',path:'/guides'});
export default function Guides(){return <main className="container guide-hub">
 <StructuredData data={breadcrumbs([['Home','/'],['Guides','/guides']])}/>
 <StructuredData data={guideCollection(guides)}/>
 <div className="section-tag">EMAVANTA GUIDES</div><h1>Email workflows, explained clearly.</h1>
 <p className="lead">Use your own sending accounts with a clearer understanding of verification, campaign pacing and delivery feedback.</p>
 <div className="guide-grid">{guides.map(g=><article className="card2" key={g.slug}><h2><Link href={'/guides/'+g.slug}>{g.title}</Link></h2><p>{g.answer}</p><Link className="btn secondary sm" href={'/guides/'+g.slug}>Read the guide →</Link></article>)}</div>
 <section className="section"><h2>Explore the product behind the workflow</h2><p>These guides describe Emavanta’s workflows and measurement definitions. Feature availability and workspace limits are shown on the product and pricing pages.</p><div className="row"><Link className="btn" href="/features">Explore features</Link><Link className="btn secondary" href="/pricing">See plans and verification credits</Link></div></section>
 </main>;}

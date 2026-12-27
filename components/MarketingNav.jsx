'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
const groups=[
 {key:'product',label:'Product',intro:'The tools. The flow. The whole picture.',links:[
  ['/features/campaigns','Human-paced sending','Our flagship: your rhythm, your rules.','01'],
  ['/features/outreach','Personalized outreach','Thoughtful content. Deliberate cadence.','02'],
  ['/features/verification','Email verification','Check the audience before you send.','03'],
  ['/features/templates','Templates','Bring your message to life.','04'],
  ['/features/automation','Automation','Prepare the next step.','05'],
  ['/features/analytics','Analytics','Understand the activity you record.','06'],
  ['/features/deliverability','Sending health','Feedback, limits and clear boundaries.','07'],
  ['/features/agency','For agency teams','Keep client work considered.','08']]},
 {key:'resources',label:'Resources',intro:'A little clarity goes a long way.',links:[['/blog','Journal','Ideas worth opening.','01'],['/guides','Field guides','Practical answers, clearly explained.','02']]},
 {key:'company',label:'Company',intro:'Get to know the people behind the product.',links:[['/about','About Emavanta','What we are building, and why.','01'],['/contact','Contact','Let’s start a conversation.','02']]}
];
function NavChevron(){return <svg className="nav-disclosure-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;}
export default function MarketingNav(){
 const path=usePathname(),[open,setOpen]=useState(false),[dropdown,setDropdown]=useState(''),[sheetGroup,setSheetGroup]=useState('product'),toggle=useRef(null),header=useRef(null),sheet=useRef(null),triggers=useRef({});
 const close=()=>{setOpen(false);setDropdown('');};
 useEffect(close,[path]);
 useEffect(()=>{const media=window.matchMedia('(min-width:1051px)'),change=()=>{setOpen(false);setDropdown('');};media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
 useEffect(()=>{
  if(!dropdown)return;
  const outside=e=>{if(!header.current?.contains(e.target))setDropdown('');};
  const key=e=>{if(e.key==='Escape'){setDropdown('');triggers.current[dropdown]?.focus();}};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);};
 },[dropdown]);
 useEffect(()=>{
  if(!open)return;
  const y=window.scrollY,body=document.body,root=document.documentElement,previous={position:body.style.position,top:body.style.top,left:body.style.left,right:body.style.right,width:body.style.width,overflow:body.style.overflow,rootOverflow:root.style.overflow,scrollBehavior:root.style.scrollBehavior};
  const siblings=[...header.current.parentElement.children].filter(el=>el!==header.current&&!['SCRIPT','STYLE'].includes(el.tagName)).map(el=>({el,inert:el.inert}));siblings.forEach(({el})=>el.inert=true);
  Object.assign(body.style,{position:'fixed',top:`-${y}px`,left:'0',right:'0',width:'100%',overflow:'hidden'});root.style.overflow='hidden';
  sheet.current?.querySelector('button,summary,a')?.focus({preventScroll:true});
  const onKey=e=>{
   if(e.key==='Escape'){setOpen(false);toggle.current?.focus({preventScroll:true});return;}
   if(e.key!=='Tab')return;
   const focusable=[...sheet.current.querySelectorAll('a[href],button,summary')].filter(el=>el&&el.getClientRects().length),first=focusable[0],last=focusable.at(-1);
   if(e.shiftKey&&(document.activeElement===first||!focusable.includes(document.activeElement))){e.preventDefault();last?.focus();}
   else if(!e.shiftKey&&(document.activeElement===last||!focusable.includes(document.activeElement))){e.preventDefault();first?.focus();}
  };
  window.addEventListener('keydown',onKey);
  return()=>{window.removeEventListener('keydown',onKey);siblings.forEach(({el,inert})=>el.inert=inert);Object.assign(body.style,{position:previous.position,top:previous.top,left:previous.left,right:previous.right,width:previous.width,overflow:previous.overflow});root.style.overflow=previous.rootOverflow;root.style.scrollBehavior='auto';window.scrollTo(0,y);root.style.scrollBehavior=previous.scrollBehavior;};
 },[open]);
 const current=href=>path===href?'page':undefined;
 return <header className="marketing-header r74-header" ref={header} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setDropdown('');}}>
  <nav className="nav" aria-label="Main navigation">
   <Link href="/" className="logo" aria-label="Emavanta home" onClick={close}><img className="logo-wordmark" src="/brand/r76/emavanta-lockup-light.svg" alt="Emavanta" width="184" height="37"/></Link>
   <div className="nav-links">
    <button ref={el=>triggers.current.product=el} className="nav-disclosure" aria-expanded={dropdown==='product'} aria-controls="nav-product-panel" onClick={()=>setDropdown(v=>v==='product'?'':'product')}>Product <NavChevron/></button>
    <Link href="/pricing" aria-current={current('/pricing')} onClick={close}>Pricing</Link>
    {groups.slice(1).map(g=><button key={g.key} ref={el=>triggers.current[g.key]=el} className="nav-disclosure" aria-expanded={dropdown===g.key} aria-controls={'nav-'+g.key+'-panel'} onClick={()=>setDropdown(v=>v===g.key?'':g.key)}>{g.label} <NavChevron/></button>)}
   </div>
   <div className="nav-cta"><Link href="/signin" className="btn secondary">Sign in</Link><Link href="/signup" className="btn">Start free <span aria-hidden="true">↗</span></Link></div>
   <button ref={toggle} type="button" className="nav-burger" aria-expanded={open} aria-controls="mkt-menu" aria-label={open?'Close menu':'Open menu'} onClick={()=>{setDropdown('');setOpen(v=>!v);}}><span className={'nav-burger-bars'+(open?' is-open':'')} aria-hidden="true"><i/><i/><i/></span></button>
  </nav>
  {groups.map(activeGroup=><div key={activeGroup.key} hidden={dropdown!==activeGroup.key} id={'nav-'+activeGroup.key+'-panel'} className={'nav-dropdown nav-dropdown-'+activeGroup.key} aria-label={activeGroup.label+' links'}>
   <aside><span>EXPLORE / {activeGroup.label.toUpperCase()}</span><h2>{activeGroup.intro}</h2><Link href="/features" onClick={close}>Explore the platform <span aria-hidden="true">↗</span></Link></aside>
   <div className="nav-dropdown-links">{activeGroup.links.map(([href,label,description,number])=><Link key={href} href={href} aria-current={current(href)} onClick={close}><span className="nav-link-number" aria-hidden="true">{number}</span><span><b>{label}</b><small>{description}</small></span><span className="nav-link-arrow" aria-hidden="true">↗</span></Link>)}</div>
  </div>)}
  <div className="nav-scrim" hidden={!open} onClick={()=>{close();toggle.current?.focus({preventScroll:true});}} aria-hidden="true"/>
  <div ref={sheet} id="mkt-menu" className={'nav-sheet'+(open?' is-open':'')} hidden={!open} role="dialog" aria-modal="true" aria-label="Explore Emavanta">
   <div className="nav-sheet-inner"><div className="nav-sheet-topline"><span>EXPLORE EMAVANTA</span><button type="button" aria-label="Close navigation" onClick={()=>{close();toggle.current?.focus({preventScroll:true});}}>Close <span aria-hidden="true">×</span></button></div><div className="nav-sheet-intro"><span>A WORKSPACE FOR WHAT’S NEXT</span><b>A clearer way<br/>to connect.</b><p>Your ideas, your audience, your next great email.</p></div>
   <nav className="nav-sheet-groups" aria-label="Mobile navigation">
    {groups.map(g=><details key={g.key} open={sheetGroup===g.key}><summary aria-expanded={sheetGroup===g.key} aria-controls={'nav-sheet-'+g.key} onClick={e=>{e.preventDefault();setSheetGroup(v=>v===g.key?'':g.key);}}>{g.label}<span className="nav-sheet-caret" aria-hidden="true"><NavChevron/></span></summary><div id={'nav-sheet-'+g.key} className="nav-sheet-links">{g.links.map(([href,label])=><Link key={href} href={href} className={path===href?'is-active':undefined} aria-current={current(href)} onClick={close}><span>{label}</span><span aria-hidden="true">↗</span></Link>)}</div></details>)}
    <Link className="nav-sheet-pricing" href="/pricing" aria-current={current('/pricing')} onClick={close}>Pricing <span aria-hidden="true">↗</span></Link>
   </nav>
   <div className="nav-sheet-cta"><Link href="/signup" className="btn" onClick={close}>Create your workspace <span aria-hidden="true">↗</span></Link><Link href="/signin" className="btn secondary" onClick={close}>Sign in</Link><small>YOUR MAILBOX. YOUR PACE. YOUR NEXT CHAPTER.</small></div></div>
  </div>
 </header>;
}

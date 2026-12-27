'use client';
import {FORM_THEMES,normaliseAppearance} from '../lib/form-design.mjs';
export default function FormDesignPanel({value,onChange,whiteLabel}){
 const a=normaliseAppearance(value),set=(k,v)=>onChange({...a,[k]:v});
 return <section className="fs-design" aria-label="Form design controls"><div className="fs-section-heading"><span>02 / DESIGN STUDIO</span><h3>Your brand. Every detail.</h3><p>Choose a starting look, then refine it. Preview and published forms use the same renderer.</p></div>
  <div className="fs-themes" role="group" aria-label="Form themes">{FORM_THEMES.map(t=><button type="button" key={t.name} onClick={()=>onChange({...t.values,logoUrl:a.logoUrl,footerText:a.footerText})} style={{'--theme-bg':t.values.background,'--theme-accent':t.values.accent,'--theme-text':t.values.text}}><span aria-hidden="true"><i/><i/><b/></span>{t.name}</button>)}</div>
  <details open className="fs-control-group"><summary>Colours & typography</summary><div className="fs-controls">
   {[['accent','Accent / button'],['buttonText','Button text'],['surface','Form background'],['background','Page background'],['text','Heading / labels'],['muted','Secondary text'],['inputBackground','Input background'],['inputBorder','Borders']].map(([key,label])=><label className="fs-color" key={key}><span>{label}</span><input type="color" aria-label={label} value={a[key]} onChange={e=>set(key,e.target.value)}/><code>{a[key]}</code></label>)}
   <label>Font family<select value={a.font} onChange={e=>set('font',e.target.value)}><option value="system">Modern sans serif</option><option value="serif">Editorial serif</option><option value="mono">Technical mono</option></select></label>
   <label>Text size · {a.fontSize}px<input type="range" min="12" max="20" value={a.fontSize} onChange={e=>set('fontSize',+e.target.value)}/></label>
  </div></details>
  <details className="fs-control-group"><summary>Layout & spacing</summary><div className="fs-controls">
   <label>Layout<select value={a.layout} onChange={e=>set('layout',e.target.value)}><option value="card">Bordered card</option><option value="inline">Borderless inline</option></select></label>
   <label>Field columns<select value={a.columns} onChange={e=>set('columns',+e.target.value)}><option value="1">One column</option><option value="2">Two columns (stacks on mobile)</option></select></label>
   <label>Header alignment<select value={a.align} onChange={e=>set('align',e.target.value)}><option value="left">Left</option><option value="center">Centred</option></select></label>
   <label>Shadow<select value={a.shadow} onChange={e=>set('shadow',e.target.value)}><option value="none">None</option><option value="soft">Soft</option><option value="bold">Elevated</option></select></label>
   {[['maxWidth','Maximum width',280,1000],['padding','Inner padding',12,60],['gap','Field spacing',8,32],['radius','Card corners',0,32],['inputRadius','Input corners',0,24]].map(([key,label,min,max])=><label key={key}>{label} · {a[key]}px<input type="range" min={min} max={max} value={a[key]} onChange={e=>set(key,+e.target.value)}/></label>)}
  </div></details>
  <details className="fs-control-group"><summary>Button & brand details</summary><div className="fs-controls">
   <label>Button style<select value={a.buttonStyle} onChange={e=>set('buttonStyle',e.target.value)}><option value="solid">Solid</option><option value="gradient">Gradient</option><option value="outline">Outline</option></select></label>
   <label>Button width<select value={a.buttonWidth} onChange={e=>set('buttonWidth',e.target.value)}><option value="full">Full width</option><option value="auto">Fit content</option></select></label>
   <label className="fs-wide">Your logo URL<input type="url" value={value?.logoUrl||''} onChange={e=>onChange({...a,logoUrl:e.target.value})} placeholder="https://your-site.com/logo.png"/><small>Use a public image you own. External images contact the image host.</small></label>
   <label className="fs-wide">Footer / privacy note<textarea value={a.footerText} onChange={e=>set('footerText',e.target.value)} maxLength={240} rows={2}/><small>Leave blank to remove your footer note.</small></label>
  </div></details>
  <div className={`fs-branding ${whiteLabel?'unlocked':''}`}><b>{whiteLabel?'White-label included':'Standard branding'}</b><p>{whiteLabel?'Visual Emavanta attribution is removed from hosted pages and generated embed code. Your logo and style stay front and centre.':'This workspace shows “Powered by Emavanta”. Growth, Scale and Business plans include visual white-label forms.'}</p><small>Embedding keeps visitors on your page. The service URL remains visible in page source/network tools; custom-domain hosting is not included.</small></div>
 </section>;
}

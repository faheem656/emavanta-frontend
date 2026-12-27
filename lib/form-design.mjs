// Safe, portable form design contract. Mirrored byte-for-byte by the backend.
export const FORM_FONTS={system:'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',serif:'Georgia, "Times New Roman", serif',mono:'ui-monospace, SFMono-Regular, Consolas, monospace'};
export const FORM_DEFAULTS=Object.freeze({accent:'#2563eb',background:'#f3f6fb',surface:'#ffffff',text:'#172a48',muted:'#607089',inputBackground:'#ffffff',inputBorder:'#cbd5e1',buttonText:'#ffffff',layout:'card',font:'system',radius:16,inputRadius:10,padding:28,gap:16,maxWidth:560,fontSize:14,columns:1,align:'left',shadow:'soft',buttonStyle:'solid',buttonWidth:'full',logoUrl:'',footerText:'No spam. Unsubscribe any time.'});
const color=(v,d)=>/^#[a-f0-9]{6}$/i.test(String(v||''))?String(v):d;
const num=(v,d,min,max)=>v!==''&&v!==null&&Number.isFinite(Number(v))?Math.min(max,Math.max(min,Math.round(Number(v)))):d;
const choice=(v,values,d)=>values.includes(v)?v:d;
export function safeFormUrl(value){try{const u=new URL(String(value||''));return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href.slice(0,1000):'';}catch{return '';}}
export function normaliseAppearance(input={}){
 const a=input&&typeof input==='object'?input:{},d=FORM_DEFAULTS,out={};
 for(const k of ['accent','background','surface','text','muted','inputBackground','inputBorder','buttonText'])out[k]=color(a[k],d[k]);
 for(const [k,min,max] of [['radius',0,32],['inputRadius',0,24],['padding',12,60],['gap',8,32],['maxWidth',280,1000],['fontSize',12,20]])out[k]=num(a[k],d[k],min,max);
 out.layout=choice(a.layout,['card','inline'],d.layout);out.font=choice(a.font,Object.keys(FORM_FONTS),d.font);out.columns=num(a.columns,d.columns,1,2);out.align=choice(a.align,['left','center'],d.align);out.shadow=choice(a.shadow,['none','soft','bold'],d.shadow);out.buttonStyle=choice(a.buttonStyle,['solid','gradient','outline'],d.buttonStyle);out.buttonWidth=choice(a.buttonWidth,['full','auto'],d.buttonWidth);out.logoUrl=safeFormUrl(a.logoUrl);out.footerText=String(a.footerText??d.footerText).slice(0,240);return out;
}
export function formStyle(input){const a=normaliseAppearance(input);return {'--hf-accent':a.accent,'--hf-background':a.background,'--hf-surface':a.surface,'--hf-text':a.text,'--hf-muted':a.muted,'--hf-input-bg':a.inputBackground,'--hf-input-border':a.inputBorder,'--hf-button-text':a.buttonText,'--hf-radius':a.radius+'px','--hf-input-radius':a.inputRadius+'px','--hf-padding':a.padding+'px','--hf-gap':a.gap+'px','--hf-width':a.maxWidth+'px','--hf-font-size':a.fontSize+'px','--hf-font':FORM_FONTS[a.font],'--hf-columns':a.columns,'--hf-align':a.align,'--hf-shadow':a.shadow==='none'?'none':a.shadow==='bold'?'0 24px 64px #172a4829':'0 12px 36px #172a4812'};}
export const FORM_THEMES=[
 {name:'Studio',values:{...FORM_DEFAULTS}},
 {name:'Midnight',values:{...FORM_DEFAULTS,accent:'#a5b4fc',background:'#0f172a',surface:'#172137',text:'#f1f5f9',muted:'#b5c1d5',inputBackground:'#111b30',inputBorder:'#475569',buttonText:'#121a30',radius:24}},
 {name:'Botanical',values:{...FORM_DEFAULTS,accent:'#166534',background:'#f0f7ed',surface:'#ffffff',text:'#183c2b',muted:'#536b5b',inputBorder:'#bccfbe',font:'serif',radius:8}},
 {name:'Editorial',values:{...FORM_DEFAULTS,accent:'#111827',background:'#faf9f6',surface:'#faf9f6',text:'#111827',muted:'#596172',inputBorder:'#b4b8c0',font:'serif',radius:0,inputRadius:0,shadow:'none',buttonWidth:'auto'}},
 {name:'Sunrise',values:{...FORM_DEFAULTS,accent:'#b45309',background:'#fff7ed',surface:'#fffcf7',text:'#422006',muted:'#795740',inputBorder:'#dfc7ab',radius:24,buttonStyle:'gradient'}}
];

import {ImageResponse} from 'next/og';
import {brandGeometry as brand} from '../lib/brand-r76.mjs';
export const alt='Emavanta — human-paced campaigns with your own sending accounts';
export const size={width:1200,height:630};
export const contentType='image/png';
export default function Image(){return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',justifyContent:'space-between',padding:70,background:'linear-gradient(120deg,#101e22,#243432)',color:'white',fontFamily:'sans-serif'}}>
 <div style={{display:'flex',alignItems:'center',fontSize:34,fontWeight:700,letterSpacing:-1}}><svg width="278" height="57" viewBox={`0 0 ${brand.width} ${brand.height}`}><path fill="#B79B60" fillRule="evenodd" d={brand.goldPath}/><path fill="#FAF9F5" fillRule="evenodd" d={brand.wordmarkPath}/></svg><span style={{marginLeft:28,fontSize:18,color:'#d9c498'}}>YOUR ACCOUNTS. YOUR SENDING.</span></div>
 <div style={{display:'flex',flexDirection:'column',gap:22}}><div style={{display:'flex',flexDirection:'column',fontSize:72,fontWeight:700,lineHeight:1.06,maxWidth:1020}}><span>Every email.</span><span>A more human pace.</span></div><div style={{fontSize:26,color:'#d2d9d5'}}>Controlled intervals · Sending windows · Daily limits</div></div>
 <div style={{display:'flex',fontSize:22,color:'#d9c498'}}>Built around the sending accounts you control.</div>
 </div>,size);}

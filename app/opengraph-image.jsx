import {ImageResponse} from 'next/og';
export const alt='Emavanta — email verification and campaigns with your own sending accounts';
export const size={width:1200,height:630};
export const contentType='image/png';
export default function Image(){return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',justifyContent:'space-between',padding:70,background:'linear-gradient(120deg,#101c36,#272358)',color:'white',fontFamily:'sans-serif'}}>
 <div style={{display:'flex',alignItems:'center',fontSize:34,fontWeight:700,letterSpacing:-1}}>EMAVANTA<span style={{marginLeft:22,fontSize:18,color:'#c4c2ff'}}>YOUR ACCOUNTS. YOUR SENDING.</span></div>
 <div style={{display:'flex',flexDirection:'column',gap:22}}><div style={{display:'flex',flexDirection:'column',fontSize:72,fontWeight:700,lineHeight:1.06,maxWidth:1020}}><span>Know your list.</span><span>Own your campaigns.</span></div><div style={{fontSize:26,color:'#d2d9f3'}}>Email verification · Personalized campaigns · Clear analytics</div></div>
 <div style={{display:'flex',fontSize:22,color:'#aca5ff'}}>Built around the sending accounts you control.</div>
 </div>,size);}

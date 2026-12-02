import {pageMetadata,DEFAULT_DESCRIPTION} from '../lib/seo.mjs';
import { resolveSiteOrigin } from '../lib/site-origin.mjs';
import './globals.css';
import '../styles/design.css';
import '../styles/overhaul.css';
import '../styles/responsive.css';
export const metadata = {
  ...pageMetadata({title:'Email Verification & SMTP Campaign Software — Emavanta'}),
  metadataBase:new URL(resolveSiteOrigin()),applicationName:'Emavanta',
  verification:{...(process.env.GOOGLE_SITE_VERIFICATION?{google:process.env.GOOGLE_SITE_VERIFICATION}:{}),
    ...(process.env.BING_SITE_VERIFICATION?{other:{'msvalidate.01':process.env.BING_SITE_VERIFICATION}}:{})},
  robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}}
};
export default function RootLayout({ children }) {
  return <html lang="en"><body suppressHydrationWarning>{children}</body></html>;
}

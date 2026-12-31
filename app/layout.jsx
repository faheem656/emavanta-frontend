import {pageMetadata,DEFAULT_DESCRIPTION} from '../lib/seo.mjs';
import { resolveSiteOrigin } from '../lib/site-origin.mjs';
import './globals.css';
import '../styles/design.css';
import '../styles/overhaul.css';
import '../styles/responsive.css';
import '../styles/loading.css';
import '../styles/form-surface.css';
import '../styles/forms-studio.css';
import '../styles/workspace-polish.css';
import '../styles/r73-audience-editorial.css';
import '../styles/r74-campaign-workspace.css';
import '../styles/r75-luxury.css';
import '../styles/r76-brand.css';
import '../styles/r77-navigation.css';
import '../styles/r78-editorial.css';
import '../styles/r79-responsive.css';
import '../styles/r80-copies-footer.css';
export const metadata = {
  ...pageMetadata({title:'Human-Paced Email Campaigns, on Your Terms — Emavanta'}),
  metadataBase:new URL(resolveSiteOrigin()),applicationName:'Emavanta',
  icons:{icon:[{url:'/favicon.ico',sizes:'16x16 32x32 48x48 64x64',type:'image/x-icon'}],shortcut:'/favicon.ico'},
  verification:{...(process.env.GOOGLE_SITE_VERIFICATION?{google:process.env.GOOGLE_SITE_VERIFICATION}:{}),
    ...(process.env.BING_SITE_VERIFICATION?{other:{'msvalidate.01':process.env.BING_SITE_VERIFICATION}}:{})},
  robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}}
};
export default function RootLayout({ children }) {
  return <html lang="en"><body className="premium-r75" suppressHydrationWarning>{children}</body></html>;
}

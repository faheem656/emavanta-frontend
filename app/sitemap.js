import {guides,GUIDE_REVIEWED} from '../lib/guides.mjs';
import { resolveSiteOrigin } from '../lib/site-origin.mjs';
const paths = ['', '/blog', '/features', '/features/verification', '/features/agency', '/features/analytics', '/features/automation', '/features/campaigns', '/features/deliverability', '/features/outreach', '/features/templates', '/pricing', '/about', '/contact', '/status', '/changelog', '/legal/privacy', '/legal/terms', '/legal/cookies'];
export default function sitemap() {
  const base = resolveSiteOrigin();
  return [...paths,'/guides',...guides.map(g=>'/guides/'+g.slug)].map(path=>({url:`${base}${path||'/'}`,...(path.startsWith('/guides/')?{lastModified:GUIDE_REVIEWED}:{})}));
}

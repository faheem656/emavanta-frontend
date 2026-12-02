import StructuredData from '../../components/StructuredData';
import {siteEntities} from '../../lib/seo.mjs';
import MarketingLayout from '../../components/MarketingLayout';
export default function SiteLayout({ children }){ return <MarketingLayout><StructuredData data={siteEntities()}/>{children}</MarketingLayout>; }

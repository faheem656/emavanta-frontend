import '../styles/marketing.css';
import '../styles/r74-marketing.css';
import '../styles/r75-luxury.css';
import '../styles/r76-brand.css';
import '../styles/r77-navigation.css';
import '../styles/r78-editorial.css';
import MarketingNav from './MarketingNav';
import MarketingFooter from './MarketingFooter';
export default function MarketingLayout({ children }){
  return <div className="mkt"><a className="skip-link" href="#site-content">Skip to content</a><MarketingNav /><div id="site-content" tabIndex={-1}>{children}</div><MarketingFooter /></div>;
}

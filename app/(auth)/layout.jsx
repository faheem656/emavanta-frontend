import '../../styles/marketing.css';
import '../../styles/r75-luxury.css';
import '../../styles/r76-brand.css';
import '../../styles/r77-navigation.css';
import '../../styles/r78-editorial.css';
import '../../styles/r79-responsive.css';
import AuthGuestGate from '../../components/AuthGuestGate';

/**
 * Auth pages live outside the marketing chrome: no nav bar, no footer — the split screen
 * fills the viewport, which is what makes sign in / sign up feel like a product surface.
 */
export const metadata = { robots: { index: false, follow: false } };
export default function AuthLayout({ children }) {
  return <div className="mkt au-root"><AuthGuestGate>{children}</AuthGuestGate></div>;
}

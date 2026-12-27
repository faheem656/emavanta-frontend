# R77 — automatic loader, exclusive navigation and themed scrolling

R77 builds on R76 and preserves its selected luxury logo and application behavior except for the navigation/loader UI changes requested here. This note supersedes R76's description of manual reduced-motion loader controls.

## Automatic session loader
- Removed the Animate loader / Pause animation control, its component state and preference listener, and obsolete motion-control styles.
- The main ring animates automatically while session checking is actually pending. No click, local preference toggle, JavaScript timer or artificial delay is required.
- Normal motion: existing 0.95-second main rotation and 12-second reverse accent ring.
- System reduced-motion preference: one slow automatic 6-second ring, stationary secondary ring, no moving progress sweep or pulsing dots. There is still no start/stop button.
- Requested title, explanatory text, live-status/busy semantics and genuine session checking are retained. A visual separator gives Checking your session and Protected access breathing room.
- Actual errors stop showing the checking rings and retain Try again / Back to sign in. These are recovery actions, not animation controls.
- API/session-gate implementation is unchanged. Successful checking opens the workspace immediately; the loader is not held for an animation cycle.

## Dashboard navigation
The sidebar uses one open-group key rather than independent booleans. Opening Campaigns, Audience, Deliverability, Insights or Workspace closes the previous group. Clicking the open heading closes it; zero or one group can be expanded.

The selection is remembered in the existing `emavanta_nav_open` localStorage preference using a versioned single-key value. Old multi-open boolean preferences resolve to at most one valid group. Invalid/blocked preferences fall back safely; no database migration is needed. A deep route opens the group containing the active page so its link remains discoverable. Overview can retain a chosen group or an all-closed preference.

Collapsed desktop icon navigation, the mobile drawer, all destinations and owner-only link filtering are preserved. Group buttons now expose aria-controls pointing to their link containers. Escape/focus and mobile scrolling cleanup remain intact.

## Public navigation
Desktop Product / Resources / Company disclosures now use a proper SVG chevron that rotates 180 degrees from the actual aria-expanded state and returns when closed. Only one desktop menu opens, as before. Mobile sheet summaries use matching rotating chevrons and a single controlled open section. Native summary keyboard activation remains available. Reduced-motion preference removes transition animation while still showing the correct open/closed direction.

## Native luxury scrollbars
The shared final stylesheet themes native vertical/horizontal scrollbars in champagne and ivory, with a midnight track for sidebar navigation. Standards-based scrollbar-color/scrollbar-width support is supplemented by rounded WebKit thumb/track/hover/corner styles. The browser/OS retains control of exact thickness, visibility and overlay behavior. No fake scrollbar, wheel handler, scroll hijacking, forced smooth scrolling, hidden scrollbar or external library is added.

## Validation
- 172 frontend tests passed, 0 failed.
- Production frontend build passed.
- Production browser: 25 public pages + 6 auth routes / 161 responsive checks.
- Authenticated workspace: 31 routes / 155 responsive checks; 267 existing encrypted API exchanges; no launches, purchases or provider sends.
- 21 targeted browser interaction checks: real session-gate loader running in normal and reduced motion, no checking-state buttons, no private workspace shown during the held response, exclusive sidebar and persistence, legacy preference restore, active deep-route group, collapsed/mobile navigation, public desktop/mobile arrows and keyboard, computed light/dark native scrollbar styles.
- Loader observed at 320/390/768/1440px. The targeted harness deliberately held a local API response solely to observe loading; that test delay is not in the application.
- No uncaught browser errors in these suites. Discovery/legacy redirects also passed.

Backend source, dependency manifests/lockfiles, browser transport, encryption, campaign/workflow behavior, billing and auth/session gating are unchanged from R76. Backend tests were not rerun for this UI-only release; backend preservation is verified byte-for-byte. Local disposable Mongo fixtures with workers disabled only; no customer DB, live providers, user-PC changes or deployment.

## Upgrade
Deploy the updated frontend with your existing environment, run npm ci and npm run build with Node 22+, then restart the frontend through your normal process manager. Keep root secrets, vaults, private files and the current backend. Do not reset the database, regenerate secrets or initialize encryption for this update. R76 remains an unchanged rollback archive.

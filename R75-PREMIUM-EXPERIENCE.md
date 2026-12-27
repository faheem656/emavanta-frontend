# R75 — the human-paced experience

## Positioning

The flagship is **human-paced email campaigns through customer-owned sending accounts**. The homepage now opens with:

> Every email. A more human pace.

Selected intervals, timezone-aware working windows, campaign daily caps and independent mailbox allowances are the central product story. Verification, templates, contacts/forms, follow-up automation and feedback are supporting workflows—not competing hero headlines.

Human-paced is explicitly defined as **controlled spacing**, not a person typing, identity simulation, provider-rule circumvention or a delivery-time/inbox guarantee. The current campaign wizard uses the selected fixed interval without random jitter. The 10-second option and longer existing choices are represented honestly. Queues, working windows, account capacity, provider processing and entitlement limits can make actual timing slower.

## Visual system and scope

`styles/r75-luxury.css` supplies the shared palette/materials. `body.premium-r75` scopes the release styling and gives it stable precedence over older CSS without rewriting working layout/behavior files.

- Midnight green/ink for identity, warm ivory for work, restrained champagne highlights.
- Editorial headings, a local system/Georgia font stack, quieter borders and shadows, clearer spacing and purposeful CTAs.
- A new homepage composition with a genuine feature hierarchy, interactive interval example, control cards, preparation workflow, supporting tools, bounded protection summary, current catalogue preview and FAQs.
- One premium feature-page family for campaigns, outreach, verification, templates, automation, analytics, sending health and agency teams.
- Matching pricing, about, contact, journal, guides, legal, release-note and connection-status surfaces.
- Matching sign-in/up, recovery/verification and invitation surfaces, without an empty marketing-header gap on auth pages.
- Dashboard sidebar/topbar, cards, tables, inputs, buttons, statuses, dialogs, campaign/automation/form/editorial chrome, account controls and subscription surfaces.

The existing full-width mobile/tablet navigation remains; Human-paced sending is first in the Product group and footer. All previous destinations remain reachable. Visible focus, keyboard/Escape handling, reduced-motion and forced-color support are retained.

This is a shared design-system refresh plus the named public-page recompositions, **not a rewrite of every dashboard tool's layout or business logic**. Data charts retain distinct series/status colors. Authored email/form preview content intentionally retains its own chosen colors and styles; the surrounding editor chrome is themed without overriding the customer's design.

The previous local AI-generated decorative envelope asset is reused as concept imagery. The feature motif is decorative SVG. No font/CDN/image account, new dependency or third-party runtime asset is introduced.

## Interactive example, not a live campaign

`PacingPreview` and `lib/pacing-preview.mjs` illustrate three offsets for six existing wizard choices: **10, 30, 60, 120, 300 and 900 seconds**. The first message is an example starting point; subsequent labels show spacing only.

It is labelled “Interactive example”, “Spacing illustration only” and “Nothing is sent”. There are no API, storage, provider, campaign, timer or autoplay dependencies. Changing it cannot change or launch a real campaign. It does not calculate promised throughput, completion time or delivered volume.

## Copy corrections

Public pages no longer present unsupported 14-day Growth trials, automatic campaign sequences/branching, automatic campaign pause-on-reply, monitored seed inbox placement tests, universal white-label client portals, unverified company/location/history/test-count claims, competitor cost estimates or a “most popular” sales badge. Growth is a **Featured plan**, an editorial choice rather than a popularity claim.

- **Campaign vs Automation:** campaign sends its selected email; email/wait/condition follow-ups belong in the separate supported workflow builder.
- **Delivery:** accepted sends, sent-minus-bounced estimated delivery and confirmed receipts are distinct. Opens/clicks may include automated/privacy activity.
- **Pricing:** catalogue values and entitlement definitions are unchanged. Verification packs remain separate; retired add-ons remain excluded from new purchases. The public Monthly/Yearly controls now have opposing visual and `aria-pressed` state. Checkout/auth selection is retained. An allowance is not guaranteed speed.
- **Protection:** existing selected-field encryption, server/provider processing and local-device/HTTPS boundaries remain. No broad all-data or end-to-end email claim.
- **Browser storage:** the legal summary now accurately describes the existing local-storage session token, not an invented httpOnly-cookie-only design. This is a disclosure correction, not an authentication-storage migration.
- **Legal identity/retention:** no unverified corporation/address, seven-day invitation validity, fixed 90-day retention or lawyer-reviewed-DPA claim. Legal summaries tell the deploying operator to provide its actual identity, vendors, retention and binding terms. This is not legal advice or a completed production legal review.
- **Invites:** existing flow unchanged; explanatory copy acknowledges the admin's 10- or 30-minute selection.
- **Status:** one actual on-demand application health probe with checking/failure/retry state. No database host details, service-wide uptime claim, incident-history claim or invented notification subscription.
- **Sign-in:** removed a checkbox that did not control persistence. Existing token/session behavior remains unchanged. Two-factor wording reflects the code step without promising it is immediately after the password.

### Private advisory panels

Inspection also found stronger claims than the implementation justified in the existing Deliverability screen. These were relabelled, without altering the backend:

- The seed control **records a request**; it is not a functioning monitored-inbox placement measurement. Queueing its request does not create a real placement result. The existing action remains available under an accurate label.
- The event score is a **heuristic indicator**, not independently measured sender reputation. Sparse/no event data can produce a high score.
- The DNS action returns **record examples with placeholders**. It is not a live DNS verification or a ready-to-publish provider configuration. The UI now warns against copying unreviewed placeholder records into DNS.
- The displayed ramp is an **illustrative volume plan**, not an applied mailbox setting, automated warmup exchange or proven safe sending volume.

## Implementation evidence used for copy

| Statement | Existing implementation reference |
|---|---|
| Interval choices and campaign window | `components/CampaignWizard.jsx`, `lib/campaign-wizard.mjs` |
| Fixed interval/no jitter for selected campaign gap | backend `packages/email-engine/cadence.js`, `pacingFor` |
| Explicit day/time/timezone window | backend `packages/email-engine/cadence.js`, `isWithinWindow` / `nextSendAt` |
| Mailbox daily allowances | `components/MailboxDailyLimit.jsx`; backend `packages/email-engine/mailbox-limits.js` |
| Separate follow-up workflows | `components/WorkflowBuilder.jsx` and existing sequences endpoints/workers |
| Current plans, packs and retired purchases | unchanged frontend/backend `entitlements/definitions.js` |
| Verification and sending accounting | existing verification UI, engine and R72/R73 accounting tests |
| Delivery definition and tracking caveats | `lib/sending-status.mjs`, campaign detail/dashboard views, metric guides |
| Selected-field boundaries | unchanged backend `packages/security/database-encryption.js`, explicit adapter and credential encryption modules |
| Browser session token location | unchanged `lib/api.js`, `components/SessionGate.jsx` |
| Seed request, example DNS and heuristic/ramp | unchanged backend `apps/api/src/routes/advanced4.js`, `packages/deliverability/index.js`, report worker |

This is product/functional review, not cryptanalysis, a penetration test, an independent infrastructure audit or a claim to have verified every deployment.

## Regression boundaries

All backend source is **byte-for-byte unchanged from R74**. Dependencies and lockfiles are unchanged. No changes to roots/keys, the 51 CSFLE policies, the browser-encrypted protocol, caching, sender/workers, billing/verification enforcement, providers or database reset helpers. R74's shared campaign create/edit behavior remains.

No new application secret, crypt_shared/mongocryptd binary, cache credential, database migration/reset or encryption reinitialization is required. Existing root/vault/private configuration must be retained.

## Executed checks

- Frontend: **161 passed, 0 failed**; production build passed.
- Backend: **361 passed, 6 skipped, 0 failed**; existing sending/campaign E2E passed with isolated/mocked providers.
- Public/auth Chromium: **25 public pages + 6 auth routes; 161 responsive/menu checks**.
- Workspace Chromium: **31 authenticated/noindex routes; 155 responsive checks**, including campaign, template, automation, form, subscription, owner editorial and security surfaces; **267 encrypted exchanges**.
- Campaign regression Chromium: **30 responsive checks; 57 encrypted exchanges**; real PATCH of existing draft, policy/window/selection preservation, reload, no duplicate, unrelated create-draft isolation, missing/non-draft guards and security status.
- **346 total responsive/check combinations** across these three runs; zero uncaught page errors and no document overflow in the checked widths (320, 390, 768, 1024 and 1440 px; extra menu boundary widths included).
- Isolated raw Mongo: edited campaign name/description still ciphertext, operational policy/status readable, draft retained, no messages or edited-fixture recipients queued.
- Discovery/redirect checks: metadata, robots/sitemap/llms, generated social image and retained legacy route redirects checked.

Browser tests used a local Linux production build, Chromium and disposable Mongo. Email, verification, payments and provider operations were not exercised against live services. Screenshots contain clearly isolated test/sample records, not customer performance evidence. No Windows/Atlas/production deployment, provider send-time benchmark, legal certification, ranking or inbox guarantee is claimed.

Exact logs, selected screenshots, source inventory and hashes are in `validation/` in the full release archive.

## Upgrade

From a working R74 installation, update/rebuild/restart the **frontend only**. Retain real `API_ORIGIN`, HTTPS `NEXT_PUBLIC_SITE_URL`, all existing backend environment and private roots/keys/vault. Run `npm ci` and `npm run build`, then restart the frontend. Keep a normal rollback backup.

The full ZIP includes the unchanged matching backend for completeness; do not overwrite live secrets with examples. A source package is not a deployment and does not finish the previously cancelled user-PC reset. Recheck actual provider, domain, billing and legal configuration in your real environment before production use.

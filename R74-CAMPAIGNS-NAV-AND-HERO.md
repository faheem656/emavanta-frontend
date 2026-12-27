# R74 — one campaign workspace, a quieter navigation, a premium first impression

## Campaign creation and editing now share one component

- `/dashboard/campaigns/new` renders `CampaignWizard`.
- `/dashboard/campaigns/[id]/edit` renders that same wizard with the existing campaign ID through `CampaignEditor`.
- Both use the same five steps: **Overview → How it sends → Audience → Content → Review & launch**, including the same pacing controls, template picker/new-template flow, audience/mailbox selectors, preflight, test-send and explicit launch confirmation.
- The edit route and its loading boundary now use the campaign-wizard surface, not the old separate compact editor.

### Existing data is loaded, not replaced with creation defaults

Edit loads the saved name/notes, human/blast mode, interval, campaign daily cap, timezone, selected days/start/end times, lists, audience filter, template, sender pool and rotation. Mapping lives in `lib/campaign-wizard.mjs` so create and edit cannot drift into independent payload builders.

Saving edits PATCHes the existing ID. It does not POST a new campaign or automatically launch one. The wizard retains saved policy settings it does not expose, such as a configured weekly cap, warmup and pause-on-reply, rather than silently resetting them. Existing legacy sequence configuration is retained, but campaign sending remains the existing single-email workflow; this release does not add campaign sequence execution.

Unavailable/inactive selections are not automatically reassigned to a different list/mailbox/template. The Audience step shows a warning and an explicit removal action. Replace those selections before saving. A missing/forbidden/unavailable campaign has retry/error UI; an already queued/paused/scheduled/completed campaign does not become an editable draft. Use its existing details/live controls instead.

Editing does not read, restore, overwrite or delete the unrelated new-campaign autosave. The creation wizard keeps its existing device/server draft workflow. Once creation is explicitly saved, subsequent saves target its saved ID. Edit uses manual saves with saved/unsaved state, a tab-close warning and confirmation on wizard links when unsaved. Save before navigating away; this is not an unlimited revision-history or collaborative editing feature.

Launch review is tied to the form snapshot that was saved. Changing settings invalidates an old confirmation; confirm actions are guarded against duplicate clicks. **Save draft**, viewing a step and normal edit loading do not queue messages. The existing **Send test** button still sends one real test email when deliberately used. Launch still requires explicit review/confirmation. Future blast start time is applied at confirmed launch, not by saving a draft.

The backend sender, provider integration, quotas, daily limits, verification billing, encryption policies and encrypted browser protocol are unchanged.

## Navigation

The desktop header now presents **Product / Pricing / Resources / Company** instead of a long row of feature links. Product, Resources and Company open keyboard-accessible link disclosures. Features, agency, journal, guides, about and contact remain reachable without crowding the top line.

At widths up to 1050 px, the `nav-sheet` is **100% viewport width** and fills the available height below the header. It has an ivory editorial layout, grouped expandable sections, a visible internal close action and signup/sign-in actions. Its content scrolls independently; the underlying page is locked/inert while open. Escape, close, route navigation and crossing the desktop breakpoint release the lock. Focus stays within the sheet while it is open and returns to its trigger on Escape/close. Reduced-motion preferences are respected.

## Homepage hero

A new midnight/ivory/champagne palette, oversized editorial headline, serif accent, refined CTAs and custom envelope artwork replace the old hero. The artwork is AI-generated decorative concept imagery, not a real product screenshot, customer endorsement or measured result. A local optimized WebP asset is bundled; no external image/font/CDN account is required. The same layout adapts down to 320 px.

No made-up customer counts, conversion rates, security badges or delivery/ranking guarantees were added.

## More precise protection wording

Updated surfaces: Security's stored-data and browser-exchange cards, homepage protection section, privacy summary and mailbox credential explanations.

The copy now distinguishes:

1. **Selected database fields**, not every field/the whole database. Examples include configured contact identity fields, template content and submitted form data. IDs, relationships, statuses, counts, timestamps and public slugs may remain readable.
2. **Saved mailbox credential encryption**, with server-side decryption required to connect to the provider.
3. **The extra private-API request/response envelope**, with HTTPS still necessary and explicit public-page/image/callback exceptions.
4. **Server, browser and email-provider access**: the server decrypts information it processes; displayed data/local browser storage and device-saved drafts are not protected by database field encryption. This is not end-to-end email encryption between correspondents.
5. **Operational responsibilities**: key custody, server access, backups, logging and deployment configuration still need controls. A status badge reports the current API's verified field-encryption state, not a certification of all infrastructure/data copies.

These are copy corrections, not an encryption disablement, a new migration, a key rotation or an infrastructure security audit. Existing R73 encryption and compatibility requirements remain.

## Upgrade

R74 is built on immutable R73. All backend source files are byte-for-byte unchanged; the full archive includes them for matched packaging. From a working R73 installation, only the frontend needs updating/rebuilding for these changes.

Preserve your existing environment and all backend roots/keys/vault/private files. In the frontend, run `npm ci`, retain the real `API_ORIGIN` and `NEXT_PUBLIC_SITE_URL`, run `npm run build`, then restart the frontend. No dependency/lockfile change, database reset, encryption reinitialization, cache account or additional application secret is required. No user-PC reset or deployment has been performed by this release.

## Executed checks

- Frontend: **148 passed, 0 failed**; production build passed.
- Unchanged backend: **361 passed, 6 skipped, 0 failed**; sending/campaign E2E passed.
- Public browser: **15 responsive/navigation checks**, including full-width sheet geometry, grouped disclosures, focus loop, Escape, route closing/unlock and privacy wording.
- Campaign browser: **30 responsive checks**, covering edit's five steps and create view at 320/390/768/1024/1440 px. Verified a real encrypted PATCH of the same ID, reload persistence, saved timing/policy/selection preservation, new-draft isolation, missing/non-draft guards and Security's status/copy.
- Browser workflow used **56 encrypted exchanges**, with zero uncaught page errors. A raw isolated-Mongo check confirmed saved campaign name/description remained CSFLE ciphertext while operational status/policy remained readable. No edited-fixture recipients were queued and no messages were created.

Tests used disposable local Linux/Chromium/Mongo fixtures with workers disabled. No live email, verification, billing or external-provider account was used. This is not Windows/Atlas execution, a penetration test, a performance benchmark or a guarantee against every production failure. Exact reports, screenshots and source hashes are included in the release's `validation/` directory.

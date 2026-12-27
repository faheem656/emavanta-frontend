# R73 frontend — audience rail and journal

Deploy with the matching R73 backend. Run `npm ci`, set the real deployment origins, run `npm run build`, then start/restart your frontend. Keep existing backend secrets and private files unchanged.

```dotenv
API_ORIGIN=https://api.your-domain.example
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

These are illustrative names, not configured domains. Origins must not contain `/api/v1`, other paths, credentials, query strings or fragments. Follow the existing HTTPS/reverse-proxy setup. Set these values before building and rebuild after changes. Do not put a private encryption key or backend master secret in `NEXT_PUBLIC_*`.

## Where to find things

- **Contacts:** `/dashboard/contacts` — lists at the top in a searchable, horizontally scrollable rail, with native touch/keyboard scrolling and arrow controls. Contact table scrolls independently on narrow screens.
- **Public journal:** `/blog`, `/blog/<permanent-slug>`.
- **Editor:** `/dashboard/admin/blog` — Journal studio in platform administration. The backend's configured `PLATFORM_OWNER_EMAIL` must identify a verified account with MFA and a currently MFA-verified session. Tenant ownership/API keys alone are insufficient.
- **RSS:** `/blog/feed.xml` (latest 12 summaries).
- **Blog sitemap:** `/blog-sitemap.xml`, also declared in `/robots.txt` alongside the main sitemap.

## Publishing

Create → choose permanent slug → **Save draft** → **Preview draft** → **Publish article**, or set a local publication time before publishing. Saving a live post edits its private draft only. Cover upload and alt text, category/tags, safe Markdown, answer/FAQ/sources and search title/description are available. A stale revision is rejected rather than overwriting another editor.

Save manually before navigating away: this is not background autosave or a historical-version archive. Uploads are public assets even for draft articles, and unpublishing does not revoke an image URL. Draft previews are local/authenticated, not shareable visitor preview links. Raw HTML/MDX and inline Markdown images are not executed/rendered as unrestricted content; use the cover upload field.

Schedules use UTC internally and current server time for eligibility. No separate cron job is required. Scheduled snapshots are fixed; private edits require republishing to change them. Scheduling an already-live article hides it until the scheduled time. A stored `scheduled` label may remain after the article becomes eligible. **Unpublish**, **Archive** and **Restore as draft** do not delete secrets, alter unrelated pages or reassign the slug.

## What the search work does

Server-rendered readable articles, canonical URLs, Open Graph/Twitter fields, BlogPosting/breadcrumb schema, internal links, headings/table-of-contents, optional direct answers/FAQs/references, RSS and dynamic sitemap. Private dashboard/account content remains authenticated/noindex. Failed/out-of-range archive metadata is noindex. Public article/feed/sitemap reads do not keep a persistent Next/HTTP cache of an unpublished snapshot.

This is an English/global foundation, not automated country targeting or a ranking guarantee. Review article claims and references. No invented reviews, keyword volumes, business credentials or special AI-ranking schema are generated. Existing field guides and R53/R54 search-planning materials remain; no live SEO subscription/account is required or queried by this feature. Search ownership can use the existing optional verification environment variables.

After deployment, inspect an actual public article's page source and canonical host, submit `/sitemap.xml` and `/blog-sitemap.xml` to your verified search properties, and monitor indexing/performance. `llms.txt` is optional discovery text, not a guarantee of AI citations or a security boundary. No rankings, rich results or AI inclusions are promised.

For cache limits, consistency/replica behavior, encrypted blog storage/API details, full operational limitations and safe upgrade steps, read backend `docs/R73-CACHE-CONTACTS-AND-JOURNAL.md` and the release's root `R73-START-HERE.md`.

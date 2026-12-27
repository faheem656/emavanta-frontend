# R77 — Automatic loader and navigation polish

See `R77-NAVIGATION-POLISH.md`: automatic session animation without start/stop controls, exclusive remembered sidebar groups, rotating public dropdown chevrons and theme-matched native scrollbars. R76 branding and backend are preserved.

# R76 — Selected luxury brand identity

See `R76-BRAND-IDENTITY.md` for the selected gold E/V monogram, light/dark assets, theme integration, validation and frontend-only upgrade notes. R75 behavior and backend are preserved.

> **R75 — human-paced first, premium throughout.**
> The homepage now leads with controlled-interval campaigns, with verification,
> templates, automation and recorded feedback as supporting workflows. Public,
> auth and private workspace surfaces share a midnight/ivory/champagne design.
> Public capability, pricing, legal-storage and private advisory copy has been
> tightened to match actual behavior. The local-only pacing example sends nothing.
> See [R75 scope, claim evidence and safe upgrade](R75-PREMIUM-EXPERIENCE.md).
> All backend source, secrets, encryption, sending, verification and billing
> enforcement are unchanged from R74. No DB reset or new secret is needed.

> **R74 — shared campaign wizard, full-width navigation and premium hero:**
> Campaign create/edit now use the same five-step workspace. The public navbar
> is grouped, its mobile sheet is full-width, and the homepage has a new
> midnight/ivory/champagne hero. Protection copy describes selected fields and
> server/browser/provider boundaries without claiming all data is encrypted.
> See [R74 changes and upgrade notes](R74-CAMPAIGNS-NAV-AND-HERO.md).
> Backend source, encryption policies, secrets and sending logic are unchanged.

> **R73 — caching, audience lists and the journal:** Adds bounded tenant-safe
> derived-read caching, a top horizontal Contacts list rail, and owner/MFA-protected
> blog editing with separate private drafts and public snapshots. English/global
> public journal, canonical metadata/schema, RSS and blog sitemap are included.
> Deploy both packages together; retain all existing secrets, vault and private files.
> See [R73 publishing/deployment](R73-JOURNAL-AND-SEO.md).

> **R66:** HTTPS public-site/remote-upstream enforcement, a browser transport guard and shared keyboard/mobile UX. Campaigns offer a fixed 10-second interval and clearly labelled campaign-wide UTC limits. See backend `docs/R66-HTTPS-PACING-AND-UX.md` before deployment; public HTTPS requires a valid certificate/TLS edge.

# Emavanta frontend — Next.js

This folder is a standalone Next.js application with its own dependencies, lockfile and environment. It does not launch the backend or need backend source code. Node.js 22 or later is required.

## Local setup

```powershell
npm ci
npm run dev
```

For local development set `API_ORIGIN=http://127.0.0.1:4000` in `.env.local`. Open `http://localhost:3000`. The backend must be started separately. By default the Next.js **server** proxies `/api`, `/t` and `/u` to `http://127.0.0.1:4000` on the same machine.

## Host frontend and backend separately

Edit the included clean `.env` template (or copy `.env.example` to `.env.local`) for local configuration or set `API_ORIGIN` as an environment variable in the frontend host. It must be the backend origin reachable **from the Next.js server**, for example:

```dotenv
API_ORIGIN=https://api.example.com
```

Do not include `/api/v1` or credentials in this value. Use HTTPS or secure private networking between hosts. Do not use `localhost` when the backend is on a different host. Browsers always call the frontend's same-origin proxy; they do not connect to the backend's localhost. Set `API_ORIGIN` and `NEXT_PUBLIC_SITE_URL` **before building** because Next.js embeds rewrite destinations at build time; rebuild/redeploy the frontend when it changes.

```powershell
npm ci
npm run build
npm start
```

Next.js defaults to port 3000 and honors the hosting platform's `PORT` variable. Set backend `APP_URL` to the public frontend HTTPS origin. For hosts such as managed Next.js platforms, configure the project root as this folder and configure `API_ORIGIN` in their build environment. Protect the backend with appropriate access controls. Never place backend MongoDB, SMTP, JWT or wallet credentials in the frontend environment.

The browser has local copies of the catalogue and template rendering logic. Maintain them in sync with the backend when editing; payment amounts are determined by the backend, not the browser. Card and crypto remain experimental and disabled by default on the backend until independently reviewed and tested. Card plans are one-time payments, not automatic subscriptions.

### Separate-domain checklist

For a full deployment and troubleshooting guide see `SEPARATE-DOMAIN-DEPLOYMENT.md` in the download. In short: set `API_ORIGIN=https://api.example.com` and `NEXT_PUBLIC_SITE_URL=https://app.example.com` on the frontend build, and `APP_URL=https://app.example.com` on the backend. Replace the example domains. Rebuild after changing `API_ORIGIN` and deploy both packages together. A Next.js Node server is required; static-only hosting is not sufficient.

## R67 compatibility

Requires backend API schema 13. Accounts includes per-mailbox daily limits and live allowance usage; campaign-wide caps remain separate. Security reports content-encryption status without exposing keys. Encrypted contacts use exact search, explained on the page. No KMS/data/master key belongs in frontend environment variables. Before connecting to an existing Atlas deployment, follow the backend `docs/R67-ATLAS-ENCRYPTION-AND-MAILBOX-LIMITS.md` migration runbook. The archive is not a live deployment.

## R68 encrypted browser API

API schema 14 supersedes the R67 schema requirement. Browser JSON requests (including login and hosted-form submission) and responses now use standard JWE over HTTPS through `lib/payload-transport.mjs`; there is no plaintext browser fallback or frontend shared secret. The browser response private key stays temporary and non-exportable in memory. Security shows separate browser-exchange and database-storage status. API production requires a backend-only secret-mounted retained keyring. Read the backend `docs/R68-ENCRYPTED-BROWSER-EXCHANGE.md` for coordinated rollout, custom-client migration, exceptions and realistic limitations. The Next body-cloning allowance accommodates encrypted wire overhead; API decrypted-body/route limits still apply. Do not put API or database private keys in frontend env.


## R78 — Article Studio & Publishing

See `R78-ARTICLE-STUDIO.md` and the release-root `R78-START-HERE.md`. R78 requires the matching updated backend. The rich editor adds frontend dependencies: run `npm ci` and rebuild. Keep all existing secrets, vault files, database encryption and environment configuration unchanged. No reset/migration/key rotation is required.

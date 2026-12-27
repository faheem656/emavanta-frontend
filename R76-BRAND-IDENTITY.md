# R76 — Emavanta luxury identity

## Scope
R76 is a visual-brand update on the delivered R75 application. It adopts the user-selected gold E/V folded-ribbon monogram and outlined serif Emavanta wordmark. No new logo direction was generated after selection.

The selected AI concept was cleaned, outline-traced, simplified, tightly cropped and normalized into true path-only SVG assets. SVG masters contain no embedded raster, live fonts or external resources. They are a faithful production adaptation, not a claim that the generated concept was originally drawn as vector artwork.

## Theme variants
- Light surfaces: champagne symbol `#B79B60` + midnight lettering `#13282B`.
- Dark surfaces: champagne symbol `#B79B60` + ivory lettering `#FAF9F5`.
- Standalone mark: gold, ink and ivory exports.
- Single-color lockup: ink and ivory exports for restricted reproduction.
- App/browser icon: gold mark on a rounded midnight tile.

Masters and transparent PNG exports: `public/brand/r76/`. Primary lockups also have lossless WebP exports. PNG lockups are 2400px wide; mark PNGs are 1024px wide. SVG lockup viewBox is 2528 × 513. Keep the native aspect ratio; use `object-fit:contain` inside square icon containers.

## Application coverage
Public navigation/footer; authentication shell; team invitations; expanded/collapsed dashboard branding; campaign creation/edit/review; automation builder; session loading; both not-found pages; organization schema; generated Open Graph image; browser and Apple icons.

A dedicated `styles/r76-brand.css` layer carries final sizing and removes legacy white silhouette filters from new assets. Dark assets retain their gold symbol and ivory lettering instead of a CSS-inverted white version. The loader uses the same logo/mark, midnight background, ivory card and gold spinner. Its status text, retry behavior, session gating, animation timing and reduced-motion controls are retained. No artificial delay is added.

Compatibility URLs `public/emavanta-logo.webp` and `public/emavanta-mark.webp` contain the new identity, so existing references do not retain the old logo. Next's `app/icon.png`, `app/apple-icon.png` and `public/favicon.ico` use the same icon artwork.

## Preserved functionality
Backend source, dependencies and lockfiles remain byte-for-byte unchanged from R75. Campaign/workflow changes are image-source substitutions only. SessionLoading changes are display markup only. No database reset, key rotation, migration, sending change, billing change, encryption change, cache change or new network dependency is part of R76.

Keep existing environment configuration, root secret, vault and private files. Install/build/restart the frontend normally with the existing backend. There is no reason to reinitialize encryption for this update.

## Validation
- 164 frontend tests passed; production build passed.
- Production-browser sweep: 25 public pages + 6 auth routes, 161 responsive checks.
- Authenticated production-browser sweep: 31 workspace routes, 155 responsive checks; sidebar collapse/mobile menu and editor surfaces checked.
- Brand-specific checks: 13 sizing/filter/render checks, 8 SVG assets served, 6 icon/social/compatibility endpoints; actual SessionLoading component rendered at 320/390/768/1440px.
- Discovery/social generation and legacy redirects passed; Open Graph PNG is 1200 × 630.
- No uncaught browser errors in these suites. Local disposable fixtures only; no live provider sends, launch/purchase actions or production deployment.

R75 backend test results are historical baseline evidence, not a claim of a new backend test run for R76. The R76 package manifest verifies backend source preservation.

## Usage guidance
Keep clear space approximately equal to half the mark height. Do not stretch, skew, add a glow, put the ivory wordmark on a light surface, or remove the gold with a brightness/invert filter. Use the mark alone for small square placements. Browser icons have their own padded tile. Verify print proofs with the printer: supplied colors are RGB, not a Pantone/CMYK specification.

The original selected concept is AI-generated. No trademark search, exclusivity certification or legal clearance is claimed; obtain appropriate clearance before registration or high-value commercial use.

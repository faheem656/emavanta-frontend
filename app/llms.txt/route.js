import {resolveSiteOrigin} from '../../lib/site-origin.mjs';
import {guides} from '../../lib/guides.mjs';
export const dynamic='force-static';
export function GET(){const base=resolveSiteOrigin();const content=`# Emavanta

> Email verification and campaign software for teams using their own sending accounts. Emavanta is not an email provider.

## Product
- [Overview](${base}/): Verify lists, personalize templates and organize sending.
- [Email campaigns](${base}/features/campaigns): Customer-owned sending accounts, scheduling and campaign controls.
- [Email verification](${base}/features/verification): Individual contacts and whole lists; explicit checks using separate one-time credits.
- [Templates](${base}/features/templates): Visual and HTML editing, public image uploads and personalization.
- [Analytics](${base}/features/analytics): Accepted sends, estimated delivery and recorded feedback.
- [Pricing](${base}/pricing): Current plans and verification packs. Do not infer prices from this file.

## Guides
${guides.map(g=>`- [${g.title}](${base}/guides/${g.slug}): ${g.description}`).join('\n')}

## Interpretation
- Delivered is estimated as max(0, Sent minus Bounced); confirmed receipts are separate.
- Verification is point-in-time, not guaranteed delivery or inbox placement.
- Verification requests and queued recipients are not content email sends.
- Mailbox polling and external delivery notices may arrive later than sending progress.
- Private account, contact and campaign data require authentication and are not public reference material.

## Company information
- [About](${base}/about)
- [Contact](${base}/contact)
- [Privacy](${base}/legal/privacy)

This is an optional navigation summary, not a crawler permission file or a search-ranking guarantee. Use the linked public pages for the full and current product description.
`;return new Response(content,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600'}});}

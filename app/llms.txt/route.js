import {resolveSiteOrigin} from '../../lib/site-origin.mjs';
import {guides} from '../../lib/guides.mjs';
export const dynamic='force-static';
export function GET(){const base=resolveSiteOrigin();const content=`# Emavanta

> Human-paced campaign software for teams using their own sending accounts. Emavanta is not an email provider.

## Product
- [Overview](${base}/): Choose your campaign rhythm; prepare content and audiences alongside it.
- [Email campaigns](${base}/features/campaigns): Flagship human-paced sending: selected intervals without random jitter, timezone windows, campaign and mailbox caps.
- [Email verification](${base}/features/verification): Individual contacts and whole lists; explicit checks using separate one-time credits.
- [Templates](${base}/features/templates): Visual and HTML editing, public image uploads and personalization.
- [Analytics](${base}/features/analytics): Accepted sends, estimated delivery and recorded feedback.
- [Pricing](${base}/pricing): Current plans and verification packs. Do not infer prices from this file.

## Journal
- [The Emavanta Journal](${base}/blog): Public editorial articles with concise answers, sources and publication dates.
- [Journal RSS](${base}/blog/feed.xml): Recently published articles. Draft, archived and future-scheduled content is not public.

## Guides
${guides.map(g=>`- [${g.title}](${base}/guides/${g.slug}): ${g.description}`).join('\n')}

## Interpretation
- Human-paced means controlled spacing, not simulated typing, identity masking or guaranteed delivery times.
- Follow-up workflows belong in Automation; a campaign sends its selected email.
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

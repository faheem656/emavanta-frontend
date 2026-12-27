import {pageMetadata} from '../../../../lib/seo.mjs';
import FeaturePage from '../../../../components/FeaturePage';
export const metadata=pageMetadata({"title": "Campaign Progress & Clearly Defined Email Metrics", "description": "Review accepted content sends, estimated delivery and recorded bounces. Keep verification usage, delivery receipts and live processing progress distinct.", "path": "/features/analytics"});
const content={
  "eyebrow": "Campaign analytics",
  "title": "Know the number. Understand the meaning.",
  "lead": "Follow campaign progress without mistaking a processed recipient for an inbox receipt. Recorded activity has context; delivery estimates have limits.",
  "chips": [
    "Accepted sends",
    "Estimated delivery",
    "Recorded bounces",
    "Live campaign progress"
  ],
  "sections": [
    {
      "title": "Sending is not inbox placement",
      "body": "Sent counts recorded content messages accepted for sending. Queued recipients and verification requests are not actual content sends.",
      "points": [
        "Content-send accounting",
        "Separate verification credits",
        "Queue counts kept distinct"
      ]
    },
    {
      "title": "An estimate with a definition",
      "body": "Delivered is estimated as max(0, Sent minus Bounced). Confirmed delivery receipts are separate and depend on what the provider reports.",
      "points": [
        "Explicit estimate labels",
        "Later bounces can change the estimate",
        "No inbox guarantee"
      ]
    },
    {
      "title": "Progress while you work",
      "body": "The campaign details screen reads lightweight stored progress while visible and online. This does not force a mailbox rescan on every refresh.",
      "points": [
        "Processed and waiting work",
        "Campaign status",
        "Independent bounce discovery"
      ]
    },
    {
      "title": "Treat engagement as a signal",
      "body": "Open and click events can be affected by privacy protection, prefetching and automated scanners. An event is not proof that a person read or acted on your message.",
      "points": [
        "Recorded tracking events",
        "Provider-dependent availability",
        "Useful measurement guides"
      ]
    }
  ],
  "related": [
    [
      "/guides/email-campaign-metrics",
      "Metric dictionary",
      "Read the calculation and its limits."
    ],
    [
      "/features/campaigns",
      "Campaign controls",
      "Choose your sending rhythm."
    ],
    [
      "/features/deliverability",
      "Sending health",
      "Investigate feedback before increasing volume."
    ]
  ],
  "pacing": false
};
export default function Page(){return <FeaturePage {...content}/>;}

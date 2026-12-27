import {pageMetadata} from '../../../../lib/seo.mjs';
import FeaturePage from '../../../../components/FeaturePage';
export const metadata=pageMetadata({"title": "Sending Health, Bounce Feedback & Pacing Controls", "description": "Review bounce feedback, suppressions and sending limits. Use verification and authentication guidance without confusing estimates with inbox placement.", "path": "/features/deliverability"});
const content={
  "eyebrow": "Sending health",
  "title": "More context. Fewer assumptions.",
  "lead": "Use recorded delivery feedback, independent sending protections and practical setup guidance. There is no switch that guarantees an inbox—and no honest reason to pretend there is.",
  "chips": [
    "Bounce feedback",
    "Suppressions",
    "Mailbox limits",
    "No inbox guarantee"
  ],
  "sections": [
    {
      "title": "Read the feedback you actually have",
      "body": "Review recorded bounces and delivery diagnostics. Some failures arrive later through supported provider events or mailbox polling, rather than at send time.",
      "points": [
        "Recorded delivery events",
        "Delayed bounce visibility",
        "Provider-dependent feedback"
      ]
    },
    {
      "title": "Respect independent protections",
      "body": "Invalid-address results, unsubscribes and applicable suppressions remain separate from the pace you choose. Verification does not override these protections.",
      "points": [
        "Saved verification results",
        "Suppression checks",
        "Unsubscribe handling"
      ]
    },
    {
      "title": "Set limits, not expectations of certainty",
      "body": "Campaign cadence and mailbox allowances help bound your sending. Authentication, reputation, recipient permission and provider rules remain your responsibility.",
      "points": [
        "Campaign cap",
        "Per-mailbox allowance",
        "Selected sending windows"
      ]
    },
    {
      "title": "Check domain setup with your provider",
      "body": "Use the practical SPF, DKIM, DMARC and unsubscribe checklist alongside your real provider’s instructions. This page does not promise automatic DNS repair, seed-based inbox tests or reputation certification.",
      "points": [
        "Provider configuration guidance",
        "Unsubscribe checklist",
        "Clear metric definitions"
      ]
    }
  ],
  "related": [
    [
      "/guides/smtp-authentication-and-unsubscribe-checklist",
      "Sender checklist",
      "Understand authentication and opt-out handling."
    ],
    [
      "/features/campaigns",
      "Sending controls",
      "Choose intervals, windows and caps."
    ],
    [
      "/features/analytics",
      "Delivery estimates",
      "Read the numbers with the right context."
    ]
  ],
  "pacing": false
};
export default function Page(){return <FeaturePage {...content}/>;}

import {pageMetadata} from '../../../../lib/seo.mjs';
import FeaturePage from '../../../../components/FeaturePage';
export const metadata=pageMetadata({"title": "Human-Paced Email Campaign Software", "description": "Send email campaigns through your own accounts with controlled intervals, sending windows, timezone settings and campaign and mailbox daily caps.", "path": "/features/campaigns"});
const content={
  "eyebrow": "Human-paced campaigns",
  "title": "Every email. A more human pace.",
  "lead": "Give each message a little space. Choose the interval, working days, timezone and daily limits for campaigns sent through the accounts you already own.",
  "chips": [
    "Intervals from 10 seconds",
    "Working windows",
    "Campaign & mailbox caps",
    "Your own accounts"
  ],
  "sections": [
    {
      "title": "Choose the space between emails",
      "body": "Select 10 seconds, 30 seconds or a longer interval in the human-paced campaign wizard. This is fixed-interval pacing without random jitter, not simulated typing.",
      "points": [
        "Selected interval",
        "Separate human-paced and blast modes",
        "Timing remains subject to queues and providers"
      ]
    },
    {
      "title": "Work inside your sending window",
      "body": "Choose the campaign timezone, days of the week, start time and end time. Waiting work remains subject to that configured window.",
      "points": [
        "Timezone selection",
        "Selected working days",
        "Start and end times"
      ]
    },
    {
      "title": "Keep daily capacity bounded",
      "body": "Set a campaign daily cap and manage each mailbox’s daily allowance. Available provider capacity and workspace entitlements can further limit sending.",
      "points": [
        "Campaign daily cap",
        "Mailbox daily allowance",
        "Visible account selection and rotation"
      ]
    },
    {
      "title": "Prepare, save, then decide",
      "body": "Create and edit drafts in the same five-step workspace. Review recipients, content and preflight before explicitly confirming launch. Saving a draft does not launch it.",
      "points": [
        "One shared create/edit wizard",
        "Explicit test-send action",
        "Explicit review and launch"
      ]
    }
  ],
  "related": [
    [
      "/features/verification",
      "Verify the audience",
      "Separately credited checks before sending."
    ],
    [
      "/features/templates",
      "Prepare your message",
      "Visual blocks, HTML, images and personalization."
    ],
    [
      "/features/analytics",
      "Understand progress",
      "Estimates and recorded feedback, clearly separated."
    ]
  ],
  "pacing": true
};
export default function Page(){return <FeaturePage {...content}/>;}

import {pageMetadata} from '../../../../lib/seo.mjs';
import FeaturePage from '../../../../components/FeaturePage';
export const metadata=pageMetadata({"title": "Personalized SMTP Outreach & Human-Paced Sending", "description": "Prepare personalized outreach with your own sending account, controlled intervals, working windows, contact lists and reusable email templates.", "path": "/features/outreach"});
const content={
  "eyebrow": "Thoughtful outreach",
  "title": "Personal in content. Considered in pace.",
  "lead": "Build a message that fits your audience. Use personalized templates, selected contact lists and human-paced campaigns without handing your sending identity to another email provider.",
  "chips": [
    "Personalization",
    "Contact lists",
    "Controlled cadence",
    "Separate follow-up workflows"
  ],
  "sections": [
    {
      "title": "Your sending identity",
      "body": "Connect a supported sending account and check its connection. You keep control of your domain and provider relationship.",
      "points": [
        "Supported account connections",
        "Connection tests",
        "Mailbox daily limits"
      ]
    },
    {
      "title": "Personalization with fallbacks",
      "body": "Insert supported contact tokens and fallback text into reusable templates. Preview and test before sending to a real audience.",
      "points": [
        "Contact tokens",
        "Fallback values",
        "Visual and HTML editing"
      ]
    },
    {
      "title": "A deliberate sending rhythm",
      "body": "Use campaign intervals, selected working days and a timezone-aware window. Slower sending does not guarantee acceptance or inbox placement.",
      "points": [
        "Intervals from 10 seconds",
        "Campaign daily cap",
        "Provider limits still apply"
      ]
    },
    {
      "title": "Follow-ups belong in Automation",
      "body": "Build supported email and wait steps in a separate automation workflow. A campaign sends its selected email; we do not promise branching campaign sequences or automatic campaign pause-on-reply here.",
      "points": [
        "Separate workflow builder",
        "Explicit activation",
        "Recorded enrollment progress"
      ]
    }
  ],
  "related": [
    [
      "/features/campaigns",
      "Human-paced campaigns",
      "Make the flagship controls your starting point."
    ],
    [
      "/features/automation",
      "Automation",
      "Prepare a separate follow-up workflow."
    ],
    [
      "/features/templates",
      "Templates",
      "Keep reusable messages close at hand."
    ]
  ],
  "pacing": false
};
export default function Page(){return <FeaturePage {...content}/>;}

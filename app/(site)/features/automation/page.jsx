import {pageMetadata} from '../../../../lib/seo.mjs';
import FeaturePage from '../../../../components/FeaturePage';
export const metadata=pageMetadata({"title": "Email & Wait-Step Automation Workflows", "description": "Build separate follow-up workflows with supported contact, form and engagement triggers, email and wait steps, and conditions.", "path": "/features/automation"});
const content={
  "eyebrow": "Follow-up automation",
  "title": "A little structure for what comes next.",
  "lead": "Build follow-ups in a dedicated workspace. Choose a supported trigger, prepare email and wait steps, and activate the workflow when its settings are ready.",
  "chips": [
    "Email & wait steps",
    "Supported triggers",
    "Conditions",
    "Enrollment progress"
  ],
  "sections": [
    {
      "title": "Start with the right trigger",
      "body": "Choose supported events such as a contact joining a list, a form submission, a tag, recorded engagement or manual enrollment. Configure the required list, form or tag.",
      "points": [
        "List and form events",
        "Tag and engagement events",
        "Manual enrollment"
      ]
    },
    {
      "title": "Prepare the steps",
      "body": "Add email and wait steps and use the conditions available in the builder. Select templates and a sending account rather than assuming a campaign sequence will execute here.",
      "points": [
        "Reusable email templates",
        "Wait duration controls",
        "Builder-supported conditions"
      ]
    },
    {
      "title": "Save before activation",
      "body": "Create and edit workflows in the same builder. Review required settings before activating; an activated workflow can send real email as eligible events and enrollments are processed.",
      "points": [
        "Draft editing",
        "Explicit activation",
        "Configured account selection"
      ]
    },
    {
      "title": "Review enrollments",
      "body": "Use recorded enrollment and step progress to understand processing. Worker availability, waits, account eligibility and provider limits affect execution.",
      "points": [
        "Enrollment records",
        "Step state",
        "Separate from campaign sending"
      ]
    }
  ],
  "related": [
    [
      "/features/campaigns",
      "Campaign sending",
      "One email, sent at your selected pace."
    ],
    [
      "/features/templates",
      "Reusable content",
      "Prepare messages for your workflow."
    ],
    [
      "/features/analytics",
      "Progress and measurement",
      "Understand the activity being reported."
    ]
  ],
  "pacing": false
};
export default function Page(){return <FeaturePage {...content}/>;}

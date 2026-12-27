import {pageMetadata} from '../../../../lib/seo.mjs';
import FeaturePage from '../../../../components/FeaturePage';
export const metadata=pageMetadata({"title": "Email Workspaces for Agency Teams", "description": "Organize contacts, campaign content and team permissions. Check workspace allowances, branding and capacity against the selected subscription.", "path": "/features/agency"});
const content={
  "eyebrow": "For agency teams",
  "title": "Considered work. Clearly organized.",
  "lead": "Keep contacts, templates and campaigns in a workspace with scoped team access. Review plan capacity and branding entitlements before choosing how to organize client work.",
  "chips": [
    "Workspace-scoped access",
    "Team invitations",
    "Plan-based capacity",
    "Branding entitlements"
  ],
  "sections": [
    {
      "title": "Keep workspace access intentional",
      "body": "Invite team members and use the supported roles for the workspace. Visibility and actions depend on permissions, not on the look of the interface.",
      "points": [
        "Team invitations",
        "Role-based access",
        "Authenticated dashboard"
      ]
    },
    {
      "title": "Prepare repeatable work",
      "body": "Reuse templates and organize contacts into lists. Select the right audience, sender pool and content for each campaign draft.",
      "points": [
        "Reusable templates",
        "Contact lists",
        "Draft campaign editing"
      ]
    },
    {
      "title": "Understand capacity",
      "body": "Plans define limits for seats, sending accounts, contacts and other workspace dimensions. See the current catalogue rather than relying on an advertised unlimited-client promise.",
      "points": [
        "Published plan limits",
        "Available add-on packs",
        "Provider costs remain separate"
      ]
    },
    {
      "title": "Know what footer-free means",
      "body": "Eligible subscriptions remove Emavanta attribution from customer-facing campaign emails and hosted forms. Platform URLs, tracking links, account messages and security emails can remain branded.",
      "points": [
        "Plan-based unbranding",
        "Not a custom-domain promise",
        "No blanket white-label portal claim"
      ]
    }
  ],
  "related": [
    [
      "/pricing",
      "Current plans",
      "Review limits and available purchases."
    ],
    [
      "/features/campaigns",
      "Campaign workspace",
      "Prepare and review each send."
    ],
    [
      "/features/templates",
      "Templates",
      "Keep client content reusable."
    ]
  ],
  "pacing": false
};
export default function Page(){return <FeaturePage {...content}/>;}

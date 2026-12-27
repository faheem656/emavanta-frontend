import {pageMetadata} from '../../../../lib/seo.mjs';
import FeaturePage from '../../../../components/FeaturePage';
export const metadata=pageMetadata({"title": "Visual & HTML Email Templates with Image Uploads", "description": "Build reusable visual and HTML email templates. Upload images, insert contact tokens at the cursor, and preview before sending.", "path": "/features/templates"});
const content={
  "eyebrow": "Email templates",
  "title": "A thoughtful message starts here.",
  "lead": "Build with visual blocks or edit custom HTML. Add images and supported personalization, then preview the content before using it in a campaign or automation.",
  "chips": [
    "Visual blocks",
    "Custom HTML",
    "Image uploads",
    "Tokens with fallbacks"
  ],
  "sections": [
    {
      "title": "Build visually",
      "body": "Arrange supported content blocks, edit text and set available styling controls. Use desktop and mobile previews to review the layout.",
      "points": [
        "Text and headings",
        "Buttons and images",
        "Layout previews"
      ]
    },
    {
      "title": "Keep room for your HTML",
      "body": "Edit custom email HTML and insert image tags at the cursor. Safety filtering removes unsupported unsafe content; email clients can render HTML differently.",
      "points": [
        "Custom HTML mode",
        "Cursor-based insertion",
        "No pixel-perfect client guarantee"
      ]
    },
    {
      "title": "Make the details personal",
      "body": "Insert supported contact tokens with fallback values. Preview sample content and use explicit test-send when you intend to send a real email.",
      "points": [
        "Contact values",
        "Fallback text",
        "Sample previews"
      ]
    },
    {
      "title": "Images with a clear boundary",
      "body": "Upload images for use in your email or form content. Uploaded assets use public URLs so recipients can load them; do not upload confidential documents.",
      "points": [
        "Hosted image URLs",
        "Alt text",
        "Public assets, not private storage"
      ]
    }
  ],
  "related": [
    [
      "/features/campaigns",
      "Human-paced campaigns",
      "Pair your content with a deliberate sending rhythm."
    ],
    [
      "/features/automation",
      "Follow-up content",
      "Reuse templates in dedicated workflows."
    ],
    [
      "/guides",
      "Practical guides",
      "Prepare your account and interpret feedback."
    ]
  ],
  "pacing": false
};
export default function Page(){return <FeaturePage {...content}/>;}

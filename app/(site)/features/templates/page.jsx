import {pageMetadata} from '../../../../lib/seo.mjs';
import FeaturePage from '../../../../components/FeaturePage';
export const metadata=pageMetadata({title:'Visual & HTML Email Template Builder with Image Uploads',description:'Build reusable email templates, upload images and insert personalization at your cursor. Preview visual blocks or edit custom email HTML.',path:'/features/templates'});
export default function Page(){return <FeaturePage related={[['/features/outreach','Outreach','Personalized first lines with fallbacks.'],['/features/campaigns','Campaigns','Preflight before launch.'],['/features/automation','Automation','Build follow-up flows.']]} eyebrow="Template builder" title="Drag & drop. Or pure code. Both." lead="Create reusable visual blocks or custom HTML. Upload pictures, insert personalization at your cursor, and preview before sending. Email clients may render the same HTML differently."
 chips={['Blocks ↔ HTML','Sanitizer','Tokens + fallbacks','Versioning','Image uploads','102 KB warning']}
 code={`blocks[]  ⇄  canonical document  ⇄  HTML + inline CSS
{{first_name|there}}  {{company}}  {{#if ...}}...{{/if}}
switchMode('code') → preserves raw_html blocks`}
 sections={[
  {icon:'▦',title:'Visual editor',body:'Build headings, text, buttons, hosted images, columns and unsubscribe blocks. Click text to set your insertion cursor and preview desktop or mobile layouts.',points:['Brand colors/fonts','Mobile preview','Alt-text warnings','Block library']},
  {icon:'</>',title:'Code editor',body:'Edit custom email HTML, insert image tags at the cursor and use a sanitizer that strips scripts, event handlers and unsafe URLs.',points:['Custom HTML blocks','Hosted image tags','Cursor insertion','HTML safety checks']},
  {icon:'✦',title:'Personalization',body:'Tokens resolve at send time with fallbacks. Conditional blocks, HTML escaping and preflight catch empty values before a campaign launches.',points:['3-sample preview','Missing-token warnings','Broken-link checks','Unsubscribe enforcement']},
  {icon:'↕',title:'Versions & approvals',body:'Draft → publish, clone, compare versions, and require admin/client approval before a template can be used in a campaign.',points:['Template library','Shared snippets','Per-version analytics','Agency approval flow']}
 ]}/>;}

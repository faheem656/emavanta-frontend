// Explicit route families: dynamic editors never inherit a library/overview loader.
export const SKELETON_ROUTES={
 '/dashboard':'overview','/dashboard/accounts':'accounts','/dashboard/admin':'admin',
 '/dashboard/analytics':'analytics','/dashboard/automation':'automation-list',
 '/dashboard/automation/new':'workflow-editor','/dashboard/automation/[id]':'workflow-editor',
 '/dashboard/billing':'subscriptions','/dashboard/campaigns':'campaign-list',
 '/dashboard/campaigns/new':'campaign-wizard','/dashboard/campaigns/[id]':'campaign-detail',
 '/dashboard/campaigns/[id]/edit':'campaign-edit','/dashboard/consent':'consent',
 '/dashboard/contacts':'contacts','/dashboard/crm':'crm','/dashboard/deliverability':'deliverability',
 '/dashboard/forms':'forms','/dashboard/forms/new':'form-editor','/dashboard/forms/[id]/edit':'form-editor','/dashboard/imports':'imports','/dashboard/inbox':'overview',
 '/dashboard/ops':'operations','/dashboard/personalization':'contacts','/dashboard/security':'security',
 '/dashboard/segments':'segments','/dashboard/settings':'settings','/dashboard/subscriptions':'subscriptions',
 '/dashboard/team':'team','/dashboard/templates':'template-library',
 '/dashboard/templates/new':'template-chooser','/dashboard/templates/[id]':'template-editor',
 '/dashboard/tracking':'campaign-list','/dashboard/verification':'verification',
 '/':'home','/features':'features','/features/[feature]':'feature',
 '/pricing':'pricing','/about':'about','/contact':'contact','/status':'status','/changelog':'changelog',
 '/guides':'guide-hub','/guides/[slug]':'guide','/legal/[policy]':'legal',
 '/signin':'signin','/signup':'signup','/forgot-password':'forgot-password',
 '/reset-password':'reset-password','/verify-email':'verify-email','/invite':'invite','/f/[slug]':'hosted-form'
};
export function skeletonForPath(path='/dashboard'){
 path=String(path).split('?')[0].replace(/\/$/,'')||'/';
 if(SKELETON_ROUTES[path])return SKELETON_ROUTES[path];
 const matches=Object.entries(SKELETON_ROUTES).filter(([route])=>route.includes('[')&&new RegExp('^'+route.replace(/\[[^\]]+\]/g,'[^/]+')+'$').test(path));
 return matches[0]?.[1]||(path.startsWith('/dashboard')?'overview':'feature');
}
export const SKELETON_LABELS={overview:'Dashboard',accounts:'Mail accounts',admin:'Administration',analytics:'Analytics',
 'automation-list':'Automations','workflow-editor':'Automation editor',billing:'Billing','campaign-list':'Campaigns',
 'campaign-wizard':'New campaign','campaign-detail':'Campaign details','campaign-edit':'Edit campaign',consent:'Consent',contacts:'Contacts',crm:'CRM pipeline',
 deliverability:'Deliverability',forms:'Forms', 'form-editor':'Form editor',imports:'CSV import',operations:'Operations',security:'Security',segments:'Segments',settings:'Settings',
 subscriptions:'Subscriptions',team:'Team','template-library':'Templates','template-chooser':'Create template','template-editor':'Template editor',verification:'Verification',
 home:'Homepage',features:'Features',feature:'Feature details',pricing:'Pricing',about:'About',contact:'Contact',status:'System status',changelog:'Changelog',
 'guide-hub':'Guides',guide:'Guide',legal:'Policy',signin:'Sign in',signup:'Sign up','forgot-password':'Password recovery','reset-password':'Reset password',
 'verify-email':'Email verification',invite:'Invitation','hosted-form':'Form'};

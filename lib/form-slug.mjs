const reserved=new Set(['new','edit','admin','api','public','settings','embed','submit','forms']);
export function formSlugIssue(value){
 if(typeof value!=='string'||value.length<3||value.length>60||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value))return 'Use 3–60 lowercase letters, numbers and single hyphens.';
 if(reserved.has(value)||value.startsWith('starter-'))return 'This slug is reserved. Please choose another.';
 return '';
}

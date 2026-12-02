import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

// Updating by extracting over an older ZIP leaves deleted route files behind.
// Remove only the three retired invite route files, never application data,
// environment files, assets or any other custom files in that directory.
export function cleanupLegacyInvite(appRoot){
 if(!fs.existsSync(path.join(appRoot,'(auth)','invite','page.jsx')))throw new Error('The new invitation page is missing. Extract the complete R56 frontend before starting or building.');
 const legacy=path.join(appRoot,'(site)','invite');let removed=0;
 for(const name of ['page.jsx','loading.jsx','layout.jsx']){
  const file=path.join(legacy,name);if(fs.existsSync(file)){fs.unlinkSync(file);removed++;}
 }
 try{fs.rmdirSync(legacy);}catch(error){if(!['ENOENT','ENOTEMPTY'].includes(error.code))throw error;}
 return removed;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const removed=cleanupLegacyInvite(fileURLToPath(new URL('../app/',import.meta.url)));
 if(removed)console.log(`Updated invitation route: removed ${removed} retired route file(s).`);
}

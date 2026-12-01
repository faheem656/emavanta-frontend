export const MAX_TEMPLATE_IMAGE_BYTES = 3 * 1024 * 1024;
export function imageFileError(file) {
 if (!file) return 'Choose an image to upload.';
 if (!['image/jpeg','image/png','image/webp'].includes(file.type)) return 'Choose a JPG, PNG or WebP image. SVG and GIF are not supported.';
 if (!file.size || file.size > MAX_TEMPLATE_IMAGE_BYTES) return 'Choose an image up to 3 MB.';
 return '';
}
export function imageHtml(asset, alt = '') {
 const escape = value => String(value || '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 if (!/^https?:\/\//i.test(asset?.url || '')) throw new Error('A hosted image URL is required.');
 return `<img src="${escape(asset.url)}" alt="${escape(alt)}" width="${Math.min(Number(asset.width)||640,640)}" style="display:block;max-width:100%;height:auto;border:0;margin:16px auto;" />`;
}
export function insertImageHtml(html, asset, alt) {
 const snippet = imageHtml(asset,alt);
 return /<\/body\s*>/i.test(html) ? String(html).replace(/<\/body\s*>/i,`${snippet}\n</body>`) : `${html || ''}\n${snippet}`;
}
export const blockKey = () => globalThis.crypto?.randomUUID?.() || `block-${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const keyedTemplate = template => template ? {...template,blocks:(template.blocks||[]).map(b=>({...b,id:b.id||blockKey()}))} : null;

export function mergeTemplateSave(current, snapshot, saved) {
 if (!current) return current;
 if (current._id && current._id !== snapshot._id) return current;
 return current === snapshot ? {...snapshot,...saved} : {...current,_id:saved._id,version:saved.version};
}


// Only the editor's loopback preview is remapped. Production/email HTML keeps
// the configured public asset origin and never gets a relative or blob URL.
export function editorImageUrl(url, browserOrigin='') {
 try {
  const browser=new URL(browserOrigin);
  if(!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(browser.hostname))return url;
  const image=new URL(url,browser.origin);
  if(/^\/api\/v1\/public\/template-images\/[a-f0-9]{48}$/.test(image.pathname)&&!image.search&&!image.hash)
   return browser.origin+image.pathname;
 }catch{}
 return url;
}
export function editorPreviewHtml(html,browserOrigin='') {
 return String(html||'').replace(/(\bsrc\s*=\s*)(["'])(.*?)\2/gi,(all,prefix,quote,url)=>`${prefix}${quote}${editorImageUrl(url,browserOrigin)}${quote}`);
}

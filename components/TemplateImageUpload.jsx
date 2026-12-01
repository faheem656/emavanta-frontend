'use client';
import { useEffect, useRef, useState } from 'react';
import { post } from '../lib/api';
import { imageFileError, editorImageUrl } from '../lib/template-images.mjs';
import Icon from './Icon';

const readFile = file => new Promise((resolve,reject)=>{
 const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]||'');
 reader.onerror=()=>reject(new Error('Could not read this file. Please choose it again.'));
 reader.readAsDataURL(file);
});

export default function TemplateImageUpload({ value='', onUploaded, onRemove, insert=false, onUploadStart }) {
 const input=useRef(null), alive=useRef(true), request=useRef(0), uploading=useRef(false);
 const [busy,setBusy]=useState(false),[drag,setDrag]=useState(false),[error,setError]=useState(''),[info,setInfo]=useState(null),[previewError,setPreviewError]=useState(false);
 useEffect(()=>setPreviewError(false),[value]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;request.current++;};},[]);
 const upload=async files=>{
  if(uploading.current)return;
  const list=Array.from(files||[]);
  if(list.length!==1){setError('Upload one image at a time.');return;}
  const file=list[0],validation=imageFileError(file);
  if(validation){setError(validation);return;}
  const epoch=++request.current;uploading.current=true;setBusy(true);setError('');
  try{
   const insertion=onUploadStart?.();
   const base64=await readFile(file);
   if(!alive.current||epoch!==request.current)return;
   const asset=await post('/templates/images',{filename:file.name,mimeType:file.type,base64});
   if(!alive.current||epoch!==request.current)return;
   const inserted=onUploaded(asset,insertion);
   setInfo(inserted===false?null:asset);
   if(inserted===false)setError('The insertion target changed or was removed. Choose the position and upload again.');
  }catch(e){if(alive.current&&epoch===request.current)setError(e.message||'Could not upload this image. Please try again.');}
  finally{uploading.current=false;if(alive.current&&epoch===request.current)setBusy(false);if(input.current)input.current.value='';}
 };
 return <div className="template-image-upload" aria-busy={busy}>
  <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} aria-label={insert?'Choose image to insert':'Choose template image'} onChange={e=>upload(e.target.files)}/>
  {value&&<div className="template-image-preview"><img src={editorImageUrl(value,typeof window!=='undefined'?window.location.origin:'')} onError={()=>setPreviewError(true)} alt="Selected template image preview"/><span>Current image</span></div>}
  {previewError&&<p className="notice danger" role="alert">Image could not be loaded. Check that the image URL reaches this API. For local development, run the frontend API proxy and use a local app origin; remote recipients need a public HTTPS URL.</p>}
  <button type="button" disabled={busy} className={`template-image-drop ${drag?'is-dragging':''}`} onClick={()=>input.current?.click()}
   onDragOver={e=>{e.preventDefault();if(!busy)setDrag(true);}} onDragLeave={()=>setDrag(false)}
   onDrop={e=>{e.preventDefault();setDrag(false);if(!busy)upload(e.dataTransfer.files);}}>
   <Icon name={busy?'clock':'upload'} size={24}/><strong>{busy?'Uploading & optimizing…':insert?'Upload image to insert':value?'Replace image':'Upload an image'}</strong>
   <span>{busy?'Your existing content stays unchanged until upload completes.':'Choose a file or drag & drop it here'}</span>
   <small>JPG, PNG or WebP · up to 3 MB</small>
  </button>
  {info&&<p className="template-image-meta" role="status">{insert?'Inserted':'Uploaded'} · {info.width} × {info.height} px · {Math.max(1,Math.round(info.size/1024))} KB</p>}
  {value&&onRemove&&<button type="button" className="btn ghost sm" disabled={busy} onClick={()=>{setError('');setInfo(null);onRemove();}}>Remove from template</button>}
  {error&&<div className="notice danger" role="alert">{error}</div>}
  <small className="muted">Images are hosted for your email recipients. Don’t upload private or sensitive files. Some email apps may ask recipients to display images.</small>
 </div>;
}

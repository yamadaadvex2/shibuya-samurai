import {json,error,requireAdmin,parseTags,safeFileName} from "../../../_lib.js";
export async function onRequestPut({request,params,env}){
 const denied=requireAdmin(request,env);if(denied)return denied;if(!env.DB||!env.IMAGES)return error("DB or IMAGES binding is missing.",503);
 const current=await env.DB.prepare("SELECT * FROM posts WHERE id=?").bind(params.id).first();if(!current)return error("Post not found.",404);
 const form=await request.formData(),file=form.get("image");let key=current.image_key,newKey=null;
 if(file instanceof File&&file.size){
  if(!/^image\/(jpeg|png|webp|gif)$/i.test(file.type))return error("JPEG, PNG, WebP, or GIF only.");
  if(file.size>15*1024*1024)return error("Image must be 15 MB or smaller.");
  const ext=(file.name.split(".").pop()||file.type.split("/")[1]||"jpg").toLowerCase();newKey=`${new Date().toISOString().slice(0,10)}/${crypto.randomUUID()}-${safeFileName(file.name.replace(/\.[^.]+$/,""))}.${ext}`;
  await env.IMAGES.put(newKey,file.stream(),{httpMetadata:{contentType:file.type},customMetadata:{originalName:file.name}});key=newKey;
 }
 const title=String(form.get("title")||"").trim()||"Untitled",tags=JSON.stringify(parseTags(form.get("tags"))),status=form.get("status")==="draft"?"draft":"published",width=Number(form.get("width"))||null,height=Number(form.get("height"))||null;
 try{
  await env.DB.prepare("UPDATE posts SET title=?,image_key=?,width=?,height=?,status=?,tags=?,updated_at=? WHERE id=?").bind(title,key,width,height,status,tags,new Date().toISOString(),params.id).run();
  if(newKey&&current.image_key)await env.IMAGES.delete(current.image_key);
  return json({ok:true});
 }catch(e){if(newKey)await env.IMAGES.delete(newKey);throw e}
}
export async function onRequestDelete({request,params,env}){
 const denied=requireAdmin(request,env);if(denied)return denied;if(!env.DB||!env.IMAGES)return error("DB or IMAGES binding is missing.",503);
 const current=await env.DB.prepare("SELECT image_key FROM posts WHERE id=?").bind(params.id).first();if(!current)return error("Post not found.",404);
 await env.DB.prepare("DELETE FROM posts WHERE id=?").bind(params.id).run();if(current.image_key)await env.IMAGES.delete(current.image_key);return json({ok:true});
}
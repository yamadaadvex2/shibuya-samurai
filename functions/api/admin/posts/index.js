import {json,error,requireAdmin,parseTags,safeFileName} from "../../../_lib.js";
export async function onRequestGet({request,env}){
 const denied=requireAdmin(request,env);if(denied)return denied;if(!env.DB)return error("D1 binding DB is missing.",503);
 const u=new URL(request.url),limit=Math.min(200,Math.max(1,Number(u.searchParams.get("limit")||100))),q=(u.searchParams.get("q")||"").trim();
 let sql="SELECT * FROM posts",binds=[];if(q){sql+=" WHERE title LIKE ? OR tags LIKE ?";binds.push(`%${q}%`,`%${q}%`)}sql+=" ORDER BY datetime(created_at) DESC,id DESC LIMIT ?";binds.push(limit);
 return json({posts:(await env.DB.prepare(sql).bind(...binds).all()).results||[]});
}
export async function onRequestPost({request,env}){
 const denied=requireAdmin(request,env);if(denied)return denied;if(!env.DB||!env.IMAGES)return error("DB or IMAGES binding is missing.",503);
 const form=await request.formData(),file=form.get("image");
 if(!(file instanceof File)||!file.size)return error("Choose an image.");
 if(!/^image\/(jpeg|png|webp|gif)$/i.test(file.type))return error("JPEG, PNG, WebP, or GIF only.");
 if(file.size>15*1024*1024)return error("Image must be 15 MB or smaller.");
 const ext=(file.name.split(".").pop()||file.type.split("/")[1]||"jpg").toLowerCase(),key=`${new Date().toISOString().slice(0,10)}/${crypto.randomUUID()}-${safeFileName(file.name.replace(/\.[^.]+$/,""))}.${ext}`;
 await env.IMAGES.put(key,file.stream(),{httpMetadata:{contentType:file.type},customMetadata:{originalName:file.name}});
 const title=String(form.get("title")||"").trim()||"Untitled",tags=JSON.stringify(parseTags(form.get("tags"))),status=form.get("status")==="draft"?"draft":"published",width=Number(form.get("width"))||null,height=Number(form.get("height"))||null,now=new Date().toISOString();
 try{
  const result=await env.DB.prepare("INSERT INTO posts(title,image_key,width,height,status,tags,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)").bind(title,key,width,height,status,tags,now,now).run();
  return json({ok:true,id:result.meta.last_row_id},201);
 }catch(e){await env.IMAGES.delete(key);throw e}
}
import {json,error,requireAdmin} from "../../_lib.js";
export async function onRequestGet({request,env}){
 const denied=requireAdmin(request,env);if(denied)return denied;if(!env.DB)return error("D1 binding DB is missing.",503);
 const counts=await env.DB.prepare("SELECT COUNT(*) total, SUM(CASE WHEN status='published' THEN 1 ELSE 0 END) published, SUM(CASE WHEN status='draft' THEN 1 ELSE 0 END) drafts FROM posts").first();
 const rows=(await env.DB.prepare("SELECT tags FROM posts").all()).results||[];const tags=new Set();for(const r of rows){try{JSON.parse(r.tags||"[]").forEach(t=>tags.add(t))}catch{}}
 return json({total:counts.total||0,published:counts.published||0,drafts:counts.drafts||0,tags:tags.size});
}
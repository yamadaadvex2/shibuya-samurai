import {json,error} from "../../../_lib.js";
export async function onRequestGet({request,env}){
 if(!env.DB)return error("D1 binding DB is missing.",503);
 const url=new URL(request.url),page=Math.max(1,Number(url.searchParams.get("page")||1)),limit=Math.min(100,Math.max(1,Number(url.searchParams.get("limit")||20))),q=(url.searchParams.get("q")||"").trim(),offset=(page-1)*limit;
 let where="status = 'published'",binds=[];
 if(q){where+=" AND (title LIKE ? OR tags LIKE ?)";binds.push(`%${q}%`,`%${q}%`)}
 const stmt=env.DB.prepare(`SELECT id,title,image_key,width,height,status,tags,created_at FROM posts WHERE ${where} ORDER BY datetime(created_at) DESC,id DESC LIMIT ? OFFSET ?`).bind(...binds,limit+1,offset);
 const result=await stmt.all(),rows=result.results||[],has_more=rows.length>limit;
 return json({posts:rows.slice(0,limit),page,has_more});
}
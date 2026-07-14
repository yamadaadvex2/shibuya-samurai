import {json,error} from "../_lib.js";
export async function onRequestGet({request,env}){
 if(!env.DB)return error("D1 binding DB is missing.",503);
 const limit=Math.min(50,Math.max(1,Number(new URL(request.url).searchParams.get("limit")||12)));
 const rows=(await env.DB.prepare("SELECT tags FROM posts WHERE status='published'").all()).results||[];
 const counts=new Map();
 for(const row of rows){let tags=[];try{tags=JSON.parse(row.tags||"[]")}catch{}for(const t of tags)counts.set(t,(counts.get(t)||0)+1)}
 return json({tags:[...counts].sort((a,b)=>b[1]-a[1]).slice(0,limit).map(([name,count])=>({name,count}))});
}
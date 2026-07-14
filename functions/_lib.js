export function json(data,status=200,headers={}){
 return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}});
}
export function error(message,status=400){return json({error:message},status)}
export function parseTags(value=""){
 return [...new Set(String(value).split(",").map(v=>v.trim().replace(/\s+/g,"_")).filter(Boolean))].slice(0,100);
}
export function requireAdmin(request,env){
 const expected=env.ADMIN_TOKEN;
 if(!expected)return error("ADMIN_TOKEN is not configured in Cloudflare Pages.",503);
 const header=request.headers.get("authorization")||"";
 if(header!==`Bearer ${expected}`)return error("Unauthorized.",401);
 return null;
}
export function safeFileName(name="image"){
 return name.toLowerCase().replace(/[^a-z0-9._-]+/g,"-").replace(/^-+|-+$/g,"").slice(-120)||"image";
}
export function imageUrl(key){return `/api/images/${encodeURIComponent(key)}`}
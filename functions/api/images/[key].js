export async function onRequestGet({params,env,request}){
 if(!env.IMAGES)return new Response("R2 binding IMAGES is missing.",{status:503});
 const object=await env.IMAGES.get(params.key,{range:request.headers});
 if(!object)return new Response("Not found",{status:404});
 const headers=new Headers();object.writeHttpMetadata(headers);headers.set("etag",object.httpEtag);headers.set("cache-control","public, max-age=31536000, immutable");
 return new Response(object.body,{headers,status:object.range?206:200});
}
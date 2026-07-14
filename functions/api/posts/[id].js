import {json,error} from "../../../_lib.js";
export async function onRequestGet({params,env}){
 if(!env.DB)return error("D1 binding DB is missing.",503);
 const row=await env.DB.prepare("SELECT * FROM posts WHERE id=? AND status='published'").bind(params.id).first();
 return row?json(row):error("Post not found.",404);
}
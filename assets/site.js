const SS = {
  escape(value=""){
    return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  },
  imageUrl(post){
    return post.image_url || `/api/images/${encodeURIComponent(post.image_key || "")}`;
  },
  tags(value){
    if(Array.isArray(value)) return value;
    try{return JSON.parse(value || "[]")}catch{return String(value || "").split(",").map(v=>v.trim()).filter(Boolean)}
  },
  tagClass(tag){
    if(tag.startsWith("artist:")) return "artist";
    if(tag.startsWith("character:")) return "char";
    if(tag.startsWith("style:")) return "style";
    if(tag.startsWith("model:")) return "model";
    return "";
  },
  async json(url, options={}){
    const response = await fetch(url, options);
    const data = await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  }
};
window.SS = SS;
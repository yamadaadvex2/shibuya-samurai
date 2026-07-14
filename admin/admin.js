const $=s=>document.querySelector(s);
let token=sessionStorage.getItem("ss_admin_token")||"", selectedFile=null, currentPosts=[];
function authHeaders(extra={}){return {...extra,Authorization:`Bearer ${token}`}}
function msg(el,text,ok=false){el.textContent=text;el.className=`message show ${ok?"ok":"bad"}`}
async function api(url,options={}){
 options.headers=authHeaders(options.headers||{});
 const r=await fetch(url,options), data=await r.json().catch(()=>({}));
 if(!r.ok) throw new Error(data.error||`Request failed (${r.status})`);
 return data;
}
async function login(){
 token=$("#tokenInput").value.trim(); if(!token)return msg($("#loginMessage"),"Token is required.");
 try{await api("/api/admin/stats");sessionStorage.setItem("ss_admin_token",token);openApp()}
 catch(e){msg($("#loginMessage"),e.message)}
}
function openApp(){$("#tokenScreen").classList.add("hidden");$("#app").classList.remove("hidden");loadStats();loadPosts()}
$("#loginBtn").onclick=login; $("#tokenInput").addEventListener("keydown",e=>{if(e.key==="Enter")login()});
$("#logout").onclick=()=>{sessionStorage.removeItem("ss_admin_token");location.reload()};
if(token){api("/api/admin/stats").then(openApp).catch(()=>sessionStorage.removeItem("ss_admin_token"))}
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>show(b.dataset.view));
function show(name){
 document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
 ["dashboard","new","posts"].forEach(v=>$(`#${v}View`).classList.toggle("hidden",v!==name));
 $("#pageTitle").textContent={dashboard:"Dashboard",new:"New post",posts:"Posts"}[name]; if(name==="posts")loadPosts()
}
async function loadStats(){try{const s=await api("/api/admin/stats");$("#mTotal").textContent=s.total;$("#mPublished").textContent=s.published;$("#mDrafts").textContent=s.drafts;$("#mTags").textContent=s.tags}catch(e){}}
const drop=$("#drop"),fileInput=$("#file"),preview=$("#preview");
drop.onclick=()=>fileInput.click(); drop.ondragover=e=>{e.preventDefault();drop.classList.add("drag")};drop.ondragleave=()=>drop.classList.remove("drag");
drop.ondrop=e=>{e.preventDefault();drop.classList.remove("drag");pick(e.dataTransfer.files[0])}; fileInput.onchange=()=>pick(fileInput.files[0]);
function pick(file){
 if(!file)return;selectedFile=file;const url=URL.createObjectURL(file);preview.src=url;preview.classList.remove("hidden");
 const im=new Image();im.onload=()=>{$("#width").value=im.naturalWidth;$("#height").value=im.naturalHeight};im.src=url
}
$("#postForm").onsubmit=async e=>{
 e.preventDefault();const id=$("#editingId").value, fd=new FormData();
 if(selectedFile)fd.append("image",selectedFile);fd.append("title",$("#title").value.trim());fd.append("tags",$("#tags").value.trim());
 fd.append("status",$("#status").value);fd.append("width",$("#width").value||"");fd.append("height",$("#height").value||"");
 $("#saveBtn").disabled=true;
 try{
  const url=id?`/api/admin/posts/${id}`:"/api/admin/posts", method=id?"PUT":"POST";
  await api(url,{method,body:fd});msg($("#formMessage"),id?"Post updated.":"Post published.",true);resetForm();loadStats();loadPosts()
 }catch(err){msg($("#formMessage"),err.message)}finally{$("#saveBtn").disabled=false}
};
function resetForm(){$("#postForm").reset();$("#editingId").value="";selectedFile=null;preview.classList.add("hidden");preview.removeAttribute("src");$("#formHeading").textContent="Add artwork";$("#saveBtn").textContent="Save post";$("#cancelEdit").classList.add("hidden")}
$("#cancelEdit").onclick=resetForm;
async function loadPosts(){
 try{const data=await api(`/api/admin/posts?limit=100&q=${encodeURIComponent($("#postSearch").value.trim())}`);currentPosts=data.posts;renderPosts()}
 catch(e){$("#postRows").innerHTML=`<tr><td colspan="5">${SS.escape(e.message)}</td></tr>`}
}
function renderPosts(){
 $("#postRows").innerHTML=currentPosts.length?currentPosts.map(p=>`<tr><td><img src="${SS.escape(SS.imageUrl(p))}" alt=""></td><td><b>${SS.escape(p.title||"Untitled")}</b><br><small>${SS.escape(SS.tags(p.tags).slice(0,4).join(", "))}</small></td><td><span class="status ${p.status}">${SS.escape(p.status)}</span></td><td>${SS.escape((p.created_at||"").slice(0,10))}</td><td><button class="btn" onclick="editPost(${p.id})">Edit</button> <button class="btn danger" onclick="deletePost(${p.id})">Delete</button></td></tr>`).join(""):'<tr><td colspan="5">No posts.</td></tr>'
}
window.editPost=id=>{
 const p=currentPosts.find(x=>x.id===id);if(!p)return;show("new");$("#editingId").value=p.id;$("#title").value=p.title||"";$("#tags").value=SS.tags(p.tags).join(", ");$("#status").value=p.status;$("#width").value=p.width||"";$("#height").value=p.height||"";
 preview.src=SS.imageUrl(p);preview.classList.remove("hidden");selectedFile=null;$("#formHeading").textContent=`Edit post #${p.id}`;$("#saveBtn").textContent="Update post";$("#cancelEdit").classList.remove("hidden")
};
window.deletePost=async id=>{if(!confirm("Delete this post and its image?"))return;try{await api(`/api/admin/posts/${id}`,{method:"DELETE"});loadPosts();loadStats()}catch(e){alert(e.message)}};
$("#refreshPosts").onclick=loadPosts;let timer;$("#postSearch").oninput=()=>{clearTimeout(timer);timer=setTimeout(loadPosts,250)};
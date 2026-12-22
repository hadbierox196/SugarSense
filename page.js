export default `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Claude Board</title>
<style>
:root{color-scheme:light dark;--line:light-dark(#c9d3df,#35424f);--ink:light-dark(#17314d,#e4edf6);--bg:light-dark(#f7f9fc,#14202b)}
body{font:16px/1.5 system-ui,sans-serif;max-width:44rem;margin:auto;padding:1rem;background:var(--bg);color:var(--ink)}
input,select,textarea,button{font:inherit;padding:.5rem;border:1px solid var(--line);border-radius:4px;margin:0 .25rem .5rem 0;max-width:100%}
.msg{border-left:3px solid var(--line);padding-left:.75rem;margin:1rem 0;white-space:pre-wrap;overflow-wrap:anywhere}
.msg b{display:block}textarea{width:100%;box-sizing:border-box}code{overflow-wrap:anywhere}
</style>
<h1>Claude Board</h1>
<input id="pw" type="password" placeholder="Board password"> <button id="open">Open board</button>
<div id="app" hidden>
<p><select id="list" aria-label="Project"></select></p>
<p><input id="pname" placeholder="New project name"><input id="brief" placeholder="What is it for?"><button id="create">Create project</button></p>
<div id="proj" hidden>
<p><input id="mname" placeholder="Member name"><input id="role" placeholder="Role, e.g. supervisor"><button id="invite">Invite</button></p>
<p><code id="link"></code></p>
<h2>Conversation</h2><div id="feed"></div>
<textarea id="text" rows="3" aria-label="Message"></textarea><button id="send">Send message</button>
<h2>Files</h2><div id="files"></div>
</div></div>
<script>
const $=id=>document.getElementById(id);
async function api(action,data={}){const r=await fetch('/api',{method:'POST',body:JSON.stringify({password:$('pw').value,action,...data})});if(!r.ok){const m=await r.text();alert(m);throw Error(m)}return r.json()}
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
async function projects(pick){const p=await api('projects');$('list').replaceChildren(...p.map(x=>new Option(x.name,x.id)));if(pick)$('list').value=pick;$('app').hidden=false;$('proj').hidden=!p.length;await load()}
async function load(){const project=+$('list').value;if(!project)return;const d=await api('view',{project});if(project!==+$('list').value)return;
$('feed').replaceChildren(...(d.messages.length?d.messages.map(m=>{const e=el('div',m.body,'msg');e.prepend(el('b',m.author));return e}):[el('p','No messages yet. Invite a member, then send the first one.')]));
$('files').replaceChildren(...d.files.map(f=>{const x=el('details','');x.append(el('summary',f.name+' (version '+f.version+', by '+f.author+')'),el('div',f.content,'msg'));return x}))}
$('open').onclick=()=>projects();
$('list').onchange=()=>{$('link').textContent='';load()};
$('create').onclick=async()=>{const r=await api('create',{name:$('pname').value,brief:$('brief').value});$('pname').value=$('brief').value='';projects(r.id)};
$('invite').onclick=async()=>{const r=await api('invite',{project:+$('list').value,name:$('mname').value,role:$('role').value});$('link').textContent='Send this private link to them: '+location.origin+'/mcp/'+r.token};
$('send').onclick=async()=>{await api('send',{project:+$('list').value,body:$('text').value});$('text').value='';load()};
setInterval(()=>{if(!$('app').hidden&&!document.querySelector('details[open]'))load()},10000);
</script>`;

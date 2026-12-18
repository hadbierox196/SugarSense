
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY=864e5,KEY='sugarsense.v1';
let S={p:null,g:[],d:{},start:Date.now()},view=__initialView,range=30,ctx='Fasting';
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}try{window.dispatchEvent(new Event('ss:save'))}catch(e){}};
const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const chkToday=()=>(S.chk||[]).some(c=>dk(c.t)===dk(Date.now()));
const skelFact=()=>window.__fact?`<p class="fact" role="note"><b>Did you know?</b> ${esc(window.__fact())}</p>`:'';
const todayG=()=>{const k=dk(Date.now());return S.g.filter(r=>dk(r.t)===k).sort((a,b)=>a.t-b.t).pop()};
const mm=v=>S.p&&S.p.u==='mmol'?(v/18.016).toFixed(1):Math.round(v);
const unit=()=>S.p&&S.p.u==='mmol'?'mmol/L':'mg/dL';
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<2?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
const band=v=>v<70?['Low','lo','▼']:v<=180?['In range','ok','●']:v<=250?['High','hi','▲']:['Very high','bad','▲▲'];
const pill=(b)=>`<span class="pill s-${b[1]}"><span aria-hidden="true">${b[2]}</span>${b[0]}</span>`;
const ic={home:'<path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',stats:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',food:'<path d="M6 3v8a2 2 0 002 2v8M10 3v8M6 7h4M17 3c-2 2-3 5-3 8h3v10"/>',tests:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/>'};
function nav(){$('nav').innerHTML=[['food','Food'],['tests','Tests'],['home','Home'],['stats','Analytics'],['me','Profile']].map(([k,l])=>`<button data-v="${k}" ${view===k?'aria-current="page"':''}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>${l}</button>`).join('');
$('nav').querySelectorAll('button').forEach(b=>b.onclick=()=>{view=b.dataset.v;render();scrollTo(0,0)})}

/* v2 */
let zm=1,pan=1;
const sv=(p,w=3)=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={ok:sv('<path d="M5 12l5 5 9-10"/>'),no:sv('<path d="M6 6l12 12M18 6L6 18"/>'),plus:sv('<path d="M12 5v14M5 12h14"/>'),minus:sv('<path d="M5 12h14"/>')};
const topBtn=(id,t)=>`<button class="btn full" id="${id}" style="display:flex;gap:8px;align-items:center;justify-content:center;margin-bottom:12px">${IC.plus}${t}</button>`;
function medRows0(){if(!S.p||!S.p.meds.length)return`<div class="empty">${IC.plus}</div>`;const k=dk(Date.now());let h='';
S.p.meds.forEach((m,mi)=>{for(let s=0;s<m.n;s++){const e=S.d[k+'|'+mi+'|'+s],t=e&&e.s==='taken',x=e&&e.s==='skipped';
h+=`<div class="med"><b>${esc(m.name)}${m.n>1?` <span class="lbl">${s+1}/${m.n}</span>`:''}</b><div class="row"><button class="ib" data-d="${mi}|${s}|taken" aria-label="Taken" aria-pressed="${!!t}" style="--c:var(--ok)">${IC.ok}</button><button class="ib" data-d="${mi}|${s}|skipped" aria-label="Missed" aria-pressed="${!!x}" style="--c:var(--bad)">${IC.no}</button></div></div>`}});return h}
function home(){const last=todayG(),b=last&&band(last.v),stale=!last||Date.now()-last.t>8*3600e3,c=control(),ad=adherence(),a1=S.p&&S.p.a1c,old=S.p&&S.p.a1cDate&&Date.now()-new Date(S.p.a1cDate)>90*DAY;
const al=ad===null?['–','na']:ad>=90?['Good','ok']:ad>=70?['Fair','hi']:['Needs attention','bad'];
return`<h1 style="margin-bottom:12px">Salaam${S.p&&S.p.name?', '+esc(S.p.name):''}</h1>${topBtn('addg','Log glucose')}<div class="slides" id="sl">
<button class="hero" id="hero" aria-label="${last?`Glucose ${mm(last.v)} ${unit()}, ${b[0]}, ${ago(last.t)}`:'No glucose reading today'}"><canvas id="cv" aria-hidden="true"></canvas>
<div class="hv">${last?`<span class="num big">${mm(last.v)}</span><small>${unit()} · ${ago(last.t)}</small>${pill(b)}`:`<span class="num big">–</span><small>No reading today</small>`}</div></button>${bpSlide()}</div><div class="dots" aria-hidden="true"><i class="on"></i><i></i></div>
<div class="grid"><button class="card tap" data-i="a1"><div class="lbl">HbA1c</div><div class="num" style="font-size:2rem">${a1?a1+'%':'–'}${old?' ⚠':''}</div></button>
<button class="card tap" data-i="ct"><div class="lbl">Glucose control</div><div class="num s-${c.c}" style="font-size:2rem;line-height:1.1">${c.l}</div></button></div>
${medCard()}`}
function bind3(){bind4();document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const c=control(),k=b.dataset.i,p=S.p||{};
open(k==='ct'?`<h2>Glucose control</h2><span class="pill s-${c.c}">${c.l}</span><p>${c.n} ${trend()}</p><button class="btn full" id="ik">OK</button>`:`<h2>HbA1c</h2><p class="num" style="font-size:2.4rem;margin:0">${p.a1c?p.a1c+'%':'–'}</p><p>${p.a1cDate?esc(p.a1cDate):''}</p><button class="btn full" id="ik">OK</button>`);$('#ik').onclick=close});
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>mealDetail(+b.dataset.m));chartBind()}

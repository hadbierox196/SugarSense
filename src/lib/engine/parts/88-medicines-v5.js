/* v5 */
let anim2;
const BELL=on=>sv('<path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 004 0'+(on?'':'M3 3l18 18')+'"/>',2);
function medRows(){const P=S.p&&S.p.meds||[];if(!P.length)return`<div class="empty">${IC.plus}</div>`;const k=dk(Date.now()),off=REM().on=REM().on||{};let h='';
P.forEach((m,mi)=>{for(let s=0;s<m.n;s++){const id=mi+'|'+s,e=S.d[k+'|'+id],lk=!!e,on=!!off[id];
h+=`<div class="med" style="gap:6px;flex-wrap:wrap"><b style="flex:1 1 90px;min-width:0;overflow-wrap:anywhere">${esc(m.name)}${m.n>1?` <span class="lbl">${s+1}/${m.n}</span>`:''}</b><div class="row" style="flex-wrap:nowrap;gap:6px">
<button class="ib" data-al="${id}" aria-label="Alarm ${on?'on':'off'}" aria-pressed="${on}" style="--c:var(--hi)">${BELL(on)}</button>
${on?`<input type="time" data-tm="${id}" value="${medTime(mi,s)}" aria-label="Time" style="width:84px;min-height:34px;padding:0 4px;font-size:.85rem" ${lk?'disabled':''}>`:''}
<button class="ib" data-md="${id}|taken" aria-label="Taken" aria-pressed="${!!e&&e.s==='taken'}" style="--c:var(--ok)" ${lk?'disabled':''}>${IC.ok}</button>
<button class="ib" data-md="${id}|skipped" aria-label="Not taken" aria-pressed="${!!e&&e.s==='skipped'}" style="--c:var(--bad)" ${lk?'disabled':''}>${IC.no}</button></div></div>`}});return h}
function medSheet(){S.p=S.p||{meds:[],u:'mgdl'};const L=S.p.meds.map(m=>({name:m.name,n:m.n}));
const draw=()=>{$('#ml').innerHTML=L.map((m,i)=>`<div class="row" style="flex-wrap:nowrap;margin:8px 0"><input data-mn="${i}" value="${esc(m.name)}" aria-label="Medicine name" style="flex:1"><select data-mc="${i}" aria-label="Times per day" style="width:64px">${[1,2,3].map(n=>`<option ${m.n===n?'selected':''}>${n}</option>`).join('')}</select><button class="ib" data-mx="${i}" aria-label="Remove" style="--c:var(--bad)">${IC.no}</button></div>`).join('');
document.querySelectorAll('[data-mn]').forEach(e=>e.oninput=()=>L[+e.dataset.mn].name=e.value);document.querySelectorAll('[data-mc]').forEach(e=>e.onchange=()=>L[+e.dataset.mc].n=+e.value);document.querySelectorAll('[data-mx]').forEach(e=>e.onclick=()=>{L.splice(+e.dataset.mx,1);draw()})};
open(`<h2>Medicines</h2><div id="ml"></div><button class="ib" id="ma" aria-label="Add medicine" style="--c:var(--sec)">${IC.plus}</button><button class="btn full" id="msv" style="margin-top:8px">Save</button>`);draw();
$('#ma').onclick=()=>{L.push({name:'',n:1});draw()};$('#msv').onclick=()=>{S.p.meds=L.filter(m=>m.name.trim()).map(m=>({name:m.name.trim(),n:m.n}));save();close();render()}}
const bpb=(s,d)=>s>=180||d>=120?['Very high','bad','▲▲']:s>=130||d>=80?['High','hi','▲']:s>=120?['Elevated','hi','▲']:s<90||d<60?['Low','lo','▼']:['Normal','ok','●'];
function bpSlide(){const L=S.bp||[],b=L[L.length-1],r=b&&bpb(b.s,b.d);return`<button class="hero" id="hero2" aria-label="${b?`Blood pressure ${b.s} over ${b.d}, ${r[0]}`:'No blood pressure yet'}. Tap to log"><canvas id="cv2" aria-hidden="true"></canvas><div class="hv">${b?`<span class="num big">${b.s}/${b.d}</span><small>mmHg · ${ago(b.t)}</small>${pill(r)}`:`<span class="num big">–</span><small>mmHg</small>`}</div></button>`}
function bpSheet(){open(`<h2>Blood pressure</h2><label for="bs">Top number (systolic)</label><input id="bs" type="number" inputmode="numeric"><label for="bd">Bottom number (diastolic)</label><input id="bd" type="number" inputmode="numeric"><div class="err" id="be" role="alert"></div><button class="btn full" id="bsv">Save</button>`);
$('#bsv').onclick=()=>{const s=+$('#bs').value,d=+$('#bd').value;if(!(s>=70&&s<=260&&d>=40&&d<=160&&s>d)){$('#be').textContent='Check the numbers: top 70–260, bottom 40–160.';return}
const r={t:Date.now(),s,d};(S.bp=S.bp||[]).push(r);save();close();render();toast(`Saved ${s}/${d}`,()=>{S.bp=S.bp.filter(x=>x!==r);save();render()});
if(s>=180||d>=120)setTimeout(()=>{open(`<h2>Very high reading</h2><div class="alert"><p>Rest and recheck in 5 minutes. If it stays this high, or you have chest pain, breathlessness, weakness or a severe headache, get emergency help.</p></div><a class="emerg" href="tel:1122">Call emergency 1122</a><button class="btn sec full" id="ok">I understand</button>`);$('#ok').onclick=close},300)}}
function vessel2(){const cv=$('#cv2');if(!cv)return;cancelAnimationFrame(anim2);const dp=devicePixelRatio,W=cv.width=cv.clientWidth*dp,H=cv.height=170*dp,x=cv.getContext('2d'),L=S.bp||[],b=L[L.length-1],st=b?bpb(b.s,b.d)[1]:'ok',stale=!b||Date.now()-b.t>24*3600e3,sy=b?b.s:120,pp=b?b.s-b.d:40,tint={lo:'58,110,165',ok:'47,125,91',hi:'201,138,27',bad:'198,60,40'}[st],sp=.6+sy/120*.8;
const P=[...Array(16)].map(()=>({x:Math.random()*W,y:(.3+Math.random()*.4)*H,z:.4+Math.random()*.6,a:Math.random()*6})),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let vis=true,lt=0,ph=1.2;
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!still)loop()}).observe(cv);
function draw(){const pu=Math.max(0,Math.sin(ph))**2,cy=H/2,wh=H*(.27+(.03+pp/120*.05)*pu),g=x.createLinearGradient(0,cy-wh,0,cy+wh);g.addColorStop(0,`rgba(${tint},.45)`);g.addColorStop(.5,'rgba(255,230,225,.35)');g.addColorStop(1,`rgba(${tint},.45)`);
x.fillStyle='#4a0c14';x.fillRect(0,0,W,H);x.fillStyle='#f3cfc8';x.fillRect(0,cy-wh,W,wh*2);x.fillStyle=g;x.fillRect(0,cy-wh,W,wh*2);
x.strokeStyle=`rgba(255,255,255,${.12+.35*pu})`;x.lineWidth=2*dp;[0,1].forEach(i=>{x.beginPath();x.arc(W*.1,cy,wh*(.4+pu*1.1+i*.5),-1,1);x.stroke()});
x.globalAlpha=stale?.5:1;P.forEach(p=>{const r=13*dp*p.z,yy=Math.min(cy+wh-r*.6,Math.max(cy-wh+r*.6,p.y)),gr=x.createRadialGradient(p.x-r*.3,yy-r*.3,r*.1,p.x,yy,r);gr.addColorStop(0,'#e5636a');gr.addColorStop(1,'#8f1620');x.fillStyle=gr;x.beginPath();x.ellipse(p.x,yy,r,r*.65,p.a*.2,0,7);x.fill()});x.globalAlpha=1}
function loop(t=0){if(!vis||document.hidden)return;anim2=requestAnimationFrame(loop);if(t-lt<33)return;lt=t;ph+=.12;P.forEach(p=>{p.x+=sp*dp*p.z*(1+1.2*Math.max(0,Math.sin(ph)));p.a+=.02;p.y+=Math.sin(p.a)*.2*dp;if(p.x>W+30)p.x=-30});draw()}
draw();if(!still)loop()}
function bind6(){document.querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{const o=REM().on=REM().on||{},id=b.dataset.al;if(o[id])delete o[id];else{o[id]=1;askNotify()}save();render()});
document.querySelectorAll('[data-tm]').forEach(i=>i.onchange=()=>{if(i.value){REM().meds[i.dataset.tm]=i.value;save()}});
document.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{const[mi,s,st]=b.dataset.md.split('|'),k=dk(Date.now())+'|'+mi+'|'+s;if(S.d[k])return;S.d[k]={s:st,at:Date.now()};save();render()});
$('#mrem')&&($('#mrem').onclick=medRemindSheet);$('#medp')&&($('#medp').onclick=medSheet);$('#hero2')&&($('#hero2').onclick=bpSheet);$('#cv2')&&vessel2();
const sl=$('#sl');sl&&(sl.onscroll=()=>{const i=Math.abs(sl.scrollLeft)>sl.clientWidth/2?1:0;document.querySelectorAll('.dots i').forEach((d,j)=>d.className=j===i?'on':'')})}

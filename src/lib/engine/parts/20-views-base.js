/* views */
function home0(){const last=S.g[S.g.length-1],b=last&&band(last.v),stale=!last||Date.now()-last.t>8*3600e3,c=control(),ad=adherence(),a1=S.p&&S.p.a1c;
const old=S.p&&S.p.a1cDate&&Date.now()-new Date(S.p.a1cDate)>90*DAY;
const adl=ad===null?['No data','na']:ad>=90?['Good','ok']:ad>=70?['Fair','hi']:['Needs attention','bad'];
return`<div class="top"><div><small>${new Date().toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'})}</small><h1>Salaam${S.p&&S.p.name?', '+esc(S.p.name):''}</h1></div><span class="splash" aria-hidden="true">SS</span></div>
<button class="hero" id="hero" aria-label="${last?`Glucose ${mm(last.v)} ${unit()}, ${b[0]}. ${ago(last.t)}.`:'No glucose reading yet.'} Tap to log a reading."><canvas id="cv" aria-hidden="true"></canvas>
<div class="hv">${last?`<span class="num big">${mm(last.v)}</span><small>${unit()} · ${ago(last.t)}</small>${pill(b)}`:`<span class="num big">–</span><small>No readings yet</small>`}${stale?'<small style="margin-top:6px">Log a new reading</small>':''}</div></button>
<div class="grid"><div class="card"><div class="lbl">HbA1c</div><div class="num" style="font-size:2rem">${a1?a1+'%':'–'}</div><div class="lbl">${old?'Due for retest':a1?'From your lab report':'Add in Profile'}</div></div>
<div class="card"><div class="lbl">Glucose control · 30 days</div><div class="pill s-${c.c}">${c.l}</div><div class="lbl" style="margin-top:6px">${c.n} ${trend()}</div></div></div>
<div class="card" style="margin-top:12px"><div class="row sb"><h3>Medicines today</h3><span class="pill s-${adl[1]}">${adl[0]}${ad!==null?' · '+ad+'%':''}</span></div>${meds()}<div class="lbl" style="margin-top:6px">30-day adherence is shown beside glucose so you can see the link.</div></div>
<div class="card"><h3>Today’s check-in</h3><p class="lbl">Takes under 30 seconds.</p><button class="btn full" id="addg">Log glucose</button></div>
<p class="lbl" style="text-align:center">Tracking and education only. This app does not diagnose or change doses.</p>`}
function meds(){if(!S.p||!S.p.meds.length)return'<div class="empty">No medicines added. Add them in Profile.</div>';const k=dk(Date.now());let h='';
S.p.meds.forEach((m,mi)=>{for(let s=0;s<m.n;s++){const e=S.d[k+'|'+mi+'|'+s],st=e?(e.s==='taken'?'Taken ✓':'Skipped'+(e.why?' – '+e.why:'')):'Not yet';
h+=`<div class="med"><div><b>${esc(m.name)}</b><div class="lbl">Dose ${s+1} of ${m.n} · ${st}</div></div><div class="row"><button class="chip" data-d="${mi}|${s}|taken" aria-pressed="${e&&e.s==='taken'}">Taken</button><button class="chip" data-d="${mi}|${s}|skipped" aria-pressed="${e&&e.s==='skipped'}">Missed</button></div></div>`}});return h}
function stats0(){const g=rd(range).sort((a,b)=>a.t-b.t),W=320,H=170;
const tabs=`<div class="seg" role="group" aria-label="Time frame">${[7,30,90].map(d=>`<button class="chip" data-r="${d}" aria-pressed="${range===d}">${d} days</button>`).join('')}</div>`;
if(!g.length)return`<h1>Analytics</h1>${tabs}<div class="card empty">No readings yet. Add your first one from Home, or load sample data in Profile.</div>`;
const t0=Date.now()-range*DAY,X=t=>10+(t-t0)/(range*DAY)*(W-20),Y=v=>H-20-(Math.min(Math.max(v,40),320)-40)/280*(H-30);
const n=g.length,lo=g.filter(r=>r.v<70).length,hi=g.filter(r=>r.v>180).length,ir=n-lo-hi,pc=v=>Math.round(100*v/n);
const circ=2*Math.PI*40,seg=[[lo,'var(--lo)'],[ir,'var(--ok)'],[hi,'var(--hi)']];let off=0;
const ring=seg.map(([v,c])=>{const l=circ*v/n,s=`<circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="14" stroke-dasharray="${l} ${circ-l}" stroke-dashoffset="${-off}" transform="rotate(-90 50 50)"/>`;off+=l;return s}).join('');
const fast=g.filter(r=>r.c==='Fasting'),byDay={};fast.forEach(r=>{const k=dk(r.t);(byDay[k]=byDay[k]||[]).push(r.v)});const dd=Object.values(byDay),over=dd.filter(a=>avg(a)>130).length;
const ins=[];if(dd.length>=3)ins.push(`Your fasting readings were above ${mm(130)} ${unit()} on ${over} of ${dd.length} days.`);
const ad=adherence();if(ad!==null&&ad<90)ins.push(`You took ${ad}% of scheduled doses in the last 30 days. Discuss any pattern with your doctor.`);
if(lo)ins.push(`${lo} reading${lo>1?'s':''} ${lo>1?'were':'was'} below ${mm(70)} ${unit()}. Discuss this pattern with your doctor.`);
const line=g.map((r,i)=>(i?'L':'M')+X(r.t).toFixed(1)+' '+Y(r.v).toFixed(1)).join('');
return`<h1>Analytics</h1>${tabs}
<div class="card"><h3>Time in range</h3><p class="lbl">${pc(ir)}% of readings were between ${mm(70)} and ${mm(180)} ${unit()}.</p><div class="row"><svg width="110" height="110" viewBox="0 0 100 100" role="img" aria-label="Low ${pc(lo)} percent, in range ${pc(ir)} percent, high ${pc(hi)} percent">${ring}</svg>
<div><div class="s-lo">▼ Low ${pc(lo)}%</div><div class="s-ok">● In range ${pc(ir)}%</div><div class="s-hi">▲ High ${pc(hi)}%</div></div></div></div>
<div class="card"><h3>Glucose over time</h3><p class="lbl">Average ${mm(avg(g.map(r=>r.v)))} ${unit()} across ${n} readings. Shaded band is the ${mm(70)}–${mm(180)} target.</p>
<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Line chart of ${n} glucose readings over ${range} days, average ${mm(avg(g.map(r=>r.v)))} ${unit()}"><rect x="10" y="${Y(180)}" width="${W-20}" height="${Y(70)-Y(180)}" fill="var(--ok)" opacity=".15"/>
<path d="${line}" fill="none" stroke="var(--sec)" stroke-width="1.5"/>${g.map(r=>`<circle cx="${X(r.t).toFixed(1)}" cy="${Y(r.v).toFixed(1)}" r="2.6" fill="var(--${band(r.v)[1]})"><title>${mm(r.v)} ${unit()}, ${r.c}, ${new Date(r.t).toLocaleDateString()}</title></circle>`).join('')}
<text x="12" y="${Y(180)-3}">${mm(180)}</text><text x="12" y="${Y(70)+10}">${mm(70)}</text></svg></div>
<div class="card"><h3>Insights</h3>${ins.length?ins.map(i=>`<p>${esc(i)}</p>`).join(''):'<p class="lbl">Keep logging. Insights appear after a few days of readings.</p>'}</div>`}
function me(){const p=S.p||{},x=S.p&&p.meds&&p.meds.length?p.meds.length:0,
row=(at,ic,t,d)=>`<button type="button" class="st-row" ${at}><span class="st-ic">${lu(ic,18)}</span><span class="st-tx"><b>${t}</b><small>${d}</small></span><span class="st-go" aria-hidden="true">${lu('<path d="m9 18 6-6-6-6"/>',16)}</span></button>`,
stat=(v,l)=>`<span><b>${v}</b><small>${l}</small></span>`;
return`<h1 class="st-h1">Profile</h1>
<section class="st-me"><div class="st-who"><span class="st-av" aria-hidden="true">${p.name?esc(p.name.trim()[0].toUpperCase()):lu('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',26)}</span><div><h2>${esc(p.name||'Your profile')}</h2><p>${esc(p.status||'Add your details')}</p></div></div>
<div class="st-stats">${stat(p.age||'–','Age')}${stat(p.a1c?p.a1c+'%':'–','HbA1c')}${stat(x,x===1?'Medicine':'Medicines')}</div><button class="btn full" id="edit">Edit profile</button></section>
<h3 class="st-g">Family</h3><div class="st-two">
<button type="button" class="st-tile main" data-care="/care?new=1">${lu('<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',24)}<b>Share link</b><small>Make a link for family</small></button>
<button type="button" class="st-tile" data-view-rec>${lu('<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',24)}<b>View record</b><small>Open a link sent to you</small></button></div>
<div class="st-list">${row('data-care="/care"','<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>','Manage shared links','Pause or stop sharing')}</div>
<h3 class="st-g">Health</h3><div class="st-list">
${row('data-medrem','<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>','Medicine reminders','Choose when to be reminded')}
${row('id="rmb"','<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>','All reminder times','Glucose, check-in and quiet hours')}
${row('id="rkb"','<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>','Labs and risk','Weight, blood pressure, test results')}
${row('id="ctb"','<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>','Care team','Doctor and caregiver contacts')}
${row('id="slb"','<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>','Doctor slip','Preview and share a summary')}</div>
<h3 class="st-g">App</h3><div class="st-list"><div class="st-row" translate="no"><span class="st-ic">${lu('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20"/>',18)}</span><label class="st-tx" for="lg"><b>Language · زبان</b></label><select id="lg"><option value="en">English</option><option value="ur">اردو</option></select></div><div class="st-row"><span class="st-ic">${lu('<path d="M12 2.7 17.7 8.4a8 8 0 1 1-11.4 0Z"/>',18)}</span><label class="st-tx" for="u"><b>Glucose units</b></label><select id="u"><option value="mgdl">mg/dL</option><option value="mmol">mmol/L</option></select></div>
${row('data-tour','<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>','App tour','See the walkthrough again')}</div>
<h3 class="st-g">Your data</h3><div class="st-list">${row('id="demo"','<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>','Load sample data','Try the app with example readings')}
${row('id="rst"','<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>','Reset all data','Delete everything on this phone')}</div>
<p class="st-note" id="re" role="alert"></p>
<p class="st-note">Your records are stored in this browser. Sharing a link sends a summary online to anyone who has it. Targets follow common ADA ranges; your doctor’s targets come first.</p>`}
function recordSheet(){let seen=[];try{seen=JSON.parse(localStorage.getItem('ss.care.following')||'[]')}catch(e){}
open(`<h2>View record</h2><label for="vl">Paste the link you were sent</label><input id="vl" type="text" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="https://…/care/…"><div class="err" id="ve" role="alert"></div><button class="btn full" id="vgo">View record</button>${seen.length?`<h3 class="st-g">Opened before</h3><div class="st-list">${seen.slice(0,4).map(f=>`<button type="button" class="st-row" data-rec="${esc(f.token)}"><span class="st-tx"><b>${esc(f.patient||'Shared record')}</b></span></button>`).join('')}</div>`:''}`);
const go=t=>{close();toast('Opening record…');window.__ssNav?window.__ssNav('/care/'+t):location.assign('/care/'+t)};
/* Finds the code in whatever was pasted: a bare link, a whole WhatsApp message, a link with a trailing full stop, or just the code. */
const tokenOf=v=>{v=String(v||'').trim();let m=v.match(/\/care\/([A-Za-z0-9_-]{22,64})(?![A-Za-z0-9_-])/);if(m)return m[1];m=v.match(/^([A-Za-z0-9_-]{22,64})$/);return m?m[1]:null};
const submit=()=>{const t=tokenOf($('#vl').value);if(!t){$('#ve').textContent='That doesn’t look like a Sugar Sense link. Copy the whole link and paste it here.';return}go(t)};
$('#vl').oninput=()=>{$('#ve').textContent=''};
$('#vgo').onclick=submit;$('#vl').onkeydown=e=>{if(e.key==='Enter')submit()};
document.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>go(b.dataset.rec))}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-view-rec],[data-medrem]');if(!t)return;t.hasAttribute('data-medrem')?medRemindSheet():recordSheet()});
function render(){nav();const a=$('#app');a.innerHTML=({home,food,tests,stats,me})[view]();$('#ill').style.display=view==='home'?'':'none';$('#bot').style.display=view==='home'&&!chkToday()?'':'none';bind();bind2()}
function bind(){const q=s=>document.querySelectorAll(s);
$('#hero')&&($('#hero').onclick=glucoseSheet);$('#addg')&&($('#addg').onclick=glucoseSheet);vessel();
q('[data-d]').forEach(b=>b.onclick=()=>{const[mi,s,st]=b.dataset.d.split('|'),k=dk(Date.now())+'|'+mi+'|'+s,prev=S.d[k];
if(st==='skipped'){why(k,prev);return}S.d[k]={s:'taken',at:Date.now()};save();render();toast('Dose marked as taken',()=>{prev?S.d[k]=prev:delete S.d[k];save();render()})});
q('[data-r]').forEach(b=>b.onclick=()=>{range=+b.dataset.r;zm=1;pan=1;render()});
if($('#lg')){$('#lg').value=LANG();$('#lg').onchange=e=>window.__ssSetLang&&window.__ssSetLang(e.target.value)}
if($('#u')){$('#u').value=(S.p&&S.p.u)||'mgdl';$('#u').onchange=e=>{S.p=S.p||{meds:[]};S.p.u=e.target.value;save();render()};
$('#edit').onclick=onboard;$('#demo').onclick=demo;let armed=0;$('#rst').onclick=()=>{if(!armed){armed=1;$('#re').textContent='Tap Reset again to delete everything. This cannot be undone.';return}S={p:null,g:[],d:{},start:Date.now()};save();view='home';render();onboard()}}}
function why(k,prev){open(`<h2>Why was it missed?</h2><p class="lbl">One tap. This goes into your doctor summary.</p><div class="row">${['Forgot','Side effects','Ran out','Other'].map(w=>`<button class="chip" data-w="${w}">${w}</button>`).join('')}</div>`);
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{S.d[k]={s:'skipped',why:b.dataset.w,at:Date.now()};save();close();render();toast('Saved. Discuss missed doses with your doctor.',()=>{prev?S.d[k]=prev:delete S.d[k];save();render()})})}
function glucoseSheet(){open(`<h2>Log glucose</h2><label for="gv">Reading (${unit()})</label><input id="gv" inputmode="decimal" autocomplete="off" aria-describedby="ge"><div class="err" id="ge" role="alert"></div>
<div class="row" role="group" aria-label="When">${['Fasting','Before meal','After meal','Bedtime'].map(c=>`<button class="chip" data-c="${c}" aria-pressed="${c===ctx}">${c}</button>`).join('')}</div><p class="lbl">Source: typed by you.</p><button class="btn full" id="sv">Save reading</button>`);
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ctx=b.dataset.c;document.querySelectorAll('[data-c]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
const go=()=>{let v=parseFloat($('#gv').value.replace(',','.'));if(S.p&&S.p.u==='mmol')v*=18.016;v=Math.round(v);
if(!v||v<40||v>600){$('#ge').textContent=`Please enter a value between ${mm(40)} and ${mm(600)} ${unit()}.`;return}
const r={t:Date.now(),v,c:ctx};S.g.push(r);save();close();render();toast(`Saved ${mm(v)} ${unit()}`,()=>{S.g=S.g.filter(x=>x!==r&&x.t!==r.t);save();render()});
if(v<70||v>300)setTimeout(()=>safety(v),300)};$('#sv').onclick=go;$('#gv').onkeydown=e=>{if(e.key==='Enter')go()}}
function safety(v){const low=v<70;open(`<h2>${low?(v<54?'Very low reading':'Low reading'):'Very high reading'}</h2><div class="alert"><p>${low?`Your reading is ${mm(v)} ${unit()}. Treat it the way your doctor has advised, and recheck soon.`:`Your reading is ${mm(v)} ${unit()}. Drink water and recheck. If you are vomiting, very thirsty or drowsy, get help now.`}</p><p>If you feel confused, faint or very unwell, get emergency help.</p></div><a class="emerg" href="tel:1122">Call emergency 1122</a><button class="btn sec full" id="ok">I understand</button>`);$('#ok').onclick=close}
function onboard(){const p=S.p||{meds:[]},m=p.meds[0]||{};open(`<h2>Your health profile</h2><p class="lbl">Every field is optional. We ask so targets and summaries fit you.</p>
<label for="o_n">First name</label><input id="o_n" value="${esc(p.name||'')}"><label for="o_a">Age (18–100)</label><input id="o_a" type="number" min="18" max="100" value="${p.age||''}">
<label for="o_s">Status</label><select id="o_s">${['Diabetic','Prediabetic','Not diagnosed / don’t know'].map(s=>`<option ${p.status===s?'selected':''}>${s}</option>`).join('')}</select>
<label for="o_h">Latest HbA1c % (4.0–15.0)</label><input id="o_h" inputmode="decimal" value="${p.a1c||''}"><label for="o_d">HbA1c test date</label><input id="o_d" type="date" value="${p.a1cDate||''}">
<label for="o_m">Medicine name</label><input id="o_m" value="${esc(m.name||'')}"><label for="o_t">Times per day</label><select id="o_t">${[1,2,3].map(n=>`<option ${m.n===n?'selected':''}>${n}</option>`).join('')}</select>
<label style="display:flex;gap:10px;align-items:flex-start;margin-top:16px"><input type="checkbox" id="o_c" style="width:24px;min-height:24px;margin-top:2px"><span>I agree to store my health data on this device. Nothing is sent anywhere.</span></label><div class="err" id="oe" role="alert"></div>
<button class="btn full" id="osv">Save</button><button class="btn sec full" id="osk" style="margin-top:8px">Skip for now</button>`);
$('#osk').onclick=()=>{S.p=S.p||{meds:[],u:'mgdl'};save();close();render()};
$('#osv').onclick=()=>{const a=+$('#o_a').value,h=parseFloat($('#o_h').value.replace(',','.'));
if(!$('#o_c').checked&&!S.p){$('#oe').textContent='Please tick consent, or choose Skip for now.';return}
if($('#o_a').value&&(a<18||a>100)){$('#oe').textContent='Age must be 18 to 100. Under 18? Please talk to your doctor.';return}
if($('#o_h').value&&(!h||h<4||h>15)){$('#oe').textContent='HbA1c should be between 4.0 and 15.0.';return}
const nm=$('#o_m').value.trim();S.p={name:$('#o_n').value.trim(),age:a||null,status:$('#o_s').value,a1c:h||null,a1cDate:$('#o_d').value,u:(S.p&&S.p.u)||'mgdl',meds:nm?[{name:nm,n:+$('#o_t').value}]:[]};save();close();render()}}
function demo(){let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;S.g=[];S.start=Date.now()-30*DAY;
for(let i=30;i>=0;i--)[['Fasting',7,95+R()*60],['Before meal',13,100+R()*70],['After meal',15,130+R()*110],['Bedtime',22,110+R()*80]].forEach(([c,h,v])=>{if(R()<.8){const t=new Date(Date.now()-i*DAY);t.setHours(h,0,0,0);if(t<Date.now())S.g.push({t:+t,v:Math.round(v),c})}});
if(!S.p||!S.p.meds.length)S.p=Object.assign(S.p||{u:'mgdl'},{status:'Diabetic',a1c:7.4,a1cDate:dk(Date.now()-30*DAY),meds:[{name:'Metformin',n:2}]});
for(let i=1;i<=30;i++){const k=dk(Date.now()-i*DAY);S.p.meds.forEach((m,mi)=>{for(let q=0;q<m.n;q++)S.d[k+'|'+mi+'|'+q]=R()<.85?{s:'taken'}:{s:'skipped',why:'Forgot'}})}
save();view='home';render();toast('Sample data loaded')}
$('#ill').onclick=illSheet;function illSheet(){const Q=['Chest pain or pressure, trouble breathing, fainting, confusion or slurred speech','Fruity-smelling breath with vomiting and deep, fast breathing','Glucose under 54 '+unit().replace('','')+' (or low and not improving after treatment)','Glucose over 300 with vomiting, severe thirst or drowsiness'];
open(`<h2>⚠</h2><p>First, a quick safety check. Do any of these apply right now?</p>${Q.map((q,i)=>`<label class="q"><input type="checkbox" class="rf" style="width:24px;min-height:24px"><span>${esc(q.replace('54 ','54 mg/dL ').replace('Glucose under 54 mg/dL '+'mg/dL','Glucose under 54 mg/dL').replace('over 300','over 300 mg/dL'))}</span></label>`).join('')}<div id="rs"></div><button class="btn full" id="rc">Continue</button><button class="btn sec full" id="rx" style="margin-top:8px">Not now</button>`);
$('#rx').onclick=()=>{close();if(!S.p)onboard()};$('#rc').onclick=()=>{const y=[...document.querySelectorAll('.rf')].some(c=>c.checked);if(!y)return triage();$('#rs').innerHTML=y?`<div class="alert"><b>Seek emergency care now.</b><p>Do not wait. Ask someone to stay with you.</p></div><a class="emerg" href="tel:1122">Call emergency 1122</a>`:`<div class="alert" style="border-color:var(--ok)"><p>None of the urgent signs were ticked. If you still feel unwell, see a doctor soon and share your readings with them.</p><p class="lbl">If you are vomiting or cannot eat, contact your doctor about your medicines. Do not change doses on your own.</p></div>`}}

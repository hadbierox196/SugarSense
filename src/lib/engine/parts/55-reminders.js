/* v3 */
const REM=()=>S.rem=S.rem||{glu:['07:00','13:00','22:00'],chk:'21:00',meds:{},q:['23:00','06:00']},LAB=()=>S.lab=S.lab||{},SCR=()=>S.scr=S.scr||{};
const tmin=s=>{const a=(s||'0:0').split(':');return +a[0]*60+ +a[1]},fired={};
const medTime=(mi,s)=>{const R=REM().meds[mi+'|'+s],n=S.p.meds[mi].n;return R||String([[8],[8,20],[8,14,20]][n-1][s]).padStart(2,'0')+':00'};
function due(){const out=[];if(!S.p)return out;const n=new Date(),nm=n.getHours()*60+n.getMinutes(),k=dk(Date.now()),q=REM().q,a=tmin(q[0]),b=tmin(q[1]);
S.p.meds.forEach((m,mi)=>{for(let s=0;s<m.n;s++){const key=k+'|'+mi+'|'+s;if(S.d[key])continue;const sn=(S.snz=S.snz||{})[key]||{n:0,u:0};
if(nm>=tmin(medTime(mi,s))&&(REM().on||{})[mi+'|'+s]){if(Date.now()>=sn.u)out.push({k:'med',key,l:m.name,tm:medTime(mi,s)})}}});
const td=S.g.filter(r=>dk(r.t)===k),mn=r=>{const d=new Date(r.t);return d.getHours()*60+d.getMinutes()};
REM().glu.forEach(t=>{if(nm>=tmin(t)&&!td.some(r=>mn(r)>=tmin(t)-60))out.push({k:'glu',l:'Glucose',tm:t})});
if(nm>=tmin(REM().chk)&&!td.length)out.push({k:'chk',l:'Check-in',tm:REM().chk});
const quiet=a>b?(nm>=a||nm<b):(nm>=a&&nm<b);return quiet?[]:out.slice(0,3)}
S.snz=S.snz||{};let DUE=[];
function bannerHTML0(){DUE=due();return DUE.length?`<div class="row" style="margin-bottom:12px">${DUE.map((d,i)=>`<button class="chip" data-due="${i}" style="border-color:var(--hi)">⏰ ${esc(d.l)} ${d.tm}</button>`).join('')}</div>`:''}
function dueSheet(i){const d=DUE[i];if(!d)return;if(d.k!=='med'){close();return glucoseSheet()}const sn=S.snz[d.key]||{n:0};
open(`<h2>${esc(d.l)}</h2><div class="row"><button class="btn" id="dt">${IC.ok} Taken</button><button class="btn sec" id="dz" ${sn.n>=3?'disabled':''}>Snooze 15 min</button><button class="btn sec" id="ds">${IC.no} Skip</button></div>`);
$('#dt').onclick=()=>{S.d[d.key]={s:'taken',at:Date.now()};save();close();render()};$('#dz').onclick=()=>{S.snz[d.key]={n:sn.n+1,u:Date.now()+15*6e4};save();close();render();toast('Snoozed 15 minutes')};
$('#ds').onclick=()=>{close();S.d[d.key]={s:'skipped',at:Date.now()};save();render()}}
async function icsSave(){const R=REM(),L=[],z=n=>String(n).padStart(2,'0'),d=new Date(),D=d.getFullYear()+z(d.getMonth()+1)+z(d.getDate());
(S.p&&S.p.meds||[]).forEach((m,mi)=>{for(let s=0;s<m.n;s++)L.push([m.name+(m.n>1?' '+(s+1)+'/'+m.n:''),medTime(mi,s)])});R.glu.forEach(t=>L.push(['Check glucose',t]));L.push(['Daily check-in',R.chk]);
const ev=L.map(([t,h],i)=>['BEGIN:VEVENT','UID:ss'+i+'-'+Date.now()+'@sugarsense','DTSTAMP:'+D+'T000000Z','DTSTART:'+D+'T'+h.replace(':','')+'00','DURATION:PT10M','RRULE:FREQ=DAILY','SUMMARY:'+t.replace(/[,;\n]/g,' '),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+t.replace(/[,;\n]/g,' '),'TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n'));
const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sugar Sense//EN',...ev,'END:VCALENDAR'].join('\r\n');
try{const dl=await claude.use('downloads');if(!dl)throw 0;await dl.save({filename:'sugar-sense-reminders.ics',data:txt});$('#rmm').textContent='✓ Open the file to add to Calendar'}catch(e){$('#rmm').textContent='Save not available here.'}}
function remindSheet(){const R=REM(),ms=[];(S.p&&S.p.meds||[]).forEach((m,mi)=>{for(let s=0;s<m.n;s++)ms.push([mi+'_'+s,m.name+(m.n>1?' '+(s+1):''),medTime(mi,s)])});
const f=(id,l,v)=>`<label for="${id}">${esc(l)}</label><input type="time" id="${id}" value="${v}">`;
open(`<h2>Reminders</h2>${ms.map(([k,l,v])=>f('rm'+k,l,v)).join('')}${R.glu.map((v,i)=>f('rg'+i,'Glucose '+(i+1),v)).join('')}${f('rc2','Check-in',R.chk)}${f('rq0','Quiet from',R.q[0])}${f('rq1','Quiet until',R.q[1])}<button class="btn full" id="rsv" style="margin-top:14px">Save</button><button class="btn sec full" id="rcal" style="margin-top:8px">Add to phone calendar</button><button class="btn sec full" id="rnt" style="margin-top:8px">Enable alerts</button><div class="lbl" id="rmm" role="status"></div>`);
$('#rsv').onclick=()=>{ms.forEach(([k,,v])=>{R.meds[k.replace('_','|')]=$('#rm'+k).value||v});R.glu=R.glu.map((v,i)=>$('#rg'+i).value||v);R.chk=$('#rc2').value||R.chk;R.q=[$('#rq0').value||R.q[0],$('#rq1').value||R.q[1]];save();close();render();toast('Saved')};
$('#rcal').onclick=icsSave;$('#rnt').onclick=async()=>{try{$('#rmm').textContent=(await Notification.requestPermission())==='granted'?'✓':'Alerts blocked on this device. Reminders show on Home.'}catch(e){$('#rmm').textContent='Alerts not supported here. Reminders show on Home.'}}}
setInterval(()=>{try{if(Notification.permission==='granted')due().filter(x=>x.k!=='med').forEach(x=>{const id=x.key||x.k+x.tm+dk(Date.now());if(!fired[id]){fired[id]=1;new Notification('Sugar Sense',{body:x.l+' '+x.tm})}})}catch(e){}},60000);

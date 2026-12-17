/* Medicine reminders: the patient picks times; the app alerts when a dose is due. */
const medDoses=()=>(S.p&&S.p.meds||[]).flatMap((m,mi)=>[...Array(m.n)].map((_,s)=>({id:mi+'|'+s,name:m.name+(m.n>1?' (dose '+(s+1)+')':''),time:medTime(mi,s)})));
async function askNotify(){try{if(Notification.permission==='default')await Notification.requestPermission();if(Notification.permission==='granted')await navigator.serviceWorker?.register('/firebase-messaging-sw.js')}catch(e){}}
async function medNotify(body,tag){try{if(Notification.permission!=='granted')return;const reg=await navigator.serviceWorker?.getRegistration();reg?await reg.showNotification('Time for your medicine',{body,tag,icon:'/icon.svg'}):new Notification('Time for your medicine',{body,tag})}catch(e){}}
function medRemindSheet(){const L=medDoses();
if(!L.length){open(`<h2>Medicine reminder</h2><p>Add your medicine first, then choose when to be reminded.</p><button class="btn full" id="mra">Add medicine</button>`);$('#mra').onclick=medSheet;return}
const on=REM().on=REM().on||{},any=L.some(d=>on[d.id]);
open(`<h2>Medicine reminder</h2>${L.map((d,i)=>`<label class="q" style="align-items:center;margin:0"><input type="checkbox" id="mrc${i}" style="width:24px;min-height:24px" ${!any||on[d.id]?'checked':''}><span>${esc(d.name)}</span><input type="time" id="mrt${i}" value="${d.time}" aria-label="${esc(d.name)} time" style="width:130px"></label>`).join('')}
<button class="btn full" id="mrs" style="margin-top:12px">Save reminders</button><button class="btn sec full" id="mrcal" style="margin-top:8px">Add to phone calendar</button><p class="lbl">App alerts work while Sugar Sense is open. Add the times to your phone calendar to be reminded when it is closed.</p>`);
const keep=()=>{L.forEach((d,i)=>{const t=$('#mrt'+i).value||d.time;if(t!==d.time&&S.snz)delete S.snz[dk(Date.now())+'|'+d.id];d.time=REM().meds[d.id]=t;d.on=$('#mrc'+i).checked;d.on?on[d.id]=1:delete on[d.id]});save()};
$('#mrs').onclick=()=>{keep();askNotify();close();render();toast(L.some(d=>d.on)?'Reminders set':'Reminders turned off')};
$('#mrcal').onclick=async()=>{keep();const sel=L.filter(d=>d.on);if(!sel.length){toast('Tick at least one dose');return}
const day=dk(Date.now()).replace(/-/g,''),txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sugar Sense//EN',...sel.flatMap(d=>{const n='Take '+d.name.replace(/[\\;,\n]/g,' ');return['BEGIN:VEVENT','UID:med-'+d.id.replace('|','-')+'@sugarsense','DTSTAMP:'+day+'T000000Z','DTSTART:'+day+'T'+d.time.replace(':','')+'00','DURATION:PT10M','RRULE:FREQ=DAILY','SUMMARY:'+n,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+n,'TRIGGER:PT0M','END:VALARM','END:VEVENT']}),'END:VCALENDAR'].join('\r\n');
try{const dl=await claude.use('downloads');await dl.save({filename:'medicine-reminders.ics',data:txt});toast('Open the file to add it to your calendar')}catch(e){toast('Could not save the calendar file')}}}
let shownDay=dk(Date.now());const alerted={};
function medTick(){const busy=$('#sheet').classList.contains('on')||!!document.querySelector('#cb.on,#tour')||document.body.classList.contains('care-bare'),today=dk(Date.now());
if(today!==shownDay&&!busy){shownDay=today;render()} /* new day: clear yesterday's reading and dose ticks */
const now=new Date(),mins=now.getHours()*60+now.getMinutes(),on=REM().on||{};
for(const d of medDoses()){const key=today+'|'+d.id,sn=(S.snz=S.snz||{})[key]||{n:0,u:0};
if(!on[d.id]||S.d[key]||mins<tmin(d.time)||Date.now()<sn.u)continue;
const tag=key+'|'+d.time+'|'+sn.n;
if(!alerted[tag]){alerted[tag]=1;medNotify(d.name+' at '+d.time,tag)}
if(busy||alerted[tag]===2||document.hidden)continue;
alerted[tag]=2;
open(`<h2>Time for your medicine</h2><p><b>${esc(d.name)}</b><br>${d.time}</p><button class="btn full" id="dt">Taken</button><button class="btn sec full" id="dz" style="margin-top:8px" ${sn.n>=3?'disabled':''}>Remind me in 15 minutes</button><button class="btn sec full" id="ds" style="margin-top:8px">Skip this dose</button>`);
const done=s=>{S.d[key]={s,at:Date.now()};save();close();render()};
$('#dt').onclick=()=>done('taken');$('#ds').onclick=()=>done('skipped');
$('#dz').onclick=()=>{S.snz[key]={n:sn.n+1,u:Date.now()+15*6e4};save();close();toast('I will remind you in 15 minutes')};
break}}
setInterval(medTick,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)medTick()});

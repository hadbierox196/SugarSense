/* ===== Care Buddy: a talking daily check-in for people who find apps hard =====
   Asks one simple question at a time (spoken aloud), accepts voice, typing or one big tap,
   cleans every answer, shows a summary, and only then writes to the normal app data
   (glucose S.g, blood pressure S.bp, doses S.d, meals S.meals, check-in log S.chk). */

/*CB-PURE-START*/
const CBN={zero:0,oh:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
/* every number said or typed, in order: "130 over 80", "one thirty over eighty", "a hundred and twenty five" -> [130,80] / [130,80] / [125] */
function cbNums(text){
const t=String(text||'').toLowerCase().replace(/(\d)\s*point\s*(\d)/g,'$1.$2').replace(/\ba hundred\b/g,'one hundred').replace(/[^a-z0-9.]+/g,' ').trim().split(' ').filter(Boolean),out=[];let cur=null;
const push=()=>{if(cur!==null)out.push(cur);cur=null};
for(const w of t){
if(/^\d+(\.\d+)?$/.test(w)){push();out.push(parseFloat(w));continue}
if(w==='hundred'){cur=(cur||1)*100;continue}
if(w==='and'&&cur!==null&&cur>=100)continue;
if(!(w in CBN)){push();continue}
const u=CBN[w];
if(cur===null)cur=u;
else if(u<10&&cur>=20&&cur%10===0)cur+=u;
else if(u>=10&&cur>=1&&cur<10)cur=cur*100+u;
else if(cur>=100&&cur%100===0&&u>0&&u<100)cur+=u;
else if(cur>=100&&cur%10===0&&u>0&&u<10)cur+=u;
else{push();cur=u}}
push();return out}
const cbYN=t=>{t=String(t||'').toLowerCase();if(/\b(no|nope|nahi|nahin|nai|not|never|didn'?t|haven'?t|hasn'?t|don'?t|na)\b/.test(t))return'no';if(/\b(yes|yeah|yep|yup|ya|haan|han|ji|ok|okay|sure|correct|right|done|did|have|had|took|taken)\b/.test(t))return'yes';return null};
const cbCtx=t=>{t=String(t||'').toLowerCase();if(/fast|empty|khali|nihar|before (food|eat|break|meal)|morning sugar|waking|woke/.test(t))return'Fasting';if(/after|ate|eating|eaten|meal|post|baad|khana|lunch|dinner|breakfast/.test(t))return'After meal';if(/random|any ?time|casual|not sure|don'?t know|dont know|whenever|no idea/.test(t))return'Random';return null};
const CBSYM=[
['Dizzy',/dizz|giddy|chakkar|light.?head/],['Very thirsty',/thirst|pyas|dry mouth/],['Weak or tired',/weak|tired|fatigue|kamzor|thak|no energy|exhaust/],
['Blurry vision',/blur|vision|dhundla|cannot see|can'?t see/],['Headache',/head.?ache|head (pain|hurt)|sar dard|migraine/],['Shaky or sweating',/shak|trembl|sweat|pasina|kaamp|palpit/],
['Feeling sick',/nause|vomit|sick|ulti|queasy/],['Passing urine often',/urin|toilet|\bpee\b|peshab/],['Numb or tingling feet',/numb|tingl|burning feet|pins and/],
['Chest pain',/chest|seene|heart pain|pressure in/,1],['Trouble breathing',/breath|saans|gasp/,1],['Confused or fainting',/confus|faint|pass(ed)? out|unconscious|behosh|slurred/,1]];
const cbFine=t=>/\b(none|nothing|fine|good|well|okay|ok|healthy|theek|thik|normal|no problem|no)\b/.test(String(t||'').toLowerCase());
function cbSym(t){t=String(t||'').toLowerCase();const s=CBSYM.filter(x=>x[1].test(t)).map(x=>x[0]);return s.length?s:cbFine(t)?['None']:null}
/* a time of day. Returns {t:timestamp} or {err:'future'|'none'}. Never a time in the future. */
function cbTime(text,now=Date.now()){
let s=String(text||'').toLowerCase().trim();if(!s)return{err:'none'};
const ret=t=>t>now+10*6e4?{err:'future'}:{t};
if(/\b(just now|right now|now|moment ago|few minutes ago)\b/.test(s))return{t:now};
if(/half an hour ago/.test(s))return{t:now-30*6e4};
let m=s.match(/(\d+|an?|one|two|three|four|five|six)\s*(hours?|hrs?|minutes?|mins?)\s*ago/);
if(m){const nm={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6}[m[1]]||+m[1];return{t:now-nm*(/^h/.test(m[2])?36e5:6e4)}}
const wd=s.replace(/\b(zero|oh|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)\b/g,x=>CBN[x]);
const d=new Date(now);const mk=(h,mi)=>{const x=new Date(now);x.setHours(h,mi,0,0);return+x};
const pm=/\b(pm|p\.m\.?|afternoon|evening|night|tonight)\b|\bin the (afternoon|evening|night)\b/.test(s),am=/\b(am|a\.m\.?|morning)\b/.test(s);
m=wd.match(/half past (\d{1,2})/);let h=null,mi=0;
if(m){h=+m[1];mi=30}
else if(m=wd.match(/(\d{1,2})\s*(?:[:.]\s*|\s+)(\d{2})(?!\d)/)){h=+m[1];mi=+m[2]}
else if(m=wd.match(/\b(\d{1,2})\b/)){h=+m[1]}
if(h!==null&&h<=24&&mi<60){
if(/noon/.test(s)&&h===12&&!pm&&!am)return ret(mk(12,mi));
if(pm&&h<12)h+=12;else if(am&&h===12)h=0;
if(!pm&&!am&&h<12){const a=mk(h,mi),b=mk(h+12,mi),c=[a,b].filter(x=>x<=now+10*6e4);return c.length?{t:Math.max(...c)}:{err:'future'}}
return ret(mk(h%24,mi))}
if(/before breakfast|early morning|woke|waking/.test(s))return ret(mk(7,0));
if(/breakfast|morning/.test(s))return ret(mk(8,30));
if(/\bnoon\b|lunch/.test(s))return ret(mk(13,30));
if(/afternoon/.test(s))return ret(mk(13,0));
if(/dinner|night|bed/.test(s))return ret(mk(20,30));
if(/evening/.test(s))return ret(mk(18,0));
return{err:'none'}}
/* food sentence -> clean list [{name,n,type}]; n = how many (rotis etc.), type = Breakfast/Lunch/Dinner/Snack when said */
const CBFA=[[/chapat+i|phulka|roti|bread|naan/,'Roti'],[/brown rice/,'Brown rice'],[/rice|chawal|pulao/,'Plain rice'],[/dal\b|daal|lentil/,'Daal'],[/\begg|anda/,null],[/yogh?urt|dahi|curd/,'Plain yogurt (dahi)'],[/oats|porridge|daliya/,'Oats porridge'],[/\btea\b|chai/,'Chai with sugar'],[/lassi/,'Sweet lassi'],[/\bmilk|doodh/,'Milk'],[/biscuit/,'Tea biscuits'],[/salad/,'Green salad'],[/sabzi|vegetable|sabji/,'Mixed vegetable sabzi'],[/biryani/,'Chicken biryani'],[/samosa/,'Samosa'],[/pakora/,'Pakora'],[/banana|kela/,'Banana'],[/apple|seb\b/,'Apple'],[/almond|badam/,'Almonds'],[/paratha/,'Plain paratha'],[/karahi/,'Chicken karahi'],[/chicken/,'Chicken tikka'],[/soft drink|cola|pepsi|soda|coke/,'Soft drink']];
function cbFood(text,dishNames,hourNow){
let s=String(text||'').toLowerCase().replace(/[\u2018\u2019']/g,"'");
const parts=s.split(/,|;|\.|\n|\band\b|\bthen\b|\balso\b|\bplus\b|\+|\baur\b/).map(x=>x.trim()).filter(Boolean);
const dflt=hourNow<11?'Breakfast':hourNow<16?'Lunch':hourNow<19?'Snack':'Dinner';let cur=null;const out=[];
for(const p0 of parts){let p=p0;const mt=p.match(/breakfast|lunch|dinner|supper|snack|nashta|naashta/);
if(mt)cur=/lunch/.test(mt[0])?'Lunch':/dinner|supper/.test(mt[0])?'Dinner':/snack/.test(mt[0])?'Snack':'Breakfast';
p=p.replace(/\b(for|at|in the|during)\s+(breakfast|lunch|dinner|supper|snack|nashta|naashta|morning|evening|night)\b/g,' ').replace(/\b(i|we|had|have|has|ate|eaten|eat|took|taken|today|some|a|an|the|my|of|few|little|bit|just|also|only|was|were|is|about|around|like|first|later|after|that)\b/g,' ').replace(/\b(breakfast|lunch|dinner|supper|snack|nashta|naashta)\b/g,' ').replace(/\s+/g,' ').trim();
if(!p||/^(nothing|none|no)$/.test(p))continue;
let n=1;const q=p.match(/^(\d+|one|two|three|four|five|half)\b/);if(q){n=q[1]==='half'?.5:/\d/.test(q[1])?+q[1]:CBN[q[1]];p=p.slice(q[0].length).trim();if(!p)continue}
if(n>8)n=8;
const sp=p.replace(/\b(\w{3,}?)(e?s)\b/g,'$1');let name=null;
const exact=dishNames.filter(d=>sp.includes(d.toLowerCase())||p.includes(d.toLowerCase())).sort((a,b)=>b.length-a.length)[0];
if(exact)name=exact;else{for(const[re,nm]of CBFA)if(re.test(p)){name=nm||'Boiled eggs';break}}
const clean=(name||p).replace(/\b\w/g,c=>c.toUpperCase());
out.push({name:name||clean,n,type:cur||dflt,matched:!!name})}
const seen={};return out.filter(x=>{const k=x.name+x.type;if(seen[k]){seen[k].n+=x.n;return false}seen[k]=x;return true})}
/*CB-PURE-END*/

const CBE=document.createElement('div');CBE.id='cb';CBE.setAttribute('role','dialog');CBE.setAttribute('aria-modal','true');CBE.setAttribute('aria-label','Care Buddy daily check-in');document.body.appendChild(CBE);
const CBSR=window.SpeechRecognition||window.webkitSpeechRecognition,CBLANG=navigator.language||'en-US';
let CB={on:false,i:0,a:{},lab:{},pend:null,edit:false,muted:false,heard:'',live:false,msg:'',noMic:!CBSR,hist:[]},cbRec=null,cbTimer=0;
const cbIc=(p,s=24)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const CBI={bot:'<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v4"/>',spk:'<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a9 9 0 010 14"/>',mute:'<path d="M11 5L6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',back:'<path d="m15 18-6-6 6-6"/>',ok:'<path d="M5 12l5 5 9-10"/>'};
const cbT=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const cbMg=()=>!(S.p&&S.p.u==='mmol');
const CBS=[
{id:'gT',t:'Sugar tested today',q:'Have you tested your blood sugar today?',k:'yn'},
{id:'gV',t:'Sugar reading',q:'What was the reading?',h:()=>cbMg()?'For example: one twenty five':'For example: seven point five',k:'num',skip:a=>a.gT!=='yes',
 parse:x=>{const n=cbNums(x)[0];if(n==null)return{err:'I did not hear a number.'};const mg=cbMg()?n:n*18.016;if(mg<40||mg>600)return{err:`That does not look right. Please say a number between ${mm(40)} and ${mm(600)}.`};return{val:Math.round(mg),lab:`${mm(Math.round(mg))} ${unit()}`}}},
{id:'gW',t:'Test time',q:'When did you take the test?',h:()=>'For example: 8 in the morning, or 2 hours ago',k:'time',skip:a=>a.gT!=='yes',quick:['Just now','This morning','Afternoon','Evening']},
{id:'gC',t:'Test type',q:'Was it fasting, after eating, or a random test?',k:'ch',skip:a=>a.gT!=='yes',opts:[['Fasting','Fasting (before eating)'],['After meal','After eating'],['Random','Random']],parse:cbCtx},
{id:'sy',t:'Feeling',q:'Are you feeling any of these?',h:()=>'Tap all that apply, or say it',k:'multi',opts:CBSYM.map(x=>x[0])},
{id:'bT',t:'Blood pressure checked',q:'Have you checked your blood pressure today?',k:'yn'},
{id:'bV',t:'Blood pressure',q:'What was the reading? Top number, then bottom number.',h:()=>'For example: 130 over 80',k:'num',skip:a=>a.bT!=='yes',
 parse:x=>{const n=cbNums(x);if(n.length<2)return{err:'I need two numbers, top and bottom. For example: 130 over 80.'};const[s,d]=n;if(!(s>=70&&s<=260&&d>=40&&d<=160&&s>d))return{err:'That does not look right. Top should be 70 to 260 and bottom 40 to 160.'};return{val:[s,d],lab:`${s}/${d} mmHg`}}},
{id:'mT',t:'Medicine taken today',q:'Have you taken your medicine today?',k:'yn'},
{id:'mW',t:'Medicine time',q:'When did you take your medicine?',h:()=>'For example: 8 in the morning',k:'time',skip:a=>a.mT!=='yes',quick:['Just now','This morning','Afternoon','Evening']},
{id:'fd',t:'Food today',q:'What food have you eaten today?',h:()=>'Say or type everything, for example: two rotis and daal for lunch',k:'food'}];
const CBSUM=CBS.length;
const cbSteps=()=>CBS.filter(s=>!(s.skip&&s.skip(CB.a)));
function cbSpeak(t,after){try{speechSynthesis.cancel()}catch(e){}if(CB.muted||!window.speechSynthesis){after&&after();return}
const u=new SpeechSynthesisUtterance(t);u.lang=CBLANG;u.rate=.88;let d=0;const go=()=>{if(d)return;d=1;after&&after()};u.onend=go;u.onerror=go;setTimeout(go,Math.max(2500,t.length*95));try{speechSynthesis.speak(u)}catch(e){go()}}
function cbStopMic(){clearTimeout(cbTimer);if(cbRec){try{cbRec.onend=cbRec.onresult=cbRec.onerror=null;cbRec.abort()}catch(e){}cbRec=null}CB.live=false}
function cbListen(){if(!CB.on||CB.noMic||CB.live)return;cbStopMic();let r;try{r=new CBSR()}catch(e){CB.noMic=true;return cbDraw()}
r.lang=CBLANG;r.interimResults=true;r.continuous=false;r.maxAlternatives=1;cbRec=r;CB.live=true;CB.heard='';let fin='';
r.onresult=e=>{let tx='';fin='';for(let i=0;i<e.results.length;i++){tx+=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=e.results[i][0].transcript}CB.heard=tx;const h=$('#cbh');h&&(h.textContent=tx)};
r.onerror=e=>{CB.live=false;if(e.error==='not-allowed'||e.error==='service-not-allowed'){CB.noMic=true;CB.msg='The microphone is off. Please tap an answer or type instead.'}else if(e.error==='no-speech')CB.msg='I did not hear anything. Tap the microphone to try again.';cbDraw()};
r.onend=()=>{CB.live=false;cbRec=null;const t=(fin||CB.heard||'').trim();if(t)cbText(t);else cbDraw()};
try{r.start();cbDraw()}catch(e){CB.live=false}}
function cbAsk(){CB.msg='';CB.pend=null;cbDraw();const s=cbCur();if(!s)return;const h=typeof s.h==='function'?s.h():'';cbSpeak(s.q,()=>{CB.on&&!CB.noMic&&!CB.pend&&cbListen()})}
const cbCur=()=>CBS[CB.i];
function cbNext(){CB.msg='';if(CB.edit){const m=CBS.findIndex(x=>!(x.skip&&x.skip(CB.a))&&CB.lab[x.id]==null);if(m>=0){CB.i=m;return cbAsk()}CB.edit=false;CB.i=CBSUM;return cbSummary()}let j=CB.i+1;while(j<CBSUM&&CBS[j].skip&&CBS[j].skip(CB.a))j++;CB.hist.push(CB.i);CB.i=j;j>=CBSUM?cbSummary():cbAsk()}
function cbBack(){cbStopMic();try{speechSynthesis.cancel()}catch(e){}if(CB.i>=CBSUM&&!CB.edit){CB.i=CB.hist.pop()??0;return cbAsk()}if(CB.edit){CB.edit=false;CB.i=CBSUM;return cbDraw()}if(CB.hist.length){CB.i=CB.hist.pop();cbAsk()}else cbClose()}
function cbSet(val,lab){const s=cbCur();CB.a[s.id]=val;CB.lab[s.id]=lab;if(s.id==='gT'&&val==='no'){['gV','gW','gC'].forEach(k=>{delete CB.a[k];delete CB.lab[k]})}if(s.id==='bT'&&val==='no'){delete CB.a.bV;delete CB.lab.bV}if(s.id==='mT'&&val==='no'){delete CB.a.mW;delete CB.lab.mW}cbStopMic();cbNext()}
/* an answer arrived (voice or typed) */
function cbText(x){const s=cbCur();if(!s||!CB.on)return;x=String(x).trim();if(!x)return;CB.msg='';
if(CB.pend){const y=cbYN(x);if(y==='yes'&&!/\d/.test(x))return cbAccept();if(y==='no'&&!/\d/.test(x)){CB.pend=null;cbSpeak('Okay. Please tell me again.',cbListen);return cbDraw()}CB.pend=null}
if(s.k==='yn'){const y=cbYN(x);if(!y)return cbBad('Sorry, I did not catch that. Please tap Yes or No.');return cbSet(y,y==='yes'?'Yes':'No')}
if(s.k==='ch'){const v=s.parse(x);if(!v)return cbBad('Sorry, I did not catch that. Please tap one answer.');return cbSet(v,s.opts.find(o=>o[0]===v)[1])}
if(s.k==='multi'){const v=cbSym(x);if(!v)return cbBad('Sorry, I did not catch that. Please tap what you feel, or say "I feel fine".');return cbPropose(v,v.join(', '))}
if(s.k==='time'){const r=cbTime(x);if(r.err==='future')return cbBad('That time has not come yet today. Please say the time again.');if(r.err)return cbBad('Sorry, I did not catch the time. Try: 8 in the morning, or 2 hours ago.');return cbPropose(r.t,cbT(r.t))}
if(s.k==='food'){const f=cbFood(x,Object.keys(DISH),new Date().getHours());if(!f.length)return cbBad('I did not catch any food. Please say it again, or tap the foods below.');return cbPropose(f,cbFL(f))}
const r=s.parse(x);if(r.err)return cbBad(r.err);cbPropose(r.val,r.lab)}
const cbFL=f=>f.map(x=>(x.n!==1?x.n+' × ':'')+x.name+' ('+x.type.toLowerCase()+')').join(', ');
function cbBad(m){CB.msg=m;cbStopMic();cbDraw();cbSpeak(m)}
function cbPropose(val,lab){CB.pend={val,lab};cbStopMic();cbDraw();cbSpeak('I heard: '+lab+'. Is that right?',()=>CB.on&&CB.pend&&!CB.noMic&&cbListen())}
function cbAccept(){const p=CB.pend;if(!p)return;cbSet(p.val,p.lab)}
/* summary + save */
function cbSummary(){cbStopMic();CB.pend=null;CB.i=CBSUM;cbDraw();cbSpeak('Thank you. Please check what I wrote down. Then tap Save.')}
function cbSave(){const now=Date.now(),a=CB.a,W=[];let med=0;
if(a.gT==='yes'&&a.gV){const t=a.gW||now,r={t,v:a.gV,c:a.gC||'Random',src:'Care Buddy'};S.g.push(r);if(a.gV<70)W.push(['bad',a.gV<54?'Your sugar was very low. Treat it the way your doctor has advised and recheck soon.':'Your sugar was low. Treat it the way your doctor has advised and recheck soon.']);else if(a.gV>300)W.push(['bad','Your sugar was very high. Drink water and recheck. If you feel sick or drowsy, get help now.'])}
if(a.bT==='yes'&&a.bV){(S.bp=S.bp||[]).push({t:now,s:a.bV[0],d:a.bV[1],src:'Care Buddy'});if(a.bV[0]>=180||a.bV[1]>=120)W.push(['bad','Your blood pressure was very high. Rest and recheck in 5 minutes. If it stays high, or you have chest pain, get help now.'])}
if(a.mT==='yes'&&S.p&&S.p.meds&&S.p.meds.length){const k=dk(now),at=a.mW||now,dd=new Date(at),am=dd.getHours()*60+dd.getMinutes(),due=[];
S.p.meds.forEach((m,mi)=>{for(let s=0;s<m.n;s++){const key=k+'|'+mi+'|'+s;if(!S.d[key])due.push([key,tmin(medTime(mi,s))])}});
let pick=due.filter(x=>x[1]<=am+90);if(!pick.length&&due.length)pick=[due.sort((x,y)=>x[1]-y[1])[0]];pick.forEach(([key])=>{S.d[key]={s:'taken',at,src:'Care Buddy'};med++})}
const meals=[],ms=a.fd||[],slot={Breakfast:8,Lunch:13,Dinner:20,Snack:16};
ms.forEach(f=>{const D=DISH[f.name],m=f.n,r=Math.round,d=new Date(now);d.setHours(slot[f.type]||13,0,0,0);const t=Math.min(+d,now);
const rec=D?{dish:f.name,type:f.type,c:[r(D.c[0]*m),r(D.c[1]*m)],k:[r(D.k[0]*m),r(D.k[1]*m)],gi:D.gi,n:(NUT[f.name]||[0,0,0,0,0]).map(x=>r(x*m)),as:'Told to Care Buddy: '+(m!==1?m+' × ':'')+D.u+'.',src:'told to Care Buddy',alt:D.alt,t}:{dish:f.name,type:f.type,c:[0,0],k:[0,0],gi:'Not set',src:'told to Care Buddy (no estimate)',alt:[],t};
(S.meals=S.meals||[]).push(rec);meals.push(rec)});
const sy=(a.sy||[]).filter(x=>x!=='None'),red=CBSYM.filter(x=>x[2]&&sy.includes(x[0])).map(x=>x[0]);
if(red.length)W.unshift(['bad','You mentioned '+red.join(', ').toLowerCase()+'. This can be serious. If it is happening now, call emergency help.']);
(S.chk=S.chk||[]).push({t:now,glucoseTested:a.gT==='yes',glucose:a.gV||null,glucoseAt:a.gW||null,glucoseType:a.gC||null,symptoms:a.sy||[],bpChecked:a.bT==='yes',bp:a.bV||null,medicineTaken:a.mT==='yes',medicineAt:a.mW||null,foods:ms.map(f=>({name:f.name,n:f.n,type:f.type})),src:'Care Buddy'});
save();CB.done={W,med,meals:meals.length,noMeds:a.mT==='yes'&&!(S.p&&S.p.meds&&S.p.meds.length)};cbDraw();cbSpeak(W.length?'Saved. Please read the important note on the screen.':'All saved. Thank you. Take care.')}
/* screen */
function cbDraw(){if(!CB.on)return;const s=cbCur(),n=cbSteps(),pos=Math.max(1,n.indexOf(s)+1),E=CBE;
const hd=`<header class="cbh"><button class="cbx" id="cbb" aria-label="${CB.i>=CBSUM&&!CB.done?'Back':'Close'}">${cbIc(CB.i>=CBSUM||CB.hist.length?CBI.back:CBI.x,26)}</button><b>${cbIc(CBI.bot,22)} Care Buddy</b><button class="cbx" id="cbm" aria-label="${CB.muted?'Turn voice on':'Turn voice off'}" aria-pressed="${CB.muted}">${cbIc(CB.muted?CBI.mute:CBI.spk,24)}</button></header>`;
if(CB.done){const d=CB.done;E.innerHTML=hd+`<div class="cbm"><div class="cbbub ok">${cbIc(CBI.ok,28)} <b>All saved. Thank you!</b></div>${d.W.map(w=>`<div class="alert" style="border-color:var(--bad);margin:12px 0"><p><b>Important:</b> ${esc(w[1])}</p></div>`).join('')}${d.W.length?'<a class="emerg" href="tel:1122">Call emergency 1122</a>':''}<p class="lbl" style="font-size:1rem">${d.meals?d.meals+' food item'+(d.meals>1?'s':'')+' added. ':''}${d.med?d.med+' medicine dose'+(d.med>1?'s':'')+' ticked. ':''}${d.noMeds?'Add your medicines on the Home screen so I can tick them next time. ':''}</p><button class="btn full cbbig" id="cbf">Finish</button></div>`;
$('#cbf').onclick=cbFinish;$('#cbb').onclick=cbFinish;$('#cbm').onclick=cbMute;return}
if(CB.i>=CBSUM){const rows=cbSteps().filter(x=>CB.lab[x.id]!=null).map(x=>`<div class="cbrow"><span><small>${esc(x.t)}</small><b>${esc(CB.lab[x.id])}</b></span><button class="chip" data-ed="${CBS.indexOf(x)}" aria-label="Change ${esc(x.t)}">Change</button></div>`).join('');
const none=a=>!Object.keys(CB.a).length;
E.innerHTML=hd+`<div class="cbm"><div class="cbbub"><b>Here is what I wrote down</b><span>Check it, then tap Save.</span></div>${rows}<button class="btn full cbbig" id="cbs">Save everything</button><button class="btn sec full cbbig" id="cbc" style="margin-top:10px">Start again</button></div>`;
$('#cbs').onclick=cbSave;$('#cbc').onclick=()=>{CB.a={};CB.lab={};CB.hist=[];CB.i=0;cbAsk()};document.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{cbStopMic();CB.edit=true;CB.i=+b.dataset.ed;cbAsk()});$('#cbb').onclick=cbBack;$('#cbm').onclick=cbMute;return}
let ans='';const cur=CB.a[s.id];
if(CB.pend)ans=`<div class="cbconf"><small>I heard</small><b>${esc(CB.pend.lab)}</b><button class="btn full cbbig" id="cby">Yes, that is right</button><button class="btn sec full cbbig" id="cbn">No, say it again</button></div>`;
else{if(s.k==='yn')ans=`<div class="cbyn">${[['yes','Yes'],['no','No']].map(o=>`<button class="btn cbbig ${o[0]}" data-yn="${o[0]}" aria-pressed="${cur===o[0]}">${o[1]}</button>`).join('')}</div>`;
if(s.k==='ch')ans=s.opts.map(o=>`<button class="chip cbbig cbwide" data-ch="${o[0]}" aria-pressed="${cur===o[0]}">${esc(o[1])}</button>`).join('');
if(s.k==='multi')ans=`<div class="row cbchips">${s.opts.map(o=>`<button class="chip cbbig" data-sy="${esc(o)}" aria-pressed="${(CB.sy||[]).includes(o)}">${esc(o)}</button>`).join('')}</div><button class="chip cbbig cbwide" data-sy="None" aria-pressed="${(CB.sy||[]).includes('None')}">I feel fine</button><button class="btn full cbbig" id="cbsy">Done</button>`;
if(s.k==='time')ans=`<div class="row cbchips">${s.quick.map(o=>`<button class="chip cbbig" data-tq="${o}">${o}</button>`).join('')}</div><label class="lbl" for="cbt">Or pick a time</label><input id="cbt" type="time" class="cbin"><button class="btn full cbbig" id="cbtg" style="margin-top:8px">Use this time</button>`;
if(s.k==='food')ans=`<div class="row cbchips">${['Roti','Plain rice','Daal','Chai with sugar','Chai without sugar','Boiled eggs','Banana','Milk'].map(o=>`<button class="chip" data-fd="${o}">${o}</button>`).join('')}</div>`}
const mic=!CB.pend&&!CB.noMic?`<button class="cbmic${CB.live?' on':''}" id="cbmc" aria-label="${CB.live?'Stop listening':'Tap and speak'}">${cbIc(CBI.mic,34)}</button><div class="cbl" aria-live="polite">${CB.live?'Listening… speak now':'Tap to speak'}<br><span id="cbh">${esc(CB.heard)}</span></div>`:'';
const txt=!CB.pend&&s.k!=='yn'&&s.k!=='ch'&&s.k!=='time'?`<div class="cbtxt"><${s.k==='food'?'textarea rows="2"':'input'} id="cbi" class="cbin" placeholder="Or type here" aria-label="Type your answer" ${s.k==='num'?'inputmode="decimal"':''}>${s.k==='food'?'</textarea>':''}<button class="btn" id="cbsend">OK</button></div>`:'';
E.innerHTML=hd+`<div class="cbm"><div class="cbprog" aria-label="Question ${pos} of ${n.length}">${n.map((_,i)=>`<i class="${i<pos?'on':''}"></i>`).join('')}</div><div class="cbbub"><span class="cbn">Question ${pos} of ${n.length}</span><b>${esc(s.q)}</b>${s.h?`<span>${esc(s.h())}</span>`:''}</div>
<button class="chip cbrep" id="cbr">${cbIc(CBI.spk,20)} Hear again</button>${CB.msg?`<div class="cbmsg" role="alert">${esc(CB.msg)}</div>`:''}${ans}${mic?`<div class="cbmicw">${mic}</div>`:''}${txt}${CB.noMic&&!CB.pend?'<p class="lbl">Voice answers are not available in this browser. You can tap or type.</p>':''}</div>`;
cbBind(s)}
function cbBind(s){const g=x=>$(x);g('#cbb').onclick=cbBack;g('#cbm').onclick=cbMute;g('#cbr')&&(g('#cbr').onclick=()=>{cbStopMic();cbSpeak(s.q,()=>cbListen())});
g('#cby')&&(g('#cby').onclick=cbAccept);g('#cbn')&&(g('#cbn').onclick=()=>{CB.pend=null;cbDraw();cbListen()});
g('#cbmc')&&(g('#cbmc').onclick=()=>{try{speechSynthesis.cancel()}catch(e){}if(CB.live){cbStopMic();cbDraw()}else cbListen()});
document.querySelectorAll('[data-yn]').forEach(b=>b.onclick=()=>cbSet(b.dataset.yn,b.dataset.yn==='yes'?'Yes':'No'));
document.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>cbSet(b.dataset.ch,s.opts.find(o=>o[0]===b.dataset.ch)[1]));
if(s.k==='multi'){CB.sy=CB.sy||(CB.a.sy&&CB.a.sy.slice())||[];document.querySelectorAll('[data-sy]').forEach(b=>b.onclick=()=>{const v=b.dataset.sy;let l=CB.sy;l=v==='None'?(l.includes('None')?[]:['None']):l.filter(x=>x!=='None');if(v!=='None')l=l.includes(v)?l.filter(x=>x!==v):l.concat(v);CB.sy=l;document.querySelectorAll('[data-sy]').forEach(x=>x.setAttribute('aria-pressed',l.includes(x.dataset.sy)))});
g('#cbsy').onclick=()=>{if(!CB.sy.length){CB.msg='Please tap what you feel, or tap "I feel fine".';return cbDraw()}const v=CB.sy.slice();CB.sy=null;cbSet(v,v.join(', '))}}
document.querySelectorAll('[data-tq]').forEach(b=>b.onclick=()=>cbText(b.dataset.tq));
g('#cbtg')&&(g('#cbtg').onclick=()=>{const v=g('#cbt').value;if(!v){CB.msg='Please pick a time first.';return cbDraw()}const[h,m]=v.split(':').map(Number),d=new Date();d.setHours(h,m,0,0);if(+d>Date.now()+6e5){CB.msg='That time has not come yet today.';return cbDraw()}cbPropose(+d,cbT(+d))});
document.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>{const i=g('#cbi');if(i){i.value=(i.value?i.value+', ':'')+b.dataset.fd;i.focus()}});
const send=()=>{const i=g('#cbi');if(i&&i.value.trim())cbText(i.value)};g('#cbsend')&&(g('#cbsend').onclick=send);g('#cbi')&&(g('#cbi').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}})}
function cbMute(){CB.muted=!CB.muted;if(CB.muted){try{speechSynthesis.cancel()}catch(e){}}cbDraw()}
function cbFinish(){cbClose();render();toast('Your check-in is saved')}
function cbClose(){cbStopMic();try{speechSynthesis.cancel()}catch(e){}CB.on=false;CBE.classList.remove('on');document.body.style.overflow='';CBE.innerHTML='';window.__cbOpen=0;const b=$('#bot');b&&b.focus&&b.focus()}
function cbOpen(){CB={on:true,i:0,a:{},lab:{},pend:null,edit:false,muted:CB.muted,heard:'',live:false,msg:'',noMic:!CBSR,hist:[],sy:null};window.__cbOpen=1;CBE.classList.add('on');document.body.style.overflow='hidden';cbAsk()}
$('#bot')&&($('#bot').onclick=cbOpen);
addEventListener('keydown',e=>{if(e.key==='Escape'&&CB.on&&!CB.done)cbClose()});

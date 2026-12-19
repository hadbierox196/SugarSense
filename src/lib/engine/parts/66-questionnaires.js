/* Questionnaires: interactive, one question at a time, with an AI-written overall result */
const QI={
activity:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
zap:'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
drop:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5S12.5 5 12 2c-.5 3-2 5-4 7.5S5 13 5 15a7 7 0 0 0 7 7z"/>',
heart:'<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
foot:'<path d="M8 11c0-3 1.5-4.5 4-4.5s4 1.5 4 4.5c0 2.5-1 3.5-1 6 0 2.2-1.2 3.5-3 3.5S8.5 19.2 9 17C9.5 14.5 8 13.5 8 11z"/><path d="M9 3.5h.01M12 2.5h.01M15 3.5h.01M17.2 5.6h.01" stroke-width="2.6"/>',
walk:'<circle cx="12" cy="5" r="2"/><path d="M12 9v6M7 11l5-2 5 2M9 21l3-6 3 6"/>',
smile:'<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
frown:'<circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2M9 9h.01M15 9h.01"/>',
bulb:'<path d="M9 18h6M10 22h4M15 14c.2-1 .7-1.7 1.5-2.5A5.5 5.5 0 0 0 18 8a6 6 0 0 0-12 0c0 1.5.5 2.5 1.5 3.5.8.8 1.3 1.5 1.5 2.5"/>',
moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
therm:'<path d="M14 4v10.5a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z"/>',
wind:'<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2"/>',
cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
snow:'<path d="M12 2v20M4.9 7l14.2 10M4.9 17 19.1 7"/>',
spin:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
battery:'<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2M6 11v2"/>',
pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
pill:'<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7zM8.5 8.5l7 7"/>',
wave:'<path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/>',
alert:'<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3zM12 9v4M12 17h.01"/>',
ok:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
mid:'<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>',
bad:'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
up:'<path d="m22 7-8.5 8.5-5-5L2 17M16 7h6v6"/>',
down:'<path d="m22 17-8.5-8.5-5 5L2 7M16 17h6v-6"/>',
flat:'<path d="M5 12h14"/>',
spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>',
check:'<path d="M20 6 9 17l-5-5"/>',
doc:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5"/>'};
const O3=['Not at all','Sometimes','Often'],OY=['No','Not sure','Yes'],OI=['ok','mid','bad'];
const AI0={Nerves:'zap',Eyes:'eye',Kidneys:'drop',Feet:'foot',Circulation:'heart',Memory:'bulb'};
const QZD=[
{k:'q',n:'Quick check',ic:'activity',m:'1 min',iv:30,gr:1,d:'A fast scan of your nerves, eyes, kidneys, feet, circulation and memory.',qs:[
{a:'Nerves',i:'zap',t:'Do your feet tingle, burn or feel numb?',s:'tingling, burning or numb feet',h:'Long-term high sugar can irritate the nerves in the feet.'},
{a:'Nerves',i:'moon',t:'Does burning or stabbing pain in your feet wake you at night?',s:'night-time foot pain',h:'Nerve pain is often worse at night.'},
{a:'Eyes',i:'eye',r:'eye3',t:'Do you see floaters, dark patches or blurry areas?',s:'floaters, dark patches or blur',h:'Small blood vessels in the eye can change with diabetes.'},
{a:'Kidneys',i:'moon',t:'Do you wake at night to pass urine more than twice?',s:'waking often to pass urine',h:'This can be a sign of high sugar or kidney strain.'},
{a:'Kidneys',i:'cloud',r:'ankle',t:'Do you notice swelling in your feet or puffiness around your eyes?',s:'swelling in feet or around eyes',h:'Kidneys that are under strain can hold on to extra fluid.'},
{a:'Feet',i:'foot',r:'sore',t:'Do you have a foot sore that is slow to heal?',s:'slow-healing foot sore',h:'Foot sores can get worse quickly with diabetes.',f:'A foot sore that is red, hot, smelly or painful needs a doctor soon.'},
{a:'Circulation',i:'heart',t:'Do your legs cramp when walking and ease when you rest?',s:'leg cramps on walking',h:'This can point to narrowed blood vessels in the legs.'},
{a:'Memory',i:'bulb',t:'Do you often forget recent things or lose your way?',s:'forgetting or losing your way',h:'Sugar swings can affect memory and focus.'}]},
{k:'foot',n:'Foot check',ic:'foot',m:'1 min',iv:7,d:'Look at both feet in good light, then answer what you see and feel.',pre:'Check the soles, heels and between the toes. A mirror helps.',qs:[
{i:'sun',o:OY,r:'red',t:'Any redness or colour change on your feet?',s:'redness or colour change',h:'Colour changes can be an early sign of pressure or infection.'},
{i:'sun',o:OY,r:'crack',t:'Any dry or cracked skin on your heels or soles?',s:'dry or cracked skin',h:'Cracks let germs in.'},
{i:'drop',o:OY,r:'blister',t:'Any blisters?',s:'blisters',h:'Blisters often come from shoes that rub.'},
{i:'alert',o:OY,r:'sore',t:'Any cut, sore or broken skin?',s:'cut or sore',h:'Even a small cut needs care when you have diabetes.',f:'A cut or sore that is red, hot, smelly or not healing needs a doctor soon.'},
{i:'cloud',o:OY,r:'ankle',t:'Any swelling in one or both feet?',s:'foot swelling',h:'Swelling in one foot only is worth a check.'},
{i:'foot',o:OY,r:'nails',t:'Any toenails that are thick, dark or growing into the skin?',s:'nail changes',h:'Nail problems can lead to sores.'},
{i:'therm',o:OY,r:'warm',t:'Does one part of a foot feel warmer than the rest?',s:'one warm spot',h:'A warm spot can mean inflammation or infection.',f:'A hot, swollen foot should be looked at by a doctor soon.'}],
tp:['Check both feet every day, including between the toes.','Wear clean socks and shoes that fit. Never walk barefoot.','Use moisturiser on dry skin, but not between the toes.','Show a doctor any sore that is not healing.']},
{k:'nerve',n:'Nerve check',ic:'zap',m:'1 min',iv:30,d:'Questions about numbness, tingling and pain in your feet, legs and hands.',qs:[
{i:'foot',t:'Do your feet feel numb, or like they are asleep?',s:'numb feet',h:'Numbness is the most common sign of nerve change.'},
{i:'zap',t:'Do you feel pins and needles or tingling in your feet or legs?',s:'tingling in feet or legs',h:'Tingling can come before numbness.'},
{i:'flame',t:'Do you get burning, stabbing or electric pains in your legs or feet?',s:'burning or stabbing pain',h:'Nerve pain feels different from muscle pain.'},
{i:'therm',t:'Do you miss a small cut, a blister or hot bath water on your feet?',s:'not noticing heat or small injuries',h:'Losing feeling means injuries can go unseen.',f:'If you cannot feel injuries, check your feet daily and tell your doctor.'},
{i:'snow',t:'Are your feet very sensitive, even to socks or bedsheets?',s:'very sensitive feet',h:'Touch can hurt when nerves are over-active.'},
{i:'pill',t:'Do your hands tingle, or do you drop things?',s:'hand tingling or weakness',h:'Nerves in the hands can be affected too.'}],
tp:['Check your feet every day, and test bath water with your elbow.','Wear shoes or slippers indoors.','Keep your sugar steady. It protects your nerves.','Ask your doctor for a foot nerve test once a year.']},
{k:'eye',n:'Eye check',ic:'eye',m:'1 min',iv:90,d:'Questions about changes in your vision. A phone cannot see the back of your eye.',pre:'Wear your usual glasses. Cover one eye at a time if you are unsure.',qs:[
{i:'eye',r:'blur',t:'Is your vision blurry, or does it change from day to day?',s:'blurry or changing vision',h:'Blur that comes and goes can follow sugar swings.'},
{i:'eye',r:'floaters',t:'Do you see floaters, spots or cobwebs?',s:'floaters or spots',h:'New floaters can mean bleeding inside the eye.'},
{i:'cloud',r:'patch',t:'Is there a dark or empty patch in your vision?',s:'dark or missing patch',h:'Patches can come from damage to the retina.',f:'A new dark patch or curtain over your vision needs an eye doctor today.'},
{i:'wave',r:'grid',t:'Do straight lines look wavy or bent?',s:'wavy or bent lines',h:'This can be a sign of swelling in the centre of the retina.'},
{i:'moon',t:'Is it hard to see in dim light or at night?',s:'poor night vision',h:'Night vision can fade early.'},
{i:'sun',t:'Did your vision suddenly change or get worse?',s:'sudden vision change',h:'Sudden change is more worrying than slow change.',f:'A sudden change in vision needs an eye doctor the same day.'}],
tp:['Book a dilated eye exam if you have not had one this year.','Keep sugar and blood pressure steady to protect your eyes.','Do not wait for the next visit if vision changes suddenly.']},
{k:'kidney',n:'Kidney check',ic:'drop',m:'1 min',iv:90,d:'Questions about urine, swelling and tiredness, which can hint at kidney strain.',qs:[
{i:'drop',r:'foam',t:'Is your urine foamy or bubbly?',s:'foamy urine',h:'Foam can mean protein is leaking into the urine.'},
{i:'moon',t:'Do you pass urine more than twice at night?',s:'frequent night urination',h:'Kidneys that are under strain may not hold urine well.'},
{i:'cloud',r:'ankle',t:'Do you have swelling in your ankles, feet or around your eyes?',s:'swelling in ankles, feet or eyes',h:'Extra fluid can build up when kidneys struggle.'},
{i:'battery',t:'Do you feel unusually tired or weak?',s:'unusual tiredness',h:'Tiredness has many causes, kidneys are one of them.'},
{i:'sun',t:'Is your skin dry and itchy all over?',s:'dry, itchy skin',h:'Waste build-up can make skin itch.'},
{i:'drop',r:'urine',t:'Is your urine dark, red or brown?',s:'dark, red or brown urine',h:'Colour changes can mean blood or infection.',f:'Red or brown urine needs a doctor soon. See care now if you also feel unwell.'},
{i:'frown',t:'Do you feel sick or lose your appetite?',s:'nausea or poor appetite',h:'Waste build-up can upset the stomach.'}],
tp:['Ask for a urine ACR test and an eGFR blood test once a year.','Keep blood pressure and sugar in your target range.','Ask your doctor before using painkiller tablets often.']},
{k:'heart',n:'Heart and circulation',ic:'heart',m:'1 min',iv:30,d:'Questions about your chest, breathing, heartbeat and blood flow to the legs.',qs:[
{i:'heart',t:'Do you get chest pain, pressure or tightness when you walk or climb stairs?',s:'chest pain or tightness on effort',h:'Diabetes raises the chance of heart disease.',f:'If chest pain is happening now, lasts more than a few minutes or comes with sweating, or pain in your arm or jaw, call emergency services now.'},
{i:'wind',t:'Are you short of breath doing things that used to be easy?',s:'new breathlessness',h:'Breathlessness can be a sign the heart is working harder.'},
{i:'activity',t:'Does your heart race, flutter or skip beats?',s:'racing or skipping heartbeat',h:'Palpitations can also come from low sugar.'},
{i:'walk',t:'Do your calves cramp when you walk and ease when you rest?',s:'calf cramps on walking',h:'This can point to narrowed leg arteries.'},
{i:'snow',t:'Are your feet or legs cold, pale or bluish?',s:'cold or pale feet',h:'Poor blood flow can make feet cold.'},
{i:'spin',t:'Do you feel dizzy or faint when you stand up?',s:'dizziness on standing',h:'Blood pressure can drop on standing.'},
{i:'moon',t:'Do you wake at night short of breath, or need extra pillows?',s:'breathless at night',h:'This can be a sign of fluid on the lungs.'}],
tp:['Tell your doctor about chest pain or breathlessness, even if it passes.','Keep blood pressure, cholesterol and sugar in range.','Walk a little each day if your doctor says it is safe.']},
{k:'balance',n:'Balance and walking',ic:'walk',m:'1 min',iv:30,d:'Questions about steadiness, falls and dizziness.',qs:[
{i:'alert',o:['No','Once','More than once'],t:'Have you fallen or nearly fallen in the last 2 weeks?',s:'a fall or near-fall',h:'Falls are a key sign that balance needs help.',f:'If you hurt yourself in a fall, get checked.'},
{i:'moon',t:'Do you feel unsteady when walking in the dark or on uneven ground?',s:'unsteady in the dark or on uneven ground',h:'Feet send balance signals, and nerve change can dull them.'},
{i:'walk',t:'Do you hold on to walls or furniture when you walk?',s:'holding on to furniture',h:'Needing support is a clue about balance.'},
{i:'battery',t:'Do your legs feel weak or heavy?',s:'weak or heavy legs',h:'Leg strength matters for steady walking.'},
{i:'spin',t:'Do you feel dizzy when you stand up fast?',s:'dizziness on standing',h:'Blood pressure can drop on standing.'},
{i:'pin',t:'Do you avoid going out because you worry about falling?',s:'avoiding going out for fear of falling',h:'Fear of falling can make you less active.'}],
tp:['Wear shoes that grip and fit well.','Use night lights and remove loose rugs.','Stand up slowly. Sit for a moment first.','Ask your doctor about balance or strength exercises.']},
{k:'mind',n:'Mind and mood',ic:'smile',m:'1 min',iv:30,d:'Questions about memory, mood and how you cope with diabetes.',qs:[
{i:'bulb',a:'Memory',t:'Do you forget recent talks or appointments?',s:'forgetting recent things',h:'Sugar swings can affect memory.'},
{i:'pin',a:'Memory',t:'Do you lose your way in places you know well?',s:'losing your way',h:'Getting lost is worth mentioning to a doctor.'},
{i:'pill',a:'Memory',t:'Is it hard to keep track of your medicines?',s:'trouble tracking medicines',h:'A pill box or reminders can help.'},
{i:'cloud',a:'Mood',t:'Do you feel little interest in things you usually enjoy?',s:'loss of interest',h:'Low interest is a common sign of low mood.'},
{i:'frown',a:'Mood',t:'Do you feel down, sad or hopeless?',s:'feeling down or hopeless',h:'Low mood is common with long-term illness, and treatable.'},
{i:'battery',a:'Mood',t:'Do you feel worn out by managing diabetes?',s:'diabetes burnout',h:'Diabetes burnout is real and common.'},
{i:'moon',a:'Mood',t:'Do you have trouble sleeping, or sleep far too much?',s:'sleep trouble',h:'Sleep and sugar affect each other.'}],
tp:['Tell your doctor about low mood or memory changes. They can help.','Talk to someone you trust. You do not have to cope alone.','If you feel confused, check your sugar first.','Reminders and a pill box can help with medicines.']}];
const qzDef=k=>QZD.find(d=>d.k===k),qzRec=k=>SCR()[k];
const qzLv=o=>o.l!=null?o.l:o.r?Math.max(0,...o.r.map(x=>x[1])):o.n?1:0;
const qzPill=(l,due)=>{const r=RL(l);return`<span class="pill s-${r[1]}">${lu(QI[['ok','mid','alert'][l]],14)}${r[0]}${due?' · retest':''}</span>`};
const qzDue=d=>{const o=qzRec(d.k);return!o||Date.now()-o.t>d.iv*DAY};
const qzNext=()=>{const s=QZD.filter(d=>!qzRec(d.k));if(s.length)return s[0];const o=QZD.filter(qzDue).sort((a,b)=>qzRec(a.k).t+a.iv*DAY-qzRec(b.k).t-b.iv*DAY);return o[0]||null};
const hap=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};
function tests(){const LB=LAB();if(!LB.hba1c&&S.p&&S.p.a1cDate)LB.hba1c=S.p.a1cDate;const sc=SCR(),n=QZD.length,dn=QZD.filter(d=>sc[d.k]&&!qzDue(d)).length,any=QZD.some(d=>sc[d.k]),nx=qzNext(),C=2*Math.PI*26;
return`<div class="card qzhero"><div class="qzring"><svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--bd)" stroke-width="7"/><circle class="qzrc" cx="32" cy="32" r="26" fill="none" stroke="var(--pri)" stroke-width="7" stroke-linecap="round" transform="rotate(-90 32 32)" style="--c:${C.toFixed(1)};--d:${(C*(1-dn/n)).toFixed(1)}"/></svg><b class="num">${dn}/${n}</b></div><div><h3>Health check-ins</h3><p class="lbl">${dn===n?'All up to date. Nice work.':'Short questions, one at a time. About a minute each.'}</p></div></div>
${nx?`<button class="btn full qzgo" data-qz="${nx.k}">${lu(QI[nx.ic],20)}${qzRec(nx.k)?'Retake':'Start'} · ${nx.n}</button>`:''}
${any?`<button class="btn sec full qzall" id="qzall">${lu(QI.spark,18)}Overall result</button>`:''}
<div class="grid qzg">${QZD.map(d=>{const o=qzRec(d.k);return`<button class="card tap qzcard${d.gr?' wide':''}" data-qz="${d.k}"><span class="qzti">${lu(QI[d.ic],24)}</span><b>${d.n}</b><span class="lbl">${d.qs.length} questions · ${d.m}</span>${o?qzPill(qzLv(o),qzDue(d)):'<span class="pill s-na">New</span>'}</button>`}).join('')}</div>
<div class="card" style="margin-top:12px"><h3>Yearly checks a phone cannot do</h3><p class="lbl">Dilated eye exam · Urine ACR and eGFR blood test · Clinic foot exam with monofilament</p></div>
<button class="btn sec full" id="slb2" style="margin-top:12px">Doctor slip</button>`}
let QZS={k:null,i:-1,a:[],v:'i',dir:1,lock:0};
function qzShell(t){FSon=true;FSE.classList.add('on');document.body.style.overflow='hidden';$('#tft').textContent=t;FSback=()=>QZS.v==='q'?qzPrev():close();FSpush()}
function qzOpen(k){const d=qzDef(k);if(!d)return;QZS={k,i:-1,a:[],v:'i',dir:1,lock:0};qzShell(d.n);qzIntro()}
function qzIntro(){const d=qzDef(QZS.k),o=qzRec(d.k);QZS.v='i';QZS.i=-1;
open(`<div class="qz qzin"><div class="qzbig">${lu(QI[d.ic],44)}</div><h2>${d.n}</h2><p class="qzd">${d.d}</p><div class="qzmeta"><span>${lu(QI.clock,14)}${d.qs.length} questions · ${d.m}</span><span>${lu(QI.cal,14)}Think about the last 2 weeks</span></div>${o?`<p class="lbl" style="text-align:center">Last time: ${qzPill(qzLv(o),0)}</p>`:''}${d.pre?`<p class="tfn">${lu(QI.info,16)}<span>${d.pre}</span></p>`:''}<button class="btn full" id="qzs" style="margin-top:auto">Let’s start</button><p class="lbl" style="text-align:center;margin-top:10px">Screening only. This is not a diagnosis.</p></div>`);
$('#qzs').onclick=()=>{QZS.i=0;QZS.dir=1;qzAsk()}}
function qzAsk(){const d=qzDef(QZS.k),i=QZS.i,q=d.qs[i],n=d.qs.length,o=q.o||O3,cur=QZS.a[i],ref=qzRef(q);QZS.v='q';QZS.lock=0;
open(`<div class="qz"><div class="qzp" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i+1}"><i style="--a:${i/n*100}%;--b:${(i+1)/n*100}%"></i></div><div class="qzc"><span>${i+1} of ${n}${i===n-1&&n>1?' · last one':i===n>>1&&n>3?' · halfway':''}</span>${q.a?`<span class="qzt">${lu(QI[AI0[q.a]||'smile'],14)}${q.a}</span>`:''}</div>
<div class="qzq${QZS.dir<0?' b':''}${ref?' qzv':''}">${ref?'':`<div class="qzi">${lu(QI[q.i],40)}</div>`}<h2>${q.t}</h2></div>${ref}
<details class="qzw"><summary>${lu(QI.info,16)}Why we ask</summary><p>${q.h}</p></details>
<div class="qza" role="group" aria-label="Answer">${o.map((x,j)=>`<button class="qzo l${j}${cur===j?' on':''}" data-a="${j}"><span class="qzoi">${lu(QI[OI[j]],26)}</span><b>${x}</b><kbd>${j+1}</kbd></button>`).join('')}</div></div>`);
document.querySelectorAll('.qzo').forEach(b=>b.onclick=()=>qzPick(+b.dataset.a))}
function qzPick(j){if(QZS.lock)return;QZS.lock=1;const d=qzDef(QZS.k);QZS.a[QZS.i]=j;hap();const b=document.querySelector('.qzo[data-a="'+j+'"]');b&&b.classList.add('on');
setTimeout(()=>{if(!FSon||QZS.v!=='q')return;if(QZS.i+1<d.qs.length){QZS.i++;QZS.dir=1;qzAsk()}else qzDone()},320)}
function qzPrev(){if(QZS.i>0){QZS.i--;QZS.dir=-1;qzAsk()}else qzIntro()}
addEventListener('keydown',e=>{if(FSon&&QZS.v==='q'&&/^[1-3]$/.test(e.key)){const b=document.querySelector('.qzo[data-a="'+(+e.key-1)+'"]');b&&b.click()}});
function qzScore(d,a){const mx=d.qs.length*2,sc=a.reduce((s,x)=>s+x,0);let r=null,l;
if(d.gr||d.qs.some(q=>q.a)){const g={};d.qs.forEach((q,i)=>{(g[q.a]=g[q.a]||[]).push(a[i])});r=Object.keys(g).map(k=>{const s=g[k].reduce((x,y)=>x+y,0);return[k,!s?0:s/(2*g[k].length)>.5?2:1]});l=Math.max(...r.map(x=>x[1]))}
else{const fo=d.qs.some((q,i)=>q.f&&a[i]===2),fs=d.qs.some((q,i)=>q.f&&a[i]>0);l=fo||sc/mx>.5?2:sc<=1&&!fs?0:1}
return{l,sc,mx,r}}
function qzDone(){const d=qzDef(QZS.k),a=QZS.a.slice(),R=qzScore(d,a),old=qzRec(d.k),pl=old?qzLv(old):null;
const fl=d.qs.map((q,i)=>a[i]>0?q.s+(a[i]===2?' (often)':''):null).filter(Boolean);
SCR()[d.k]={t:Date.now(),l:R.l,sc:R.sc,mx:R.mx,r:R.r,a,fl};save();QZS.v='r';
const T=[['Looking good','Nothing here raised a flag. Keep up your routine.','check'],['Worth mentioning','A few answers stood out. Mention them at your next visit.','info'],['Please talk to a doctor','Several answers stood out. Book a visit in the next few weeks.','alert']][R.l],c=RL(R.l)[1],
cmp=pl==null?'':pl>R.l?['down','Better than last time']:pl<R.l?['up','Higher than last time']:['flat','Same as last time'],
urg=d.qs.map((q,i)=>q.f&&a[i]>0?q.f:'').filter(Boolean),nx=qzNext(),
body=R.r?R.r.map(x=>`<div class="qzar c-${RL(x[1])[1]}"><span class="qzai">${lu(QI[AI0[x[0]]||'smile'],20)}</span><div><b>${x[0]}</b><div class="qzbar"><i style="--w:${[12,55,100][x[1]]}%"></i></div></div>${qzPill(x[1],0)}</div>`).join(''):
fl.length?`<h3>What stood out</h3>${d.qs.map((q,i)=>a[i]>0?`<div class="qzar c-${a[i]===2?'bad':'hi'}"><span class="qzai">${lu(QI[q.i],20)}</span><div><b>${q.s[0].toUpperCase()+q.s.slice(1)}</b><div class="qzbar"><i style="--w:${a[i]===2?100:55}%"></i></div></div><span class="lbl">${(q.o||O3)[a[i]]}</span></div>`:'').join('')}`:'<p class="lbl" style="text-align:center">No answers stood out.</p>',
tips=R.l>0&&d.tp?`<h3>What you can do</h3><ul class="qzl">${d.tp.map(x=>`<li>${lu(QI.check,16)}<span>${x}</span></li>`).join('')}</ul>`:'';
open(`<div class="qz"><div class="qzr c-${c}"><div class="qzbd">${lu(QI[T[2]],44)}</div><h2>${T[0]}</h2><p>${T[1]}</p>${cmp?`<span class="qzcmp">${lu(QI[cmp[0]],14)}${cmp[1]}</span>`:''}</div>
${urg.map(u=>`<div class="alert"><b>Important.</b> ${u}</div>`).join('')}${body}${tips}
<p class="lbl" style="margin-top:12px">Screening only, not a diagnosis. Retake in about ${d.iv} days.</p>
<div class="qzbt"><button class="btn full" id="qzd">Done</button>${nx&&nx.k!==d.k?`<button class="btn sec full" id="qzn">${lu(QI[nx.ic],18)}Next: ${nx.n}</button>`:''}<button class="btn sec full" id="qzf">${lu(QI.spark,18)}Overall result</button></div></div>`);
$('#qzd').onclick=close;$('#qzf').onclick=qzFinal;$('#qzn')&&($('#qzn').onclick=()=>qzOpen(nx.k))}
/* Overall result across every questionnaire that has been done */
function qzAll(){return QZD.filter(d=>qzRec(d.k)).map(d=>{const o=qzRec(d.k),fl=o.fl||(o.r?o.r.filter(x=>x[1]).map(x=>x[0]):[]);return{d,o,l:qzLv(o),fl}})}
function qzSummary(dt){return qzAll().map(x=>`${x.d.n} ${RL(x.l)[0]}${x.fl.length?' ('+x.fl.join(', ')+')':''} ${dt(x.o.t)}`)}
function qzRule(L){const hi=L.filter(x=>x.l===2).map(x=>x.d.n.replace(/ check$/,'').toLowerCase()),md=L.filter(x=>x.l===1).map(x=>x.d.n.replace(/ check$/,'').toLowerCase());
return hi.length?`Your answers stood out most in these areas: ${hi.join(', ')}. Please book a visit with your doctor in the next few weeks and share this result.`:md.length?`A few answers stood out in these areas: ${md.join(', ')}. Mention them at your next visit.`:'Nothing stood out in the questionnaires you finished. Keep up your routine and retake them regularly.'}
async function qzFinal(){const L=qzAll();if(!L.length){toast('Finish a questionnaire first');return}
const tot=Math.max(...L.map(x=>x.l)),c=RL(tot)[1],left=QZD.length-L.length;qzShell('Overall result');QZS.v='f';
open(`<div class="qz"><div class="qzr c-${c}"><div class="qzbd">${lu(QI[['check','info','alert'][tot]],44)}</div><h2>${['Looking good','Worth mentioning','Please talk to a doctor'][tot]}</h2><p>Based on ${L.length} of ${QZD.length} questionnaires.</p></div>
${L.map(x=>`<div class="qzar c-${RL(x.l)[1]}"><span class="qzai">${lu(QI[x.d.ic],20)}</span><div><b>${x.d.n}</b><div class="qzbar"><i style="--w:${[12,55,100][x.l]}%"></i></div></div>${qzPill(x.l,qzDue(x.d))}</div>`).join('')}
<div class="card qzai2" style="margin-top:14px"><div class="lbl">${lu(QI.spark,14)} Summary</div><div id="qzsum" role="status" aria-live="polite"><div class="qzsk"></div><div class="qzsk s"></div></div></div>
${left?`<p class="lbl">${left} more ${left>1?'questionnaires':'questionnaire'} would make this result more complete.</p>`:''}
<p class="lbl" style="margin-top:8px">Screening only, not a diagnosis. Written from your answers.</p>
<div class="qzbt"><button class="btn full" id="qzd">Done</button><button class="btn sec full" id="qzsl">${lu(QI.doc,18)}Add to doctor slip</button></div></div>`);
$('#qzd').onclick=close;$('#qzsl').onclick=()=>{QZS.v='x';$('#tft').textContent='Doctor slip';FSback=null;slipSheet('Screening')};
const data=L.map(x=>({check:x.d.n,level:RL(x.l)[0],stood_out:x.fl,done:new Date(x.o.t).toLocaleDateString()}));
const r=await ai('Write a short, calm overall result across all of these screening questionnaires, using only the data. Start with the main message, then name the areas that stood out in plain words. Say which areas to mention to a doctor and why it helps. Do not diagnose or suggest treatment or medicine changes. Keep it under 90 words.',{checks:data,glucose_unit:unit()},'{"status","confidence","escalate","notes","summary":"string","ask_doctor":["string, up to 4 short questions"]}');
const el=$('#qzsum');if(!el||QZS.v!=='f')return;
if(r&&r.status==='ok'&&r.summary){el.innerHTML=`<p style="margin:6px 0 0">${esc(r.summary)}</p>${Array.isArray(r.ask_doctor)&&r.ask_doctor.length?`<div class="lbl" style="margin-top:10px">Questions to ask your doctor</div><ul class="qzl">${r.ask_doctor.slice(0,4).map(x=>`<li>${lu(QI.check,16)}<span>${esc(x)}</span></li>`).join('')}</ul>`:''}${r.escalate?'<div class="alert"><b>Please see a doctor soon.</b></div>':''}`}
else el.innerHTML=`<p style="margin:6px 0 0">${esc(qzRule(L))}</p><p class="lbl" style="margin-top:6px">AI summary is unavailable here, so this was written from your levels.</p>`}

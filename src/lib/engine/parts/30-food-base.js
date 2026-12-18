/* Food */
/* Pre-embedded dish library: [name, category, carbs g lo/hi, kcal lo/hi, glycemic impact, normal portion, [protein,fat,fibre,sugar g, sodium mg], swaps] */
const DL=[
['Roti','Staples',15,20,100,130,'Medium','1 roti',[3,1,3,0,150],[['Millet (bajra) roti',3,6,'Slower-release carbs']]],
['Plain rice','Staples',45,60,200,260,'High','1 bowl',[4,0,1,0,5],[['Brown rice, smaller bowl',10,20,'More fibre, slower rise'],['Daal with salad, no rice',30,45,'Fewer carbs']]],
['Brown rice','Staples',35,45,170,220,'Medium','1 bowl',[5,2,4,0,5],[['Daal with salad, no rice',20,30,'Fewer carbs']]],
['Naan','Staples',45,55,260,320,'High','1 naan',[8,5,2,3,450],[['Roti instead of naan',25,40,'Fewer carbs']]],
['Plain paratha','Staples',25,32,250,320,'High','1 paratha',[5,12,2,1,300],[['Roti instead of paratha',8,15,'Less oil, fewer carbs']]],
['Halwa puri','Breakfast',100,130,800,1000,'High','1 plate (2 puri, halwa, chana)',[14,45,6,20,500],[['Omelette with 1 roti',60,90,'Protein-led breakfast'],['Chana chaat with 1 roti',50,70,'More fibre']]],
['Aloo paratha','Breakfast',35,45,300,400,'High','1 paratha',[6,16,4,1,400],[['Plain roti with omelette',15,25,'Fewer carbs']]],
['Omelette','Breakfast',1,3,150,220,'Low','2-egg omelette',[13,15,0,1,350],[]],
['Boiled eggs','Breakfast',1,2,140,160,'Low','2 eggs',[12,10,0,1,140],[]],
['Oats porridge','Breakfast',25,35,150,220,'Medium','1 bowl',[6,4,4,2,100],[]],
['Chana chaat','Breakfast',30,40,200,280,'Medium','1 bowl',[10,6,9,4,500],[]],
['Plain yogurt (dahi)','Breakfast',6,10,80,120,'Low','1 small bowl',[5,4,0,6,70],[]],
['Daal','Mains',18,25,150,200,'Low','1 bowl',[10,6,6,2,400],[['Moong daal (lighter)',3,6,'Gentler on sugar']]],
['Rajma','Mains',30,38,220,300,'Medium','1 bowl',[11,6,9,3,500],[]],
['Chana masala','Mains',35,45,280,350,'Medium','1 bowl',[12,8,10,5,600],[]],
['Nihari','Mains',10,15,350,450,'Low','1 bowl, no naan',[30,25,1,1,800],[['Chicken yakhni soup',3,8,'Lighter']]],
['Chicken karahi','Mains',8,12,300,400,'Low','1 bowl',[28,18,1,3,700],[]],
['Chicken korma','Mains',10,15,350,450,'Low','1 bowl',[25,28,1,4,750],[]],
['Chicken biryani','Mains',60,80,550,700,'High','1 plate',[25,25,3,2,900],[['Chicken karahi with 1 roti',25,45,'Protein-rich, fewer carbs'],['Chicken pulao, brown rice',10,20,'Slower-release carbs']]],
['Chicken pulao','Mains',50,65,450,600,'High','1 plate',[22,18,2,1,800],[['Chicken karahi with 1 roti',20,35,'Protein-rich, fewer carbs']]],
['Haleem','Mains',25,35,300,400,'Medium','1 bowl',[20,15,5,2,800],[]],
['Aloo gobi','Mains',15,22,150,220,'Medium','1 bowl',[3,9,4,3,450],[]],
['Mixed vegetable sabzi','Mains',12,18,120,200,'Low','1 bowl',[3,8,4,4,400],[]],
['Saag','Mains',10,14,180,260,'Low','1 bowl',[6,13,5,2,500],[]],
['Chicken tikka','Mains',3,6,200,300,'Low','4 pieces',[28,12,1,2,600],[]],
['Seekh kebab','Mains',2,5,200,280,'Low','2 kebabs',[18,16,1,1,600],[]],
['Green salad','Mains',5,10,30,60,'Low','1 plate',[1,0,3,4,20],[]],
['Samosa','Snacks',20,28,250,300,'High','1 piece',[5,17,2,1,350],[['Chana chaat, small bowl',5,10,'More fibre']]],
['Pakora','Snacks',14,20,180,250,'High','4 pieces',[4,14,2,1,300],[['Roasted chana, small handful',3,8,'More fibre, less oil']]],
['Fruit chaat','Snacks',25,35,110,160,'Medium','1 bowl',[1,0,4,20,10],[]],
['Roasted chana','Snacks',15,20,100,130,'Low','1 handful (30 g)',[6,2,5,2,10],[]],
['Almonds','Snacks',3,4,160,180,'Low','1 handful (28 g)',[6,14,3,1,0],[]],
['Banana','Snacks',25,30,100,120,'Medium','1 medium',[1,0,3,14,1],[]],
['Apple','Snacks',20,25,80,100,'Low','1 medium',[0,0,4,17,2],[]],
['Tea biscuits','Snacks',12,16,90,120,'High','2 biscuits',[1,4,0,5,80],[['Roasted chana, small handful',0,4,'More fibre']]],
['Gulab jamun','Sweets',18,25,150,200,'High','1 piece',[3,8,0,22,40],[['One small fruit or a few nuts',8,15,'Less sugar']]],
['Kheer','Sweets',35,45,250,330,'High','1 small bowl',[6,8,0,28,80],[]],
['Suji halwa','Sweets',40,55,300,400,'High','1 small bowl',[3,14,1,28,60],[]],
['Jalebi','Sweets',20,30,150,220,'High','2 pieces',[1,6,0,24,20],[]],
['Chai with sugar','Drinks',8,14,60,110,'Medium','1 cup',[2,3,0,12,40],[['Chai, no sugar',8,14,'No added sugar']]],
['Chai without sugar','Drinks',4,6,40,70,'Low','1 cup',[2,2,0,4,40],[]],
['Sweet lassi','Drinks',35,45,250,320,'High','1 glass',[7,6,0,35,100],[['Salted lassi',25,35,'Much less sugar']]],
['Salted lassi','Drinks',8,12,100,140,'Low','1 glass',[6,4,0,8,400],[]],
['Sugarcane juice','Drinks',40,50,160,200,'High','1 glass',[0,0,0,40,15],[['Plain water with lemon, no sugar',40,50,'No sugar']]],
['Soft drink','Drinks',35,40,140,160,'High','1 can (330 ml)',[0,0,0,35,15],[['Sparkling water with lemon',35,40,'No sugar']]],
['Milk','Drinks',10,14,120,160,'Low','1 glass',[8,7,0,12,100],[]]];
const DISH={},NUT={},CATS=['Breakfast','Staples','Mains','Snacks','Sweets','Drinks'];
DL.forEach(d=>{DISH[d[0]]={g:d[1],c:[d[2],d[3]],k:[d[4],d[5]],gi:d[6],u:d[7],alt:d[9]};NUT[d[0]]=d[8]});
const PORT=[['Half',.5],['Normal',1],['Large',1.5],['Double',2]],MT=['Breakfast','Lunch','Dinner','Snack'];
let pm=1,mt='Lunch';
function calc(n,m,note){const D=DISH[n];if(!D)return null;let cf=1,kf=1,as='Normal portion = '+D.u+'.';const t=note.toLowerCase();
if(/low.?carb|millet|bajra|multigrain/.test(t)){cf=.75;as+=' Assumed low-carb flour cuts carbs by about a quarter.'}
if(/less oil/.test(t)){kf=.88;as+=' Assumed less oil cuts calories by about 12%.'}
if(/no sugar/.test(t)&&/chai/i.test(n)&&!/without/i.test(n)){cf=.1;as+=' Assumed no sugar added.'}
const r=Math.round;return{n:(NUT[n]||[0,0,0,0,0]).map(x=>r(x*m)),c:[r(D.c[0]*m*cf),r(D.c[1]*m*cf)],k:[r(D.k[0]*m*kf),r(D.k[1]*m*kf)],gi:D.gi,as,conf:'medium',alt:D.alt}}
function food0(){const td=(S.meals||[]).filter(m=>dk(m.t)===dk(Date.now())).sort((a,b)=>a.t-b.t),a=td.reduce((s,m)=>s+m.c[0],0),b=td.reduce((s,m)=>s+m.c[1],0),last=(S.meals||[])[(S.meals||[]).length-1];
return`<h1>Food</h1><div class="card"><div class="lbl">Today’s carbs (estimate)</div><div class="num" style="font-size:2.4rem">${a}–${b} g</div><div aria-hidden="true" style="height:8px;border-radius:9px;background:var(--bd);overflow:hidden"><div style="height:100%;width:${Math.min(100,b/1.8)}%;background:var(--sec)"></div></div><div class="lbl">General guidance: about 180 g a day, or 45–60 g per meal. Use your dietitian’s targets if you have them.</div></div>
<button class="btn full" id="lm" style="margin-bottom:12px">Log a meal</button>
<div class="card"><h3>Today’s meals</h3>${td.length?td.map(m=>`<div class="med"><div><b>${esc(m.dish)}</b><div class="lbl">${m.type} · ${m.src} · ${m.gi} glycemic impact</div></div><div class="num" style="font-size:1.3rem">${m.c[0]}–${m.c[1]} g</div></div>`).join(''):'<div class="empty">No meals yet. Log your first one.</div>'}</div>
${last&&last.alt&&last.alt.length?`<h3 style="margin:8px 0">Swaps for ${esc(last.dish)}</h3><div class="grid">${last.alt.map(x=>`<div class="card"><b>${esc(x[0])}</b><div class="lbl">${x[3]}</div><div class="pill s-ok" style="margin-top:6px">Saves ${x[1]}–${x[2]} g carbs</div></div>`).join('')}</div>`:''}`}
let selDish='',selCat='All';
const dishChips=q=>{const t=q.trim(),L=Object.keys(DISH).filter(n=>(selCat==='All'||DISH[n].g===selCat)&&n.toLowerCase().includes(t.toLowerCase()));
const exact=Object.keys(DISH).some(n=>n.toLowerCase()===t.toLowerCase()),ai=t.length>1&&!exact?`<button class="chip" data-ai="1" aria-pressed="${!selDish}" style="border-color:var(--sec)">✦ Check “${esc(t.slice(0,40))}” with AI</button>`:'';
return ai+(L.length?L.map(n=>`<button class="chip" data-d="${esc(n)}" aria-pressed="${n===selDish}">${esc(n)}</button>`).join(''):(ai?'':'<div class="empty">No dish found. Try another word or category.</div>'))};
const dishHint=()=>{const D=DISH[selDish],q=(document.getElementById('fq')||{value:''}).value.trim();return D?`Normal portion = ${D.u} · about ${D.c[0]}–${D.c[1]} g carbs`:q.length>1?'AI will work out the carbs, calories and nutrients for what you typed.':'Type any food, or pick one from the list.'};
function mealSheet(){pm=1;selDish='';selCat='All';open(`<h2>Log a meal</h2><label for="fq">What did you eat?</label><div class="row" role="group" aria-label="Dish category" style="flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px">${['All',...CATS].map(c=>`<button class="chip" data-cat="${c}" aria-pressed="${c==='All'}" style="flex:0 0 auto">${c}</button>`).join('')}</div>
<input id="fq" type="search" placeholder="Type any food, or pick below" aria-label="Type any food or search dishes" autocomplete="off" style="margin-top:8px"><div id="dg" class="row" role="group" aria-label="Dishes" style="gap:8px;max-height:210px;overflow-y:auto;margin-top:8px">${dishChips('')}</div><div class="lbl" id="fh" aria-live="polite">${dishHint()}</div>
<label>Portion</label><div class="row" role="group" aria-label="Portion">${PORT.map(p=>`<button class="chip" data-pm="${p[1]}" aria-pressed="${p[1]===1}">${p[0]}</button>`).join('')}</div>
<label for="fn">Special note (optional)</label><input id="fn" placeholder="e.g. less oil, low-carb flour" maxlength="120">
<label>Meal</label><div class="row" role="group" aria-label="Meal type">${MT.map(x=>`<button class="chip" data-mt="${x}" aria-pressed="${x===mt}">${x}</button>`).join('')}</div><div class="err" id="fe" role="alert"></div><button class="btn full" id="fa">See estimate</button>`);
const tg=(sel,fn)=>document.querySelectorAll(sel).forEach(b=>b.onclick=()=>{fn(b);document.querySelectorAll(sel).forEach(x=>x.setAttribute('aria-pressed',x===b))});
tg('[data-pm]',b=>pm=+b.dataset.pm);tg('[data-mt]',b=>mt=b.dataset.mt);
const paint=()=>{$('#dg').innerHTML=dishChips($('#fq').value)};
tg('[data-cat]',b=>{selCat=b.dataset.cat;paint()});
$('#fq').oninput=()=>{const q=$('#fq').value.trim().toLowerCase(),hit=Object.keys(DISH).find(n=>n.toLowerCase()===q);selDish=hit||'';$('#fe').textContent='';paint();$('#fh').textContent=dishHint()};
$('#dg').onclick=e=>{if(e.target.closest('[data-ai]')){selDish='';$('#fe').textContent='';$('#fh').textContent=dishHint();document.querySelectorAll('#dg [data-d]').forEach(x=>x.setAttribute('aria-pressed',false));e.target.closest('[data-ai]').setAttribute('aria-pressed',true);return}const b=e.target.closest('[data-d]');if(!b)return;selDish=b.dataset.d;$('#fe').textContent='';$('#fh').textContent=dishHint();document.querySelectorAll('#dg [data-d]').forEach(x=>x.setAttribute('aria-pressed',x===b))};
$('#fa').onclick=()=>{if(DISH[selDish])return result(selDish,$('#fn').value);const q=$('#fq').value.trim().replace(/\s+/g,' ');if(q.length<2){$('#fe').textContent='Type what you ate, or pick a dish from the list.';return}aiMeal(q,$('#fn').value)}}
function result(n,note,noai){const R=calc(n,pm,note);if(R)return noai?result2(n,R):grokMeal(n,note,R);if(!noai)return aiMeal(n,note);let h;
if(!R){open(`<h2>${esc(n)}</h2><p>Estimate unavailable for this dish. Enter the carbs yourself.</p><label for="mc">Carbs (g)</label><input id="mc" type="number" inputmode="decimal"><div class="err" id="me" role="alert"></div><button class="btn full" id="ms">Save meal</button>`);
$('#ms').onclick=()=>{const v=+$('#mc').value;if(!(v>=0&&v<=300)||!$('#mc').value){$('#me').textContent='Enter carbs between 0 and 300 g.';return}putMeal({dish:n,type:mt,c:[v,v],k:[0,0],gi:'Not set',src:'typed by you',alt:[]})};return}
const adv=R.c[1]>60?'Try a smaller portion and add a vegetable or salad side.':'This fits a typical per-meal carb budget of 45–60 g.';
open(`<h2>${esc(n)}</h2><div class="card"><div class="lbl">Estimated carbs</div><div class="num" style="font-size:2.6rem">${R.c[0]}–${R.c[1]} g</div><div class="lbl">Calories ${R.k[0]}–${R.k[1]} · Glycemic impact ${R.gi} · Confidence ${R.conf}</div></div><p class="lbl">Estimate. ${esc(R.as)} Home-cooked portions vary.</p><p>${adv}</p><button class="btn full" id="ms">Save meal</button>`);
$('#ms').onclick=()=>putMeal({dish:n,type:mt,c:R.c,k:R.k,gi:R.gi,src:'estimated',alt:R.alt})}
function putMeal(m){m.t=Date.now();S.meals=S.meals||[];S.meals.push(m);save();close();render();toast('Meal saved. Check your glucose in about 2 hours.',()=>{S.meals=S.meals.filter(x=>x!==m);save();render()})}

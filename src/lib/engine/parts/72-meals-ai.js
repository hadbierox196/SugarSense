/* Loading screen for the AI meal check: spinner, creeping progress bar, rotating steps, cancel. Stops itself when the sheet changes. */
function mealLoading(n){const steps=['Reading what you ate…','Working out the portion…','Estimating carbs and calories…','Checking protein, fat and fibre…','Looking for lighter swaps…','Almost there…'],t0=Date.now();
open(`<h2>${esc(n)}</h2><div class="ml" id="ml" role="status" aria-live="polite" aria-busy="true"><div class="ml-ring" aria-hidden="true"></div><div class="ml-msg" id="mlm">${steps[0]}</div><div class="ml-bar" aria-hidden="true"><i id="mlb"></i></div><div class="ml-sub" id="mls">AI is checking this meal. This can take a few seconds.</div><button class="ml-x" id="mlx">Cancel</button></div>${skelFact()}`);
$('#mlx').onclick=()=>close();
const iv=setInterval(()=>{if(!$('#ml'))return clearInterval(iv);const s=(Date.now()-t0)/1000;
$('#mlb').style.width=Math.round(4+90*(1-Math.exp(-s/14)))+'%';
const i=Math.min(steps.length-1,Math.floor(s/4));if($('#mlm').textContent!==steps[i])$('#mlm').textContent=steps[i];
$('#mls').textContent=s>20?'Still working. The AI is busy, thanks for waiting.':s>10?'Taking a little longer than usual…':'AI is checking this meal. This can take a few seconds.'},400)}
/* Meals with AI */
/* Any food the person types: AI estimates it, then it is shown with the same card as a built-in dish. */
async function aiMeal(n,note){mealLoading(n);
let r=null,ec='',ed='';try{const mm=await claude.use('meal');if(mm)r=await mm.estimate({lang:LANG(),freeText:true,dish:n,portionMultiplier:pm,mealType:mt,note:(note||'').slice(0,120),unit:unit()})}catch(e){r=null;ec=(e&&e.code)||'';ed=(e&&e.detail)||''}
if(!$('#ml'))return;
if(!r){toast((({not_configured:'AI is not set up yet. Enter the carbs yourself.',limit:'OpenRouter refused the request. Enter the carbs yourself.',rate_limited:'Too many requests. Wait a minute or enter the carbs yourself.',not_granted:'AI was not allowed. Enter the carbs yourself.'})[ec]||'AI could not answer. Enter the carbs yourself.')+(ed?' ['+ed.slice(0,110)+']':''),null);return result(n,note,1)}
if(r.status!=='ok'||!r.carbs_g||!r.calories){const q=r.notes||'I could not tell what this is. Try describing it a little more.';
open(`<h2>${esc(n)}</h2><div class="card"><div class="lbl">✦ AI</div><p style="margin:8px 0 0">${esc(q)}</p></div><button class="btn full" id="ma" style="margin-top:12px">Try again</button><button class="btn full" id="mb" style="margin-top:8px;background:none;color:inherit;border:1px solid var(--bd)">Enter carbs myself</button>`);
$('#ma').onclick=mealSheet;$('#mb').onclick=()=>result(n,note,1);return}
const rd=Math.round,mid=o=>o?rd((o.min+o.max)/2):0,name=r.dish||n,as=(r.assumptions||[]).slice(0,3);
result2(name,{c:[rd(r.carbs_g.min),rd(r.carbs_g.max)],k:[rd(r.calories.min),rd(r.calories.max)],gi:({low:'Low',medium:'Medium',high:'High'})[r.glycemic_impact]||'Medium',
n:[mid(r.protein_g),mid(r.fat_g),mid(r.fibre_g),mid(r.sugar_g),mid(r.sodium_mg)],
alt:(r.swaps||[]).slice(0,3).map(x=>[x.dish,rd(x.carb_saving_g.min),rd(x.carb_saving_g.max),x.why_better]),
ai:{conf:r.confidence,serving:r.serving||'',notes:r.notes||'',tips:(r.tips||[]).slice(0,3),assumptions:as}})}
function aiAlt(m){if(!$('#alx')||(m.alt&&m.alt.length))return;const key='alt|'+m.dish,C=S.altc=S.altc||{};const paint=a=>$('#alx').innerHTML=a.map(x=>{const s=x.carb_saving_g||{min:0,max:0};return`<div class="card"><b>${esc(x.dish)}</b><div class="lbl">${esc(x.why_better||'')}</div><div class="pill s-ok" style="margin-top:6px">↓ ${Math.round(s.min)}–${Math.round(s.max)} g</div></div>`}).join('');
if(C[key])return paint(C[key]);$('#alx').innerHTML='<button class="chip" id="aax">✦ Swaps</button>';
$('#aax').onclick=async()=>{$('#aax').textContent='…';const r=await ai('Suggest 2 to 3 similar locally available dishes with the same meal type and taste, with an estimated carb saving range. No supplements or cures.',{dish:m.dish,carbs:m.c},'{"status","confidence","escalate","notes","alternatives":[{"dish","why_better","carb_saving_g":{"min","max"}}]}');
if(r&&r.status==='ok'&&Array.isArray(r.alternatives)&&r.alternatives.length){C[key]=r.alternatives.slice(0,3);save();paint(C[key])}else $('#aax').textContent='Unavailable'}}

/* Pre-embedded dish + AI: structured, schema-validated estimate. Any failure falls back to the local table. */
async function grokMeal(n,note,R){mealLoading(n);
let r=null;try{const mm=await claude.use('meal');if(mm){const D=DISH[n],N=NUT[n]||[0,0,0,0,0];
r=await mm.estimate({lang:LANG(),dish:n,category:D.g,normalPortion:D.u,portionMultiplier:pm,mealType:mt,note:(note||'').slice(0,120),unit:unit(),
reference:{carbs_g:D.c,calories:D.k,protein_g:N[0],fat_g:N[1],fibre_g:N[2],sugar_g:N[3],sodium_mg:N[4],glycemic_impact:D.gi}})}}catch(e){r=null}
if(!$('#ml'))return;
if(!(r&&r.status==='ok'&&r.carbs_g&&r.calories))return result2(n,R);
const rd=Math.round,mid=o=>o?rd((o.min+o.max)/2):0;
R=Object.assign({},R,{c:[rd(r.carbs_g.min),rd(r.carbs_g.max)],k:[rd(r.calories.min),rd(r.calories.max)],gi:({low:'Low',medium:'Medium',high:'High'})[r.glycemic_impact]||R.gi,
n:[mid(r.protein_g),mid(r.fat_g),mid(r.fibre_g),mid(r.sugar_g),mid(r.sodium_mg)],
alt:(r.swaps||[]).slice(0,3).map(x=>[x.dish,rd(x.carb_saving_g.min),rd(x.carb_saving_g.max),x.why_better]),
ai:{conf:r.confidence,notes:r.notes||'',tips:(r.tips||[]).slice(0,3),assumptions:(r.assumptions||[]).slice(0,3)}});
if(!R.alt.length)R.alt=DISH[n].alt;
result2(n,R)}

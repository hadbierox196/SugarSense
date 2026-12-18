/* Meals with AI */
async function aiMeal(n,note){open(`<h2>${esc(n)}</h2><div class="skel-wrap" role="status" aria-busy="true" aria-label="Checking with AI"><i class="skel" style="height:22px;width:60%"></i><i class="skel" style="height:64px"></i><i class="skel" style="height:14px;width:85%"></i><i class="skel" style="height:14px;width:70%"></i></div>${skelFact()}`);
const r=await ai('Meal analysis. Assume South Asian home-cooked portions (one roti about 15 to 20 g carbs). Apply the note and state assumptions. Estimate for the portion multiplier given, relative to one normal portion. Portion advice must be a food change, never medicine.',{dish:n,portionMultiplier:pm,note:note.slice(0,120)},'{"status","confidence","escalate","notes","assumptions","calories":{"min","max"},"carbs_g":{"min","max"},"protein_g":{"min","max"},"fat_g":{"min","max"},"fibre_g":{"min","max"},"sugar_g":{"min","max"},"sodium_mg":{"min","max"},"glycemic_impact":"low|medium|high"}');
const c=r&&r.carbs_g;if(!(r&&r.status==='ok'&&c&&c.min>=0&&c.max<=300&&c.min<=c.max)){toast('Estimate unavailable. Enter carbs yourself.');return result(n,note,1)}
const m=o=>o?Math.round((o.min+o.max)/2):0,k=r.calories||{min:0,max:0};result2(n,{c:[Math.round(c.min),Math.round(c.max)],k:[Math.round(k.min),Math.round(k.max)],gi:({low:'Low',medium:'Medium',high:'High'})[r.glycemic_impact]||'Medium',n:[m(r.protein_g),m(r.fat_g),m(r.fibre_g),m(r.sugar_g),m(r.sodium_mg)],alt:[]})}
function aiAlt(m){if(!$('#alx')||(m.alt&&m.alt.length))return;const key='alt|'+m.dish,C=S.altc=S.altc||{};const paint=a=>$('#alx').innerHTML=a.map(x=>{const s=x.carb_saving_g||{min:0,max:0};return`<div class="card"><b>${esc(x.dish)}</b><div class="lbl">${esc(x.why_better||'')}</div><div class="pill s-ok" style="margin-top:6px">↓ ${Math.round(s.min)}–${Math.round(s.max)} g</div></div>`}).join('');
if(C[key])return paint(C[key]);$('#alx').innerHTML='<button class="chip" id="aax">✦ Swaps</button>';
$('#aax').onclick=async()=>{$('#aax').textContent='…';const r=await ai('Suggest 2 to 3 similar locally available dishes with the same meal type and taste, with an estimated carb saving range. No supplements or cures.',{dish:m.dish,carbs:m.c},'{"status","confidence","escalate","notes","alternatives":[{"dish","why_better","carb_saving_g":{"min","max"}}]}');
if(r&&r.status==='ok'&&Array.isArray(r.alternatives)&&r.alternatives.length){C[key]=r.alternatives.slice(0,3);save();paint(C[key])}else $('#aax').textContent='Unavailable'}}

/* Pre-embedded dish + Grok: structured, schema-validated estimate. Any failure falls back to the local table. */
async function grokMeal(n,note,R){open(`<h2>${esc(n)}</h2><div class="skel-wrap" role="status" aria-busy="true" aria-label="Checking with AI"><i class="skel" style="height:22px;width:60%"></i><i class="skel" style="height:64px"></i><i class="skel" style="height:14px;width:85%"></i><i class="skel" style="height:14px;width:70%"></i></div>${skelFact()}`);
let r=null;try{const mm=await claude.use('meal');if(mm){const D=DISH[n],N=NUT[n]||[0,0,0,0,0];
r=await mm.estimate({dish:n,category:D.g,normalPortion:D.u,portionMultiplier:pm,mealType:mt,note:(note||'').slice(0,120),unit:unit(),
reference:{carbs_g:D.c,calories:D.k,protein_g:N[0],fat_g:N[1],fibre_g:N[2],sugar_g:N[3],sodium_mg:N[4],glycemic_impact:D.gi}})}}catch(e){r=null}
if(!(r&&r.status==='ok'&&r.carbs_g&&r.calories))return result2(n,R);
const rd=Math.round,mid=o=>o?rd((o.min+o.max)/2):0;
R=Object.assign({},R,{c:[rd(r.carbs_g.min),rd(r.carbs_g.max)],k:[rd(r.calories.min),rd(r.calories.max)],gi:({low:'Low',medium:'Medium',high:'High'})[r.glycemic_impact]||R.gi,
n:[mid(r.protein_g),mid(r.fat_g),mid(r.fibre_g),mid(r.sugar_g),mid(r.sodium_mg)],
alt:(r.swaps||[]).slice(0,3).map(x=>[x.dish,rd(x.carb_saving_g.min),rd(x.carb_saving_g.max),x.why_better]),
ai:{conf:r.confidence,notes:r.notes||'',tips:(r.tips||[]).slice(0,3),assumptions:(r.assumptions||[]).slice(0,3)}});
if(!R.alt.length)R.alt=DISH[n].alt;
result2(n,R)}

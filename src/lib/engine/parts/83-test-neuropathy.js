/* Neuropathy */
function neuroTest(){if(!navigator.vibrate){open(`<h2>Neuropathy</h2><div class="alert" style="border-color:var(--hi)"><p>This device cannot vibrate from a web page. Ask your doctor for a monofilament test.</p></div>${okBtn('tk')}`);$('#tk').onclick=close;return}
const sites=['Big toe','Ankle'],R=[];let i=0;const step=()=>{if(!FSon)return;if(i>=6)return end();const site=sites[i%2];
open(`<h2>${site} · ${Math.floor(i/2)+1}/3</h2><p>Hold the phone against your ${site.toLowerCase()}. Tap Stopped when the buzzing stops.</p><button class="btn full" id="vs">Start</button><button class="btn sec full" id="vt" style="margin-top:12px;min-height:80px" disabled>Stopped</button>`);
$('#vs').onclick=()=>{$('#vs').disabled=true;$('#vt').disabled=false;const d=3000+Math.random()*3000,t0=Date.now(),ts=t0+d;navigator.vibrate(d);let done=0;const fin2=(lat,err)=>{if(done)return;done=1;R.push({lat,err});i++;setTimeout(step,1200)};
$('#vt').onclick=()=>fin2(Date.now()-ts,Date.now()<ts);setTimeout(()=>fin2(4000,0),d+4000)}};step();
function end(){const ok=R.filter(r=>!r.err),lat=ok.length?ok.map(r=>r.lat).sort((a,b)=>a-b)[Math.floor(ok.length/2)]/1000:4,miss=R.filter(r=>r.lat>=4000).length,q=SCR().q,ns=q?(q.r.find(x=>x[0]==='Nerves')||[0,0])[1]:0;let l=lat<=1.2&&!miss?0:lat<=2.2&&miss<=1?1:2;l=Math.min(2,l+(ns&&l<2?1:0));SCR().neuro={t:Date.now(),l,lat};save();
open(`<h2>Neuropathy</h2>${lvl(l)}<p class="num" style="font-size:1.4rem">${lat.toFixed(1)} s</p><p class="lbl">Risk indicator only. A weak substitute for a clinic test.</p>${okBtn()}`);fin()}}

/* Retinopathy */
function retinoTest(){const L=[[22,'Read this line easily'],[16,'Read this line easily'],[12,'Read this line easily'],[9,'Read this line easily']];let near=0;
open(`<h2>Near vision</h2><p class="lbl">Hold the phone at 35 cm. Tap the smallest line you can read.</p>${L.map((l,i)=>`<button class="chip" data-nl="${i+1}" style="display:block;width:100%;text-align:left;margin:6px 0;font-size:${l[0]}px;min-height:48px">${l[1]}</button>`).join('')}`);
document.querySelectorAll('[data-nl]').forEach(b=>b.onclick=()=>{near=+b.dataset.nl;amsler(0,[])})
function amsler(e,m){if(e>1){const t=m.reduce((a,b)=>a+b,0),l=t>=3||near<=2?2:t>=1||near===3?1:0;SCR().ret={t:Date.now(),l,marks:t,near};save();
open(`<h2>Eyes</h2>${lvl(l)}<div class="alert" style="border-color:var(--hi)"><p>A low result does not rule out eye disease. Get a dilated eye exam every year.</p></div>${okBtn()}`);return fin()}
const S9=[...Array(11)].map((_,i)=>`<path d="M${i*28} 0V280M0 ${i*28}H280" stroke="var(--sec)" stroke-width="1"/>`).join(''),mk=[];
open(`<h2>${e?'Right':'Left'} eye</h2><p class="lbl">Cover the other eye and look at the dot. Tap any wavy, blurred or missing spots.</p><svg id="am" viewBox="0 0 280 280" width="100%" role="img" aria-label="Amsler grid" style="touch-action:manipulation">${S9}<circle cx="140" cy="140" r="4" fill="var(--bad)"/></svg><button class="btn full" id="an" style="margin-top:12px">Next</button>`);
$('#am').onclick=ev=>{const r=$('#am').getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*280,y=(ev.clientY-r.top)/r.height*280;mk.push(1);$('#am').insertAdjacentHTML('beforeend',`<circle cx="${x}" cy="${y}" r="10" fill="var(--bad)" opacity=".4"/>`)};$('#an').onclick=()=>amsler(e+1,m.concat(mk.length))}}

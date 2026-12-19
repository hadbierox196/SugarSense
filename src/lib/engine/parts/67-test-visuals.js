/* Reference pictures for the questionnaires.
   Original inline SVG drawings: no network, no copyright, they work offline. A question opts in with r:'key'.
   To use a licensed photo instead, give the question img:'/ref/name.jpg' (file in /public/ref) and optional cr:'credit'. */
let QRU=0;
const qrSvg=(vb,inner,label)=>`<svg viewBox="${vb}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const qrPanel=(svg,l,w)=>`<figure><div>${svg}</div><figcaption class="qzrl${w?' w':''}">${l}</figcaption></figure>`;
const qrBox=(panels,cap)=>`<div class="qzref"><div class="qzrg">${panels.join('')}</div><p class="qzcap">${cap}</p></div>`;
const qrPair=(a,b,cap)=>qrBox([qrPanel(a,'Usual'),qrPanel(b,'Look for',1)],cap);
/* Eyes */
function qrScene(m){const u='qs'+(++QRU);
const core=`<circle cx="110" cy="24" r="11" fill="#ffd45e"/><path d="M0 84C30 66 60 70 90 80S130 82 140 74V110H0Z" fill="#7bb274"/><rect x="34" y="52" width="46" height="34" fill="#f2d9b6"/><path d="M28 54 57 30 86 54Z" fill="#b5523b"/><rect x="50" y="64" width="14" height="22" fill="#7a4b2f"/><rect x="38" y="58" width="9" height="9" fill="#bfe0f5"/>`;
let body=core,defs='',top='';
if(m==='blur'){defs=`<filter id="${u}f" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.8"/></filter>`;body=`<g filter="url(#${u}f)">${core}</g>`}
if(m==='floaters')top=`<g fill="none" stroke="#333" stroke-opacity=".6" stroke-linecap="round"><path d="M22 30q8-6 14 2t12-2" stroke-width="2.2"/><path d="M96 58q5 8-2 14t3 12" stroke-width="1.8"/><path d="M60 12q6 4 2 9" stroke-width="1.8"/></g><g fill="#333" fill-opacity=".55"><circle cx="40" cy="70" r="2.8"/><circle cx="104" cy="40" r="2.2"/><circle cx="76" cy="98" r="2"/></g>`;
if(m==='patch'){defs=`<radialGradient id="${u}p"><stop offset=".5" stop-color="#1c1c1c" stop-opacity=".92"/><stop offset="1" stop-color="#1c1c1c" stop-opacity="0"/></radialGradient>`;top=`<ellipse cx="86" cy="58" rx="34" ry="32" fill="url(#${u}p)"/>`}
return qrSvg('0 0 140 110',`<defs>${defs}</defs><rect width="140" height="110" fill="#cfe8f6"/>${body}${top}`,{clear:'Clear view',blur:'Blurry view',floaters:'View with floaters',patch:'View with a dark patch'}[m])}
function qrGrid(w){const A=3.4,E=(x,y)=>Math.exp(-((x-55)**2+(y-55)**2)/1100),P=(x,y)=>{const e=w?E(x,y):0;return((x+A*Math.sin(y/6)*e).toFixed(1))+' '+((y+A*Math.sin(x/6)*e).toFixed(1))};let p='';
for(let k=10;k<=100;k+=10){let h='',v='';for(let t=10;t<=100;t+=4){h+=(t===10?'M':'L')+P(t,k);v+=(t===10?'M':'L')+P(k,t)}p+=`<path d="${h}"/><path d="${v}"/>`}
return qrSvg('0 0 110 110',`<rect width="110" height="110" fill="#fff"/><g fill="none" stroke="#4a4a4a" stroke-width=".9">${p}</g><circle cx="55" cy="55" r="2.8" fill="#b5523b"/>`,w?'Grid with wavy lines':'Grid with straight lines')}
/* Feet */
const qrFootBase=ov=>`<ellipse cx="55" cy="163" rx="26" ry="4" fill="#000" opacity=".07"/><g fill="#efc9a4" stroke="#d9a77c" stroke-width="1.4"><circle cx="69" cy="14" r="8"/><circle cx="54" cy="10" r="5.6"/><circle cx="43" cy="13" r="5"/><circle cx="35" cy="19" r="4.5"/><circle cx="31" cy="27" r="4"/></g><path d="M30 40C30 22 44 14 58 16C74 18 82 32 80 50C79 64 70 74 68 90C66 106 72 120 70 134C68 150 56 158 44 156C30 154 26 140 28 126C30 110 36 100 36 86C36 72 30 60 30 40Z" fill="#efc9a4" stroke="#d9a77c" stroke-width="1.4"/>${ov||''}`;
const qrFt=(ov,l)=>qrSvg('0 0 110 170',qrFootBase(ov),l);
const qrGlow=(u,c,x,y,rx,ry,o)=>`<defs><radialGradient id="g${u}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#g${u})"/>`;
const qrSore=u=>qrGlow(u,'#d9362b',58,52,17,15,.55)+`<ellipse cx="58" cy="52" rx="8" ry="6.5" fill="#e9a29a"/><ellipse cx="58" cy="52" rx="5" ry="3.8" fill="#a8261f"/>`;
function qrAnkle(sw){const u=++QRU;return qrSvg('0 0 120 130',sw?`<path d="M34 4H76C80 40 82 66 80 82C82 92 90 98 100 102C116 106 116 122 104 122H40C30 122 28 112 32 104C36 96 34 90 34 80C32 50 32 30 34 4Z" fill="#efc9a4" stroke="#d9a77c" stroke-width="1.4"/>${qrGlow(u,'#8b5a3c',70,84,12,11,.45)}<ellipse cx="70" cy="84" rx="7" ry="6" fill="#c99b78" stroke="#a9795a" stroke-width="1"/>`:`<path d="M38 4H70C70 40 68 70 66 84C66 92 72 98 90 102C108 106 110 120 100 122H44C36 122 34 114 38 106C42 96 42 90 42 80C40 50 38 30 38 4Z" fill="#efc9a4" stroke="#d9a77c" stroke-width="1.4"/>`,sw?'Swollen ankle with a dent':'Usual ankle')}
function qrNail(b){return qrSvg('0 0 110 110',`<path d="M30 108V50C30 20 80 20 80 50V108Z" fill="${b?'#eab59a':'#efc9a4'}" stroke="#d9a77c" stroke-width="1.4"/>${b?`<path d="M38 52C38 33 72 33 72 52V70Q55 76 38 70Z" fill="#b98f3a" stroke="#8a6a24"/><path d="M46 44V68M55 40V72M64 44V68" stroke="#7a5c1e" stroke-width="1.1"/><path d="M73 52V72" stroke="#d63a2f" stroke-width="5" stroke-linecap="round" opacity=".7"/>`:`<path d="M40 52C40 36 70 36 70 52V66Q55 71 40 66Z" fill="#fbe9e4" stroke="#e7c3b8"/>`}`,b?'Thick dark nail with red edge':'Usual toenail')}
/* Kidneys */
function qrGlass(f){const foam=[[36,36,6],[47,32,7],[58,35,6.5],[68,32,6],[75,38,4.5],[41,26,5],[53,25,5.5],[64,25,5],[72,27,4]];return qrSvg('0 0 110 130',`<path d="M30 40H80L76 114Q75 119 69 119H41Q36 119 35 114Z" fill="#f2d65c"/>${f?`<g fill="#fffbe8" stroke="#e8dca8" stroke-width=".8">${foam.map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join('')}</g>`:'<path d="M31 40H79" stroke="#fff" stroke-width="2" opacity=".6"/>'}<path d="M28 20H82L76 116Q75 122 69 122H41Q35 122 34 116Z" fill="#fff" fill-opacity=".25" stroke="#9aa5ab" stroke-width="2"/>`,f?'Glass with foamy urine':'Glass with clear urine')}
function qrUrine(){const c=[['#f6eaa0','Pale'],['#f0d24a','Yellow'],['#d9922b','Amber'],['#8a4b1f','Brown'],['#b23a3a','Red']],t='font-family="Poppins,sans-serif" font-size="9" text-anchor="middle" fill="#4a3a3a"';
return qrSvg('0 0 250 84',`<g>${c.map((x,i)=>`<rect x="${6+i*48}" y="26" width="44" height="30" rx="6" fill="${x[0]}"/><text x="${28+i*48}" y="70" ${t}>${x[1]}</text>`).join('')}</g><path d="M8 18H142" stroke="#3f8f6b" stroke-width="2.5" stroke-linecap="round"/><path d="M152 18H242" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/><text x="75" y="12" ${t} font-weight="600">Usual</text><text x="197" y="12" ${t} font-weight="600">See a doctor</text>`,'Urine colour guide from pale to red')}
const QR={
eye3:()=>qrBox([qrPanel(qrScene('floaters'),'Floaters',1),qrPanel(qrScene('patch'),'Dark patch',1),qrPanel(qrScene('blur'),'Blur',1)],'Examples of what people describe. Yours may look different.'),
blur:()=>qrPair(qrScene('clear'),qrScene('blur'),'The same view, clear and blurry.'),
floaters:()=>qrPair(qrScene('clear'),qrScene('floaters'),'Floaters look like small specks or threads that drift when you move your eyes.'),
patch:()=>qrPair(qrScene('clear'),qrScene('patch'),'A patch can look dark, grey or blank, and stays in the same part of your view.'),
grid:()=>qrPair(qrGrid(0),qrGrid(1),'Cover one eye and look at the dot. Do any lines look wavy, bent or missing?'),
red:()=>{const u=++QRU;return qrPair(qrFt('','Usual foot'),qrFt(qrGlow(u,'#d9362b',50,140,22,18,.8)+qrGlow(u+'b','#d9362b',58,50,16,14,.6),'Foot with red patches'),'Redness can be hard to see on darker skin. Look for patches that are darker, purple, grey or shiny.')},
crack:()=>qrPair(qrFt('','Usual foot'),qrFt('<ellipse cx="50" cy="140" rx="17" ry="12" fill="#f6e7d8" opacity=".85"/><g stroke="#8b4a2b" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M40 134l4 6-3 5 5 5"/><path d="M54 132l-2 8 5 5"/><path d="M62 140l-3 6 3 6"/></g>','Foot with dry, cracked heel'),'Dry skin is flaky or tight. Cracks go deeper and can bleed.'),
blister:()=>qrPair(qrFt('','Usual foot'),qrFt('<ellipse cx="62" cy="50" rx="10" ry="8" fill="#fff" fill-opacity=".55" stroke="#c98d6b" stroke-width="1.2"/><ellipse cx="59" cy="47" rx="3.4" ry="2" fill="#fff" opacity=".9"/>','Foot with a blister'),'A blister is a bubble of fluid under the skin. Do not pop it.'),
sore:()=>{const u=++QRU;return qrPair(qrFt('','Usual foot'),qrFt(qrSore(u),'Foot with a sore'),'Any break in the skin counts, even a small one.')},
ankle:()=>qrPair(qrAnkle(0),qrAnkle(1),'Press a finger on the area for 5 seconds. A dent that stays is a sign of extra fluid.'),
nails:()=>qrPair(qrNail(0),qrNail(1),'Thick, yellow or dark nails, or red skin at the edge, can lead to sores.'),
warm:()=>{const u=++QRU;return qrPair(qrFt('','Usual foot'),qrFt(qrGlow(u,'#ff7a1a',52,100,24,36,.75),'Foot with one warm area'),'Rest the back of your hand on each foot. A spot that feels hotter than the same spot on the other foot is worth a check.')},
foam:()=>qrPair(qrGlass(0),qrGlass(1),'Foam that stays after you finish can mean protein in the urine.'),
urine:()=>qrBox([qrPanel(qrUrine(),'Screen colours are only a guide')],'Dark urine is often just thirst. Red or brown urine needs a doctor soon.')
};
const qzRef=q=>q.r&&QR[q.r]?QR[q.r]():q.img?`<div class="qzref"><img src="${q.img}" alt="${esc(q.s||'Reference photo')}" loading="lazy">${q.cr?`<p class="qzcap">${esc(q.cr)}</p>`:''}</div>`:'';

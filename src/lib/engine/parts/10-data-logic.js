/* data logic */
const rd=days=>S.g.filter(r=>r.t>Date.now()-days*DAY);
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function adherence(){if(!S.p||!S.p.meds.length)return null;let sched=0,taken=0;const per=S.p.meds.reduce((a,m)=>a+m.n,0);
for(let i=1;i<=30;i++){const t=Date.now()-i*DAY;if(t<S.start-DAY)continue;sched+=per;const k=dk(t);S.p.meds.forEach((m,mi)=>{for(let s=0;s<m.n;s++){if((S.d[k+'|'+mi+'|'+s]||{}).s==='taken')taken++}})}
return sched?Math.round(100*taken/sched):null}
function control(){const g=rd(30),days=new Set(g.map(r=>dk(r.t))).size;if(days<10)return{l:'Not enough data yet',c:'na',n:`${days} of 10 days logged`};
const inr=100*g.filter(r=>r.v>=70&&r.v<=180).length/g.length,a1=S.p&&S.p.a1c;
let lv=inr>70?0:inr>=50?1:2;if(a1)lv=Math.max(lv,a1<7?0:a1<=8?1:2);
const lows=g.filter(r=>r.v<70).length;if(lows>=3||g.some(r=>r.v<54))lv=Math.min(2,lv+1);
return{l:['Good','Fair','Needs attention'][lv],c:['ok','hi','bad'][lv],n:`${Math.round(inr)}% of readings in range`}}
function trend(){const a=avg(S.g.filter(r=>r.t>Date.now()-14*DAY).map(r=>r.v)),b=avg(S.g.filter(r=>r.t<=Date.now()-14*DAY&&r.t>Date.now()-28*DAY).map(r=>r.v));
if(!a||!b)return'';return a<b*.95?'↓ improving':a>b*1.05?'↑ worsening':'→ steady'}

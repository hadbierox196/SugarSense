/* v9: flat kawaii cartoon bloodstream */
function scene(cv,o){cancelAnimationFrame(cv._r);const dp=devicePixelRatio,W=cv.width=cv.clientWidth*dp,H=cv.height=170*dp,x=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,rn=Math.random,INK='#6B1A2A',
PAL=[['#FF7F72','#F0605A'],['#EE4B3F','#D43A32'],['#C8283C','#A81C30'],['#FF9A8A','#F27A6E']],sm=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
const nR=Math.min(o.cells,10),A=[],G=[],ys=[.04,.2,.38,.55,.72,.9,.12,.46,.8,.97];
for(let i=0;i<nR;i++){const hue=PAL[i%4];A.push({k:0,x:rn()*W,y:H*ys[i],R:15+rn()*11,a:rn()*6.28,sw:rn()*6,b:rn()*6,ft:(rn()-.5)*.7,sx:.88+rn()*.2,sy:.88+rn()*.2,e1:.04+rn()*.05,e2:.03+rn()*.04,p1:rn()*6,p2:rn()*6,dx:(rn()-.5)*.18,dy:(rn()-.5)*.18,ds:rn()*3,c0:hue[0],c1:hue[1],m:i%3,bk:30+rn()*150,bl:0,v:.8+rn()*.4})}
[[.25,.8,.5],[.62,.12,.4],[.88,.62,.45]].forEach(([a,b,s],i)=>A.push({k:1,x:W*a,y:H*b,R:15*s+4,a:rn()*6.28,sw:rn()*6,b:rn()*6,ft:(rn()-.5)*.5,sx:1,sy:.9,e1:.1,e2:.1,p1:rn()*6,p2:rn()*6,m:0,bk:60+rn()*100,bl:0,v:.7+rn()*.3}));
A.push({k:2,x:W*.78,y:H*.84,R:36,a:.3,sw:1,b:2,ft:-.12,sx:1.05,sy:.92,e1:.07,e2:.06,p1:1.2,p2:2.4,m:0,bk:90,bl:0,v:.55});
for(let i=0;i<o.n;i++)G.push({x:rn()*W,y:H*(.06+rn()*.88),R:3.5+rn()*4.5,b:rn()*6,e:rn()*6,v:.9+rn()*.5});
A.sort((a,b)=>a.R-b.R);let vis=true,lt=0,ph=1.2,pul=0;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!still)loop()}).observe(cv);
const blob=(R,sx,sy,e1,e2,p1,p2)=>{x.beginPath();for(let i=0;i<=26;i++){const t=i/26*6.2832,r=R*(1+e1*Math.cos(2*t+p1)+e2*Math.cos(3*t+p2));x[i?'lineTo':'moveTo'](Math.cos(t)*r*sx,Math.sin(t)*r*sy)}x.closePath()},
fade=(px,min)=>min+(1-min)*sm((px/W-.06)/.4);
function face(s,p){const ey=s*.1*(p.bl>0?.15:1);x.fillStyle='#FF9AA2';x.globalAlpha*=.85;[-1,1].forEach(g=>{x.beginPath();x.ellipse(g*s*.38,s*.14,s*.1,s*.06,0,0,7);x.fill()});x.globalAlpha/=.85;
x.fillStyle=INK;[-1,1].forEach(g=>{x.beginPath();x.ellipse(g*s*.22,-s*.06,s*.075,ey,0,0,7);x.fill()});if(!p.bl){x.fillStyle='#fff';[-1,1].forEach(g=>{x.beginPath();x.arc(g*s*.22-s*.02,-s*.1,s*.025,0,7);x.fill()})}
x.lineCap='round';x.lineWidth=1.8*dp;x.strokeStyle=INK;if(p.m===1){x.fillStyle='#8A2434';x.beginPath();x.ellipse(0,s*.2,s*.07,s*.06,0,0,7);x.fill()}else{x.beginPath();x.arc(0,s*(p.m?.14:.1),s*(p.m?.07:.11),.15*Math.PI,.85*Math.PI);x.stroke()}}
function draw(){x.fillStyle='#FDEBDD';x.fillRect(0,0,W,H);x.fillStyle='#FBDFCF';[[.9,.1,.28],[.1,.95,.22],[.5,.5,.18]].forEach(([a,b,r])=>{x.beginPath();x.arc(W*a,H*b,H*r,0,7);x.fill()});
const st=o.stale?.6:1;
G.forEach(p=>{const px=p.x,py=p.y+Math.sin(p.b)*2*dp,R=p.R*dp*p.v;x.globalAlpha=st*fade(px,.55);x.save();x.translate(px,py);blob(R,1,1,.07,.05,p.e,p.e*2);x.fillStyle='#F7C948';x.fill();x.lineWidth=1.6*dp;x.strokeStyle='#C98A1B';x.stroke();x.fillStyle='#FFF3B8';x.beginPath();x.arc(-R*.3,-R*.32,R*.2,0,7);x.fill();x.restore()});
A.forEach(p=>{const R=p.R*dp*(p.k===0?1:p.k===1?1:1)*(1+.05*pul),px=p.x,py=p.y+Math.sin(p.b)*3*dp,rot=p.a+Math.sin(p.sw)*.15;x.globalAlpha=st*fade(px,.3);x.lineJoin='round';
x.save();x.translate(px,py);x.rotate(rot);blob(R,p.sx,p.sy,p.e1,p.e2,p.p1,p.p2);x.fillStyle=p.k===0?p.c0:p.k===1?'#E9BCD9':'#FFF6EE';x.fill();x.lineWidth=2.4*dp;x.strokeStyle=INK;x.stroke();
if(p.k===0){x.beginPath();x.ellipse(p.dx*R,p.dy*R,R*.52*p.sx,R*.42*p.sy,p.ds,0,7);x.fillStyle=p.c1;x.fill();x.strokeStyle='#FFB8B4';x.lineWidth=2.6*dp;x.lineCap='round';x.beginPath();x.arc(0,0,R*.8,Math.PI*1.12-rot,Math.PI*1.42-rot);x.stroke()}
if(p.k===1){x.fillStyle='#D79BC3';[[-.3,-.35],[.35,-.2],[.05,.45]].forEach(([a,b])=>{x.beginPath();x.arc(a*R,b*R,R*.12,0,7);x.fill()})}
if(p.k===2){x.fillStyle='#CBB7E8';[[-.35,-.4,.28],[.1,-.5,.25],[.42,-.3,.22]].forEach(([a,b,r])=>{x.beginPath();x.arc(a*R,b*R,r*R,0,7);x.fill()})}x.restore();
x.save();x.translate(px,py);x.rotate(p.ft);face(R*(p.k===1?.8:p.k===2?.6:.9),p);if(p.k===2)x.translate(0,0);x.restore()});x.globalAlpha=1}
function loop(t=0){if(!vis||document.hidden)return;cv._r=requestAnimationFrame(loop);if(t-lt<33)return;lt=t;ph+=.12;pul=o.pulse?Math.max(0,Math.sin(ph))**2:0;const f=(o.sp||1)*(1+(o.pulse?1.1*pul:0))*.45*dp;
A.forEach(p=>{p.x+=f*p.v;p.a+=.004*p.v;p.sw+=.02;p.b+=.025;if(--p.bk<0){p.bk=90+rn()*150;p.bl=5}else if(p.bl>0)p.bl--;if(p.x>W+50*dp)p.x=-50*dp});G.forEach(p=>{p.x+=f*1.1*p.v;p.b+=.03;if(p.x>W+20*dp)p.x=-20*dp});draw()}
draw();if(!still)loop()}
function vessel(){const cv=$('#cv');if(!cv)return;const l=todayG(),st=l?band(l.v)[1]:'ok';scene(cv,{cells:9,n:{lo:4,ok:8,hi:16,bad:24}[st],sp:st==='lo'?.5:1,stale:!l||Date.now()-l.t>8*3600e3})}

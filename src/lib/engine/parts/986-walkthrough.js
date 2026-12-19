/* First-visit walkthrough: spotlights each control on Home and the tab bar. */
const TOUR_KEY='ss.tour';
const TOUR=[
[null,'Welcome to Sugar Sense','A short tour of what each button does. You can skip it and replay it later from Profile.'],
['#addg','Log glucose','Tap here each time you check your sugar. Choose fasting, before meal, after meal or bedtime.'],
['#sl','Today’s readings','Shows today’s glucose and starts fresh each day. Swipe left for blood pressure, and tap that card to log it.'],
['[data-i="a1"]','HbA1c','Your long-term sugar result from a lab test. Tap to see it.'],
['[data-i="ct"]','Glucose control','How your readings have been over the last 30 days. It needs 10 days of readings.'],
['#medp','Add medicines','Tap + to add or change your medicines and how many times a day you take them.'],
['.tc','Dose bell and time','The bell turns the reminder for this dose on or off. Tap the time to change it.'],
['.mx.ok','Taken','Tap the tick once you have taken this dose.'],
['.mx.no','Not taken','Tap the cross if you missed or skipped this dose.'],
['#mrem','Set medicine reminder','Pick the times you want to be reminded. You can also add them to your phone calendar.'],
['#bot','Daily check-in','Care Buddy asks simple questions that you answer by voice or tap.'],
['#ill','Feeling ill','Tap this warning button if you feel unwell. It checks for urgent signs first.'],
['nav a[href="/food"]','Food','Log your meals and see what is in them.'],
['nav a[href="/tests"]','Tests','Short questionnaires about your feet, nerves, eyes, kidneys, heart, balance and mood, with an overall summary.'],
['nav a[href="/"]','Home','Brings you back to this screen.'],
['nav a[href="/analytics"]','Analytics','Charts of your glucose, medicine taking and patterns over time.'],
['nav a[href="/profile"]','Profile','Your details, sharing a link with family, viewing a record sent to you, reminders and settings.']];
let tourSteps=[],tourAt=0,tourEl=null;
function tourSeen(){try{return !!localStorage.getItem(TOUR_KEY)}catch(e){return true}}
function tourStart(){if(tourEl)return;tourSteps=TOUR.filter(s=>{if(!s[0])return true;const e=document.querySelector(s[0]);return e&&e.getClientRects().length});tourAt=0;
tourEl=document.createElement('div');tourEl.id='tour';tourEl.innerHTML='<div class="th"></div><div class="tc0" role="dialog" aria-modal="true" aria-labelledby="tth" aria-describedby="ttp"></div>';
document.body.appendChild(tourEl);addEventListener('resize',tourPlace);addEventListener('keydown',tourKey);tourShow()}
function tourEnd(){if(!tourEl)return;try{localStorage.setItem(TOUR_KEY,'1')}catch(e){}removeEventListener('resize',tourPlace);removeEventListener('keydown',tourKey);tourEl.remove();tourEl=null;scrollTo(0,0)}
function tourKey(e){if(e.key==='Escape')return tourEnd();if(e.key!=='Tab')return;const b=[...tourEl.querySelectorAll('button')],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}
function tourShow(){const[sel,h,p]=tourSteps[tourAt],n=tourSteps.length,last=tourAt===n-1,c=tourEl.querySelector('.tc0');
c.innerHTML=`<small>${tourAt+1} of ${n}</small><h2 id="tth">${h}</h2><p id="ttp">${p}</p><div class="tb0"><button class="cc-link" data-t="skip">${last?'':'Skip tour'}</button>${tourAt?'<button class="btn sec" data-t="back">Back</button>':''}<button class="btn" data-t="next">${last?'Done':'Next'}</button></div>`;
if(last)c.querySelector('[data-t="skip"]').remove();
c.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const a=b.dataset.t;if(a==='skip'||(a==='next'&&last))return tourEnd();tourAt+=a==='next'?1:-1;tourShow()});
const el=sel&&document.querySelector(sel);el&&el.scrollIntoView({block:'center',behavior:'instant'});tourPlace();c.querySelector('[data-t="next"]').focus({preventScroll:true})}
function tourPlace(){if(!tourEl)return;const sel=tourSteps[tourAt][0],el=sel&&document.querySelector(sel),hole=tourEl.querySelector('.th'),c=tourEl.querySelector('.tc0');
const r=el?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0},m=el?6:0;
Object.assign(hole.style,{left:r.left-m+'px',top:r.top-m+'px',width:r.width+2*m+'px',height:r.height+2*m+'px',borderWidth:el?'3px':'0'});
const H=c.offsetHeight,below=r.top+r.height+18,above=r.top-18-H;
c.style.top=(!el?(innerHeight-H)/2:below+H<=innerHeight-8?below:Math.max(8,above))+'px'}
/* start once the opening safety check and profile sheets are closed */
const tourWait=setInterval(()=>{if(tourSeen())return clearInterval(tourWait);if(view==='home'&&document.querySelector('#addg')&&!$('#sheet').classList.contains('on')&&!document.querySelector('#cb.on')&&!document.body.classList.contains('care-bare')){clearInterval(tourWait);tourStart()}},600);
document.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('[data-tour]')))return;window.__ssNav&&window.__ssNav('/');let tries=0;const t=setInterval(()=>{if(view==='home'&&document.querySelector('#addg')){clearInterval(t);tourStart()}else if(++tries>40)clearInterval(t)},150)});

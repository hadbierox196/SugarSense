/* ===== Care Buddy: a talking daily check-in for people who find apps hard =====
   Asks one simple question at a time (spoken aloud), accepts voice, typing or one big tap,
   cleans every answer, shows a summary, and only then writes to the normal app data
   (glucose S.g, blood pressure S.bp, doses S.d, meals S.meals, check-in log S.chk).

   Two languages: English and Urdu (اردو). The bot language follows the app language unless the person switches it in the
   bot's own header (saved as ss.lang.bot). Everything that is *understood* works in both languages at once, so a person
   can answer in Urdu script, English, or Roman Urdu ("haan", "nahi", "khali pet") whatever the screen language is.
   What is *shown and spoken* follows the bot language. Stored data stays in English keys (dish names, symptom names)
   so the doctor slip, analytics and the rest of the app keep working. */

/*CB-PURE-START*/
const CBN={zero:0,oh:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};

/* ---------- Urdu text helpers ---------- */
/* One spelling per letter, so "ہ/ه", "ی/ي/ى", "ک/ك" typed or recognised either way all compare equal. Digits become 0-9. */
const cbN=s=>String(s==null?'':s).toLowerCase()
.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'')
.replace(/[\u064B-\u065F\u0670\u0640]/g,'')
.replace(/[\u0660-\u0669]/g,c=>String(c.charCodeAt(0)-0x660)).replace(/[\u06F0-\u06F9]/g,c=>String(c.charCodeAt(0)-0x6F0))
.replace(/[\u064A\u0649\u06D0\u06CD]/g,'\u06CC').replace(/\u0643/g,'\u06A9').replace(/\u0647/g,'\u06C1').replace(/[\u0623\u0625]/g,'\u0627')
.replace(/\u066B/g,'.').replace(/[\u060C\u066C]/g,',').replace(/\u061B/g,';').replace(/\u06D4/g,'.').replace(/\u061F/g,'?')
.replace(/\s+/g,' ').trim();
const cbHasUr=s=>/[\u0600-\u06FF]/.test(String(s||''));
const CB_UL='\\u0600-\\u06FF';
/* a whole Urdu word or phrase: not part of a longer word */
const cbUW=p=>new RegExp('(?<![\\u0600-\\u06FF])(?:'+p+')(?![\\u0600-\\u06FF])');

/* Urdu number words 0-99 (the hundreds are built from "سو") */
const CBNU=(()=>{const r={صفر:0,ایک:1,دو:2,تین:3,چار:4,پانچ:5,چھ:6,چھے:6,چہ:6,سات:7,آٹھ:8,نو:9,دس:10,گیارہ:11,بارہ:12,تیرہ:13,چودہ:14,پندرہ:15,سولہ:16,سترہ:17,اٹھارہ:18,انیس:19,بیس:20,اکیس:21,بائیس:22,تئیس:23,چوبیس:24,پچیس:25,چھبیس:26,ستائیس:27,اٹھائیس:28,انتیس:29,تیس:30,اکتیس:31,بتیس:32,تینتیس:33,چونتیس:34,پینتیس:35,چھتیس:36,سینتیس:37,اڑتیس:38,انتالیس:39,چالیس:40,اکتالیس:41,بیالیس:42,تینتالیس:43,چوالیس:44,پینتالیس:45,چھیالیس:46,سینتالیس:47,اڑتالیس:48,انچاس:49,پچاس:50,اکاون:51,باون:52,ترپن:53,چون:54,پچپن:55,چھپن:56,ستاون:57,اٹھاون:58,انسٹھ:59,ساٹھ:60,اکسٹھ:61,باسٹھ:62,تریسٹھ:63,چونسٹھ:64,پینسٹھ:65,چھیاسٹھ:66,سڑسٹھ:67,اڑسٹھ:68,انہتر:69,ستر:70,اکہتر:71,بہتر:72,تہتر:73,چوہتر:74,پچھتر:75,چھہتر:76,ستتر:77,اٹھہتر:78,اناسی:79,اسی:80,اکیاسی:81,بیاسی:82,تراسی:83,چوراسی:84,پچاسی:85,چھیاسی:86,ستاسی:87,اٹھاسی:88,نواسی:89,نوے:90,اکانوے:91,بانوے:92,ترانوے:93,چورانوے:94,پچانوے:95,چھیانوے:96,ستانوے:97,اٹھانوے:98,ننانوے:99};const o=Object.create(null);for(const k in r)o[cbN(k)]=r[k];return o})();

/* Roman Urdu number words ("ek sau paintees", "sawa sau") -> the Urdu words above, so one folding routine handles both. Only used for readings and times. */
const CBRU=(()=>{const o=Object.create(null);const add=(u,l)=>l.split(' ').forEach(w=>o[w]=u);
add('صفر','sifar zero');add('ایک','ek aik');add('دو','do');add('تین','teen tin');add('چار','char chaar');add('پانچ','panch paanch');add('چھ','chhe chhay chay chhah');add('سات','saat');add('آٹھ','aath');add('نو','nau');add('دس','das');
add('گیارہ','gyarah gyara');add('بارہ','barah bara');add('تیرہ','terah tera');add('چودہ','chaudah chauda');add('پندرہ','pandrah pandra');add('سولہ','solah sola');add('سترہ','satrah satra');add('اٹھارہ','atharah athara');add('انیس','unnees unnis');
add('بیس','bees');add('اکیس','ikkis ikkees');add('بائیس','baees bais');add('تئیس','teis tayees');add('چوبیس','chaubis chaubees');add('پچیس','pachis pachees');add('چھبیس','chhabbis chhabbees');add('ستائیس','sattais sattaees');add('اٹھائیس','atthais atthaees');add('انتیس','untis untees');
add('تیس','tees tis');add('اکتیس','ikatees');add('بتیس','battees');add('تینتیس','taintees');add('چونتیس','chauntees');add('پینتیس','paintees paintis');add('چھتیس','chhattees');add('سینتیس','saintees');add('اڑتیس','artees');add('انتالیس','untalees');
add('چالیس','chalees chaalis chalis');add('پینتالیس','paintalees');add('پچاس','pachas pachaas');add('پچپن','pachpan');add('ساٹھ','saath');add('پینسٹھ','painsath');add('ستر','sattar');add('پچھتر','pachhattar');add('اسی','assi');add('پچاسی','pachasi');add('نوے','nabbe nabbay');add('پچانوے','pachanwe');add('سو','sau sao');add('ڈیڑھ','derh dehr');add('ڈھائی','dhai dhaai');add('ساڑھے','sarhe sade saare');add('سوا','sawa');add('پونے','paune poune');
return o})();
/* a Roman number word that cannot be an ordinary English word, so plain English sentences are never touched */
const CBRU_SURE=/\b(ek|aik|teen|paanch|panch|saat|aath|nau|sau|bees|tees|chalees|pachas|sattar|assi|nabbe|sawa|derh|dhai|sarhe|paune|pachees|paintees|ikkis|barah|pandrah)\b/;
/* Urdu words -> the English words the parsers below already understand */
const CBTOK=(()=>{const r={ہاں:'yes',جی:'yes',یس:'yes',ٹھیک:'ok',درست:'right',صحیح:'right',بالکل:'sure',لیا:'took',لی:'took',لے:'took',کھایا:'ate',کھائی:'ate',کھائے:'ate',کھائیں:'ate',
نہیں:'no',نہی:'no',نا:'no',نہ:'no',
ابھی:'now',صبح:'morning',شام:'evening',رات:'night',دوپہر:'afternoon',سہپہر:'afternoon',فجر:'early morning',پہلے:'ago',گھنٹہ:'hours',گھنٹے:'hours',گھنٹوں:'hours',منٹ:'minutes',منٹوں:'minutes',بجے:'',بجکر:'',بجنے:'',
نہار:'fasting',رینڈم:'random',اور:'and',پھر:'then',بھی:'also',
ناشتہ:'breakfast',ناشتے:'breakfast',ناشتا:'breakfast',لنچ:'lunch',ڈنر:'dinner',اسنیک:'snack',اسنیکس:'snack',آدھا:'half',آدھی:'half',آدھے:'half',
اعشاریہ:'point',پوائنٹ:'point',پوانٹ:'point',ڈاٹ:'point',بٹا:'over',بائی:'over',اوور:'over',
میں:'',نے:'',کے:'',کا:'',کی:'',کو:'',سے:'',ہے:'',ہیں:'',تھا:'',تھی:'',ہوں:'',آج:'',تقریبا:'',کھانا:'',کھانے:'',
پلیٹ:'',پلیٹیں:'',گلاس:'',کپ:'',پیالی:'',پیالہ:'',کٹوری:'',چمچ:'',ٹکڑا:'',ٹکڑے:'',عدد:''};const o=Object.create(null);for(const k in r)o[cbN(k)]=r[k];return o})();
/* extra words that only mean something when the question is about food */
const CBFOODTOK=Object.assign(Object.create(null),{صبح:'breakfast',دوپہر:'lunch',رات:'dinner',شام:'snack'});

/* spoken dishes -> the app's own dish names (shared data: dish-ur.json). Longest phrase first so "چنا چاٹ" wins over "چنا". */
let cbPhrases=null;
function cbBuildPhrases(){
const L=[['جی ہاں','yes'],['جی نہیں','no'],['ہاں جی','yes'],['ہاں ہاں','yes'],['جی ٹھیک','yes'],['نہیں جی','no'],
['آدھا گھنٹہ پہلے','half an hour ago'],['آدھے گھنٹے پہلے','half an hour ago'],['ابھی ابھی','just now'],['کچھ دیر پہلے','few minutes ago'],['تھوڑی دیر پہلے','few minutes ago'],
['ناشتے سے پہلے','before breakfast'],['کھانے سے پہلے','before meal'],['کھانے کے بعد','after meal'],['ناشتے کے بعد','after breakfast'],['نہار منہ','fasting'],['خالی پیٹ','fasting'],
['دوپہر کے کھانے','lunch'],['دوپہر کا کھانا','lunch'],['دوپہر کی روٹی','lunch'],['رات کے کھانے','dinner'],['رات کا کھانا','dinner'],['شام کی چائے','snack'],
['پتہ نہیں','not sure'],['پتا نہیں','not sure'],['معلوم نہیں','not sure'],['کسی بھی وقت','random'],['کوئی بھی وقت','random'],['کبھی بھی','random'],
['ڈیڑھ سو','150'],['ڈھائی سو','250'],['سوا سو','125'],['ساڑھے تین سو','350']];
try{for(const k in DISH_UR){const d=DISH_UR[k];[d.ur,...(d.alias||[])].forEach(a=>L.push([a,k.toLowerCase()]))}}catch(e){}
cbPhrases=L.map(([a,b])=>[cbUW(cbN(a).replace(/ /g,'\\s+')),b,cbN(a).length]).sort((x,y)=>y[2]-x[2]);return cbPhrases}

/* Folds Urdu number words into digits and maps the rest to the English words the parsers know.
   kind: 'num' (a reading), 'time', 'food', 'yn', 'ctx'. English input passes through untouched. */
function cbPre(text,kind){
let s=cbN(text);
if(!cbHasUr(s)&&(kind==='num'||kind==='time')&&CBRU_SURE.test(s))s=s.replace(/[a-z]+/g,w=>CBRU[w]||w);
if(!cbHasUr(s))return s;
for(const[re,en]of(cbPhrases||cbBuildPhrases()))s=s.replace(re,' '+en+' ');
s=s.replace(/([,;?!])/g,' $1 ').replace(/\.(?!\d)/g,' . ');
const t=s.split(/\s+/).filter(Boolean),out=[];let run=null,mod=0;
const unit=/^(گھنٹہ|گھنٹے|گھنٹوں|منٹ|منٹوں)$/;
const flush=nx=>{if(!run)return;const v=run.h*100+(run.t||0);run=null;
if(kind==='time'&&v%1!==0&&v<25&&!unit.test(nx||'')){const h=Math.floor(v),m=Math.round((v-h)*60);out.push(h+':'+String(m).padStart(2,'0'))}else out.push(String(v))};
for(let i=0;i<t.length;i++){const k=t[i],nx=t[i+1];
if(k==='ساڑھے'||k==='پونے'){flush(k);mod=k==='ساڑھے'?.5:-.25;continue}
if(k==='سوا'){flush(k);if(nx==='سو'){run={h:0,t:1.25}}else mod=.25;continue}
if(k==='ڈیڑھ'){flush(k);run={h:0,t:1.5};continue}
if(k==='ڈھائی'){flush(k);run={h:0,t:2.5};continue}
if(k in CBNU&&!(k==='اسی'&&nx==='وقت')){const n=CBNU[k]+mod;
if(mod){mod=0;flush(k);run={h:0,t:n}}
else if(!run)run={h:0,t:n};
else if(run.t===null&&run.h>0)run.t=n;
else{flush(k);run={h:0,t:n}}continue}
if(k==='سو'){if(run&&run.t!==null&&run.h===0){run.h=run.t;run.t=null}else if(!run)run={h:1,t:null};continue}
flush(k);mod=0;
if(/^\d/.test(k)){out.push(k);continue}
if(kind==='food'&&k in CBFOODTOK){out.push(CBFOODTOK[k]);continue}
if(k==='پر'&&/^\d/.test(out[out.length-1]||'')&&(/^\d/.test(nx||'')||(nx in CBNU))){out.push('over');continue}
if(k in CBTOK){if(CBTOK[k])out.push(CBTOK[k]);continue}
out.push(k)}
flush('');
return out.join(' ').replace(/\s+([,;.?!])/g,'$1').trim()}

/* every number said or typed, in order: "130 over 80", "one thirty over eighty", "a hundred and twenty five" -> [130,80] / [130,80] / [125]; Urdu too: "ایک سو تیس بٹا اسی" -> [130,80] */
function cbNums(text){
const t=cbPre(text,'num').replace(/(\d)\s*point\s*(\d)/g,'$1.$2').replace(/\ba hundred\b/g,'one hundred').replace(/[^a-z0-9.]+/g,' ').trim().split(' ').filter(Boolean),out=[];let cur=null;
const push=()=>{if(cur!==null)out.push(cur);cur=null};
let dec=0;
for(const w of t){
if(w==='point'){push();dec=out.length?1:0;continue}
if(dec){dec=0;const dg=/^\d+$/.test(w)?w:(Object.prototype.hasOwnProperty.call(CBN,w)&&CBN[w]<10?String(CBN[w]):null);if(dg!==null){out[out.length-1]=parseFloat(out[out.length-1]+'.'+dg);continue}}
if(/^\d+(\.\d+)?$/.test(w)){push();out.push(parseFloat(w));continue}
if(w==='hundred'){cur=(cur||1)*100;continue}
if(w==='and'&&cur!==null&&cur>=100)continue;
if(!Object.prototype.hasOwnProperty.call(CBN,w)){push();continue}
const u=CBN[w];
if(cur===null)cur=u;
else if(u<10&&cur>=20&&cur%10===0)cur+=u;
else if(u>=10&&cur>=1&&cur<10)cur=cur*100+u;
else if(cur>=100&&cur%100===0&&u>0&&u<100)cur+=u;
else if(cur>=100&&cur%10===0&&u>0&&u<10)cur+=u;
else{push();cur=u}}
push();return out}
const cbYN=t=>{t=cbPre(t,'yn');if(/\b(no|nope|nahi|nahin|nai|not|never|didn'?t|haven'?t|hasn'?t|don'?t|na)\b/.test(t))return'no';if(/\b(yes|yeah|yep|yup|ya|haan|han|ji|ok|okay|sure|correct|right|done|did|have|had|took|taken)\b/.test(t))return'yes';return null};
const cbCtx=t=>{t=cbPre(t,'ctx');if(/fast|empty|khali|nihar|before (food|eat|break|meal)|morning sugar|waking|woke/.test(t))return'Fasting';if(/after|ate|eating|eaten|meal|post|baad|khana|lunch|dinner|breakfast/.test(t))return'After meal';if(/random|any ?time|casual|not sure|don'?t know|dont know|whenever|no idea/.test(t))return'Random';return null};
/* [stored English name, English words, red-flag, Urdu words] */
const CBSYM=[
['Dizzy',/dizz|giddy|chakkar|light.?head/,0,/چکر|سر گھوم|سرگھوم/],['Very thirsty',/thirst|pyas|dry mouth/,0,/پیاس|منہ خشک|حلق خشک/],['Weak or tired',/weak|tired|fatigue|kamzor|thak|no energy|exhaust/,0,/کمزور|تھک|نڈھال|سستی|طاقت نہیں/],
['Blurry vision',/blur|vision|dhundla|cannot see|can'?t see/,0,/دھندل|دھندھل|دکھائی نہیں|صاف نظر نہیں|نظر.{0,8}(کمزور|خراب)/],['Headache',/head.?ache|head (pain|hurt)|sar dard|migraine/,0,/سر ?درد|سر میں درد|سر دکھ/],['Shaky or sweating',/shak|trembl|sweat|pasina|kaamp|palpit/,0,/کانپ|کپکپ|لرز|پسین|دل گھبرا|دھڑکن/],
['Feeling sick',/nause|vomit|sick|ulti|queasy/,0,cbUW('متلی|قے|الٹی|جی متلا|جی خراب|طبیعت خراب')],['Passing urine often',/urin|toilet|\bpee\b|peshab/,0,/پیشاب|باتھ ?روم|واش ?روم/],['Numb or tingling feet',/numb|tingl|burning feet|pins and/,0,cbUW('سن|سنسناہٹ|جھنجھناہٹ|چیونٹیاں')],
['Chest pain',/chest|seene|heart pain|pressure in/,1,cbUW('سینے|سینہ|چھاتی|دل میں درد|دل کا درد')],['Trouble breathing',/breath|saans|gasp/,1,/سانس/],['Confused or fainting',/confus|faint|pass(ed)? out|unconscious|behosh|slurred/,1,/بے ?ہوش|غش|الجھ|ہوش نہیں|لڑکھڑا/]];
const cbFine=t=>/\b(none|nothing|fine|good|well|okay|ok|healthy|theek|thik|normal|no problem|no)\b/.test(String(t||'').toLowerCase());
const cbFineUr=n=>(/ٹھیک|اچھ|بہتر|خیریت|کچھ نہیں|کوئی (مسئلہ|تکلیف|بات|علامت)? ?نہیں|کوئی نہیں|نارمل/.test(n))&&!/(ٹھیک|اچھا|اچھی|بہتر|ٹھیک ٹھاک) نہیں|طبیعت خراب/.test(n);
function cbSym(t){const raw=String(t||''),n=cbN(raw),s=raw.toLowerCase();const hit=CBSYM.filter(x=>x[1].test(s)||x[3].test(n)).map(x=>x[0]);if(hit.length)return hit;return(cbHasUr(raw)?cbFineUr(n):cbFine(raw))?['None']:null}
/* a time of day. Returns {t:timestamp} or {err:'future'|'none'}. Never a time in the future. Understands Urdu ("صبح ساڑھے آٹھ بجے", "2 گھنٹے پہلے"). */
function cbTime(text,now=Date.now()){
let s=cbPre(text,'time').trim();if(!s)return{err:'none'};
const ret=t=>t>now+10*6e4?{err:'future'}:{t};
if(/\b(just now|right now|now|moment ago|few minutes ago)\b/.test(s))return{t:now};
if(/half an hour ago/.test(s))return{t:now-30*6e4};
let m=s.match(/(\d+(?:\.\d+)?|an?|one|two|three|four|five|six)\s*(hours?|hrs?|minutes?|mins?)\s*ago/);
if(m){const nm={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6}[m[1]]||+m[1];return{t:now-nm*(/^h/.test(m[2])?36e5:6e4)}}
const wd=s.replace(/\b(zero|oh|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)\b/g,x=>CBN[x]);
const d=new Date(now);const mk=(h,mi)=>{const x=new Date(now);x.setHours(h,mi,0,0);return+x};
const pm=/\b(pm|p\.m\.?|afternoon|evening|night|tonight)\b|\bin the (afternoon|evening|night)\b/.test(s),am=/\b(am|a\.m\.?|morning)\b/.test(s);
m=wd.match(/half past (\d{1,2})/);let h=null,mi=0;
if(m){h=+m[1];mi=30}
else if(m=wd.match(/(\d{1,2})\s*(?:[:.]\s*|\s+)(\d{2})(?!\d)/)){h=+m[1];mi=+m[2]}
else if(m=wd.match(/\b(\d{1,2})\b/)){h=+m[1]}
if(h!==null&&h<=24&&mi<60){
if(/noon/.test(s)&&h===12&&!pm&&!am)return ret(mk(12,mi));
if(pm&&h<12)h+=12;else if(am&&h===12)h=0;
if(!pm&&!am&&h<12){const a=mk(h,mi),b=mk(h+12,mi),c=[a,b].filter(x=>x<=now+10*6e4);return c.length?{t:Math.max(...c)}:{err:'future'}}
return ret(mk(h%24,mi))}
if(/before breakfast|early morning|woke|waking/.test(s))return ret(mk(7,0));
if(/breakfast|morning/.test(s))return ret(mk(8,30));
if(/\bnoon\b|lunch/.test(s))return ret(mk(13,30));
if(/afternoon/.test(s))return ret(mk(13,0));
if(/dinner|night|bed/.test(s))return ret(mk(20,30));
if(/evening/.test(s))return ret(mk(18,0));
return{err:'none'}}
/* food sentence -> clean list [{name,n,type}]; n = how many (rotis etc.), type = Breakfast/Lunch/Dinner/Snack when said. Urdu, English and Roman Urdu. */
const CBFA=[[/chapat+i|phulka|roti|bread|naan/,'Roti'],[/brown rice/,'Brown rice'],[/rice|chawal|pulao/,'Plain rice'],[/dal\b|daal|lentil/,'Daal'],[/\begg|anda/,null],[/yogh?urt|dahi|curd/,'Plain yogurt (dahi)'],[/oats|porridge|daliya/,'Oats porridge'],[/\btea\b|chai/,'Chai with sugar'],[/lassi/,'Sweet lassi'],[/\bmilk|doodh/,'Milk'],[/biscuit/,'Tea biscuits'],[/salad/,'Green salad'],[/sabzi|vegetable|sabji/,'Mixed vegetable sabzi'],[/biryani/,'Chicken biryani'],[/samosa/,'Samosa'],[/pakora/,'Pakora'],[/banana|kela/,'Banana'],[/apple|seb\b/,'Apple'],[/almond|badam/,'Almonds'],[/paratha/,'Plain paratha'],[/karahi/,'Chicken karahi'],[/chicken/,'Chicken tikka'],[/soft drink|cola|pepsi|soda|coke/,'Soft drink']];
function cbFood(text,dishNames,hourNow){
let s=cbPre(text,'food').replace(/[\u2018\u2019']/g,"'");
const parts=s.split(/,|;|\.|\n|\band\b|\bthen\b|\balso\b|\bplus\b|\+|\baur\b/).map(x=>x.trim()).filter(Boolean);
const dflt=hourNow<11?'Breakfast':hourNow<16?'Lunch':hourNow<19?'Snack':'Dinner';let cur=null;const out=[];
for(const p0 of parts){let p=p0;const mt=p.match(/breakfast|lunch|dinner|supper|snack|nashta|naashta/);
if(mt)cur=/lunch/.test(mt[0])?'Lunch':/dinner|supper/.test(mt[0])?'Dinner':/snack/.test(mt[0])?'Snack':'Breakfast';
p=p.replace(/\b(for|at|in the|during)\s+(breakfast|lunch|dinner|supper|snack|nashta|naashta|morning|evening|night)\b/g,' ').replace(/\b(i|we|had|have|has|ate|eaten|eat|took|taken|today|some|a|an|the|my|of|few|little|bit|just|also|only|was|were|is|about|around|like|first|later|after|that|now|ago)\b/g,' ').replace(/\b(breakfast|lunch|dinner|supper|snack|nashta|naashta)\b/g,' ').replace(/\s+/g,' ').trim();
if(!p||/^(nothing|none|no)$/.test(p))continue;
let n=1;const q=p.match(/^(\d+(?:\.\d+)?|one|two|three|four|five|half)\b/);if(q){n=q[1]==='half'?.5:/\d/.test(q[1])?+q[1]:CBN[q[1]];p=p.slice(q[0].length).trim();if(!p)continue}
if(n>8)n=8;
const sp=p.replace(/\b(\w{3,}?)(e?s)\b/g,'$1');let name=null;
const exact=dishNames.filter(d=>sp.includes(d.toLowerCase())||p.includes(d.toLowerCase())).sort((a,b)=>b.length-a.length)[0];
if(exact)name=exact;else{for(const[re,nm]of CBFA)if(re.test(p)){name=nm||'Boiled eggs';break}}
const clean=(name||p).replace(/\b\w/g,c=>c.toUpperCase());
out.push({name:name||clean,n,type:cur,matched:!!name})}
const fm=(out.find(x=>x.type)||{}).type;out.forEach(x=>{if(!x.type)x.type=fm||dflt});
const seen={};return out.filter(x=>{const k=x.name+x.type;if(seen[k]){seen[k].n+=x.n;return false}seen[k]=x;return true})}
/*CB-PURE-END*/

/* ---------- Text shown and spoken by the bot: [English, Urdu]. A function takes the values it needs. ---------- */
const cbU=()=>CBL()==='ur';
const CBX={
title:['Care Buddy','کیئر بڈی'],aria:['Care Buddy daily check-in','کیئر بڈی روزانہ جائزہ'],
back:['Back','واپس'],close:['Close','بند کریں'],voiceOn:['Turn voice on','آواز چالو کریں'],voiceOff:['Turn voice off','آواز بند کریں'],
langBtn:['اردو','English'],langAria:['Switch to Urdu','انگریزی میں تبدیل کریں'],
qn:[(n,m)=>`Question ${n} of ${m}`,(n,m)=>`سوال ${n} از ${m}`],
hear:['Hear again','دوبارہ سنیں'],yes:['Yes','جی ہاں'],no:['No','نہیں'],
heard:['I heard','میں نے سنا'],heardSay:[l=>`I heard: ${l}. Is that right?`,l=>`میں نے سنا: ${l}۔ کیا یہ درست ہے؟`],
rightYes:['Yes, that is right','جی ہاں، درست ہے'],rightNo:['No, say it again','نہیں، دوبارہ بولیں'],again:['Okay. Please tell me again.','ٹھیک ہے۔ براہِ کرم دوبارہ بتائیں۔'],
listening:['Listening… speak now','سنا جا رہا ہے… اب بولیں'],tapSpeak:['Tap to speak','بولنے کے لیے ٹیپ کریں'],tapSpeakAria:['Tap and speak','ٹیپ کریں اور بولیں'],stopAria:['Stop listening','سننا بند کریں'],
typeHere:['Or type here','یا یہاں لکھیں'],typeAria:['Type your answer','اپنا جواب لکھیں'],ok:['OK','ٹھیک ہے'],done:['Done','مکمل'],fine:['I feel fine','میں ٹھیک ہوں'],
pickTime:['Or pick a time','یا وقت منتخب کریں'],useTime:['Use this time','یہ وقت استعمال کریں'],
badYN:['Sorry, I did not catch that. Please tap Yes or No.','معاف کیجیے، بات واضح نہیں ہوئی۔ براہِ کرم "جی ہاں" یا "نہیں" دبائیں۔'],
badCh:['Sorry, I did not catch that. Please tap one answer.','معاف کیجیے، بات واضح نہیں ہوئی۔ براہِ کرم کوئی ایک جواب دبائیں۔'],
badSym:['Sorry, I did not catch that. Please tap what you feel, or say "I feel fine".','معاف کیجیے، بات واضح نہیں ہوئی۔ براہِ کرم جو محسوس ہو رہا ہے وہ دبائیں، یا "میں ٹھیک ہوں" کہیں۔'],
timeFuture:['That time has not come yet today. Please say the time again.','وہ وقت آج ابھی آیا ہی نہیں۔ براہِ کرم وقت دوبارہ بتائیں۔'],
timeBad:['Sorry, I did not catch the time. Try: 8 in the morning, or 2 hours ago.','معاف کیجیے، وقت واضح نہیں ہوا۔ مثال: صبح 8 بجے، یا 2 گھنٹے پہلے۔'],
nothingFood:['Nothing eaten','کچھ نہیں کھایا'],nothingBtn:['I have not eaten anything','میں نے ابھی کچھ نہیں کھایا'],
foodBad:['I did not catch any food. Please say it again, or tap the foods below.','کھانے کا نام واضح نہیں ہوا۔ براہِ کرم دوبارہ بتائیں، یا نیچے سے کھانا چنیں۔'],
needSym:['Please tap what you feel, or tap "I feel fine".','براہِ کرم جو محسوس ہو رہا ہے وہ دبائیں، یا "میں ٹھیک ہوں" دبائیں۔'],needTime:['Please pick a time first.','پہلے کوئی وقت منتخب کریں۔'],timeNotYet:['That time has not come yet today.','وہ وقت آج ابھی آیا ہی نہیں۔'],
micOff:['The microphone is off. Please tap an answer or type instead.','مائیکروفون بند ہے۔ براہِ کرم جواب دبائیں یا لکھیں۔'],noSpeech:['I did not hear anything. Tap the microphone to try again.','کچھ سنائی نہیں دیا۔ دوبارہ کوشش کے لیے مائیکروفون دبائیں۔'],
noMic:['Voice answers are not available in this browser. You can tap or type.','اس براؤزر میں آواز سے جواب ممکن نہیں۔ آپ دبا کر یا لکھ کر جواب دے سکتے ہیں۔'],
noVoice:['This phone has no Urdu voice, so questions are shown but not read aloud. You can still tap, type or speak your answers. An Urdu voice can be added in the phone’s text-to-speech settings.','اس فون میں اردو آواز موجود نہیں، اس لیے سوالات صرف اسکرین پر دکھائے جائیں گے۔ آپ پھر بھی دبا کر، لکھ کر یا بول کر جواب دے سکتے ہیں۔ اردو آواز فون کی ٹیکسٹ ٹو اسپیچ سیٹنگز میں شامل کی جا سکتی ہے۔'],
sumHead:['Here is what I wrote down','میں نے جو لکھا وہ یہ ہے'],sumSub:['Check it, then tap Save.','اسے دیکھ لیں، پھر "محفوظ کریں" دبائیں۔'],
sumSay:['Thank you. Please check what I wrote down. Then tap Save.','شکریہ۔ براہِ کرم دیکھ لیں کہ میں نے کیا لکھا ہے۔ پھر "محفوظ کریں" دبائیں۔'],
saveAll:['Save everything','سب کچھ محفوظ کریں'],startAgain:['Start again','دوبارہ شروع کریں'],change:['Change','تبدیل کریں'],changeAria:[t=>`Change ${t}`,t=>`${t} تبدیل کریں`],
saved:['All saved. Thank you!','سب محفوظ ہو گیا۔ شکریہ!'],important:['Important:','اہم بات:'],emerg:['Call emergency 1122','ایمرجنسی 1122 پر کال کریں'],finish:['Finish','مکمل کریں'],
foodAdded:[n=>`${n} food item${n>1?'s':''} added. `,n=>`${n} کھانے کی چیز${n>1?'یں':''} شامل کی گئی${n>1?'ں':''}۔ `],
medTicked:[n=>`${n} medicine dose${n>1?'s':''} ticked. `,n=>`${n} خوراک پر ٹِک لگا دیا گیا۔ `],
noMeds:['Add your medicines on the Home screen so I can tick them next time. ','اپنی دوائیں ہوم اسکرین پر شامل کریں تاکہ اگلی بار میں انہیں ٹِک کر سکوں۔ '],
savedSay:['Saved. Please read the important note on the screen.','محفوظ ہو گیا۔ براہِ کرم اسکرین پر اہم نوٹ پڑھ لیں۔'],savedOk:['All saved. Thank you. Take care.','سب محفوظ ہو گیا۔ شکریہ۔ اپنا خیال رکھیں۔'],
toastSaved:['Your check-in is saved','آپ کا روزانہ جائزہ محفوظ ہو گیا'],
w_low54:['Your sugar was very low. Treat it the way your doctor has advised and recheck soon.','آپ کی شوگر بہت کم تھی۔ ڈاکٹر کی ہدایت کے مطابق فوراً علاج کریں اور جلد دوبارہ چیک کریں۔'],
w_low:['Your sugar was low. Treat it the way your doctor has advised and recheck soon.','آپ کی شوگر کم تھی۔ ڈاکٹر کی ہدایت کے مطابق علاج کریں اور جلد دوبارہ چیک کریں۔'],
w_high:['Your sugar was very high. Drink water and recheck. If you feel sick or drowsy, get help now.','آپ کی شوگر بہت زیادہ تھی۔ پانی پئیں اور دوبارہ چیک کریں۔ اگر متلی ہو یا غنودگی محسوس ہو تو فوراً مدد حاصل کریں۔'],
w_bp:['Your blood pressure was very high. Rest and recheck in 5 minutes. If it stays high, or you have chest pain, get help now.','آپ کا بلڈ پریشر بہت زیادہ تھا۔ آرام کریں اور 5 منٹ بعد دوبارہ چیک کریں۔ اگر زیادہ ہی رہے، یا سینے میں درد ہو تو فوراً مدد حاصل کریں۔'],
w_red:[l=>`You mentioned ${l}. This can be serious. If it is happening now, call emergency help.`,l=>`آپ نے ${l} کا ذکر کیا۔ یہ سنگین ہو سکتا ہے۔ اگر یہ ابھی ہو رہا ہے تو فوراً ایمرجنسی میں کال کریں۔`],
mgUnit:['milligrams per decilitre','ملی گرام فی ڈیسی لیٹر'],mmolUnit:['millimoles per litre','ملی مول فی لیٹر']};
const CT=(k,...a)=>{const v=CBX[k][cbU()?1:0];return typeof v==='function'?v(...a):v};
const cbSymUr={Dizzy:'چکر آنا','Very thirsty':'بہت پیاس لگنا','Weak or tired':'کمزوری یا تھکاوٹ','Blurry vision':'نظر دھندلی ہونا',Headache:'سر درد','Shaky or sweating':'کانپنا یا پسینہ آنا','Feeling sick':'متلی یا طبیعت خراب','Passing urine often':'بار بار پیشاب آنا','Numb or tingling feet':'پاؤں سن یا جھنجھناہٹ','Chest pain':'سینے میں درد','Trouble breathing':'سانس لینے میں دشواری','Confused or fainting':'الجھن یا بے ہوشی',None:'کوئی نہیں'};
const cbTypeUr={Breakfast:'ناشتہ',Lunch:'دوپہر کا کھانا',Dinner:'رات کا کھانا',Snack:'ہلکا کھانا'};
const cbSymL=k=>cbU()?(cbSymUr[k]||k):k;
const cbDishL=k=>cbU()&&DISH_UR[k]?DISH_UR[k].ur:k;
const cbSep=()=>cbU()?'، ':', ';
const cbFL=f=>f.map(x=>(x.n!==1?x.n+' × ':'')+cbDishL(x.name)+' ('+(cbU()?(cbTypeUr[x.type]||x.type):x.type.toLowerCase())+')').join(cbSep());

/* "nothing" / "I have not eaten" in English, Roman Urdu or Urdu. Only used on the food question. */
const cbNoFood=t=>{const e=String(t||'').toLowerCase().replace(/[.!?,]/g,' ').replace(/\s+/g,' ').trim(),u=String(t||'').replace(/[\u064B-\u065F\u0670.!?,،۔]/g,' ').replace(/\s+/g,' ').trim();
return /^(nothing|none|no|nope|nil|not yet)( (yet|so far|today|at all))*$/.test(e)||(/(nothing|not anything|no food)\b/.test(e)&&!/\d|roti|rice|dal|chai/.test(e))||/(did not|didn'?t|have not|haven'?t|not) (eat|eaten|had)/.test(e)||/\b(kuch|kuchh|kch) (bhi )?(nahi|nahin|nai|nhi)\b/.test(e)||/\b(nahi|nahin|nhi) (khaya|khai|kha)\b/.test(e)||/^(کچھ|کچھ بھی|کوئی چیز) (بھی )?(نہیں|نہی)( کھایا| کھائی)?$/.test(u)||/(نہیں|نہی) کھایا/.test(u)||u==='نہیں'||u==='کچھ نہیں'}
const CBE=document.createElement('div');CBE.id='cb';CBE.setAttribute('role','dialog');CBE.setAttribute('aria-modal','true');CBE.setAttribute('translate','no');document.body.appendChild(CBE);
const CBSR=window.SpeechRecognition||window.webkitSpeechRecognition,CBLANG=navigator.language||'en-US';
const cbRecLang=()=>cbU()?'ur-PK':(/^ur/i.test(CBLANG)?'en-PK':CBLANG);
let CB={on:false,i:0,a:{},pend:null,edit:false,muted:false,heard:'',live:false,msg:'',noMic:!CBSR,hist:[],noVoice:false},cbRec=null,cbTimer=0;
const cbIc=(p,s=24)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const CBI={bot:'<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v4"/>',spk:'<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a9 9 0 010 14"/>',mute:'<path d="M11 5L6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',back:'<path d="m15 18-6-6 6-6"/>',ok:'<path d="M5 12l5 5 9-10"/>'};
const cbT=t=>{const d=new Date(t);if(!cbU())return d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});const h=d.getHours(),m=String(d.getMinutes()).padStart(2,'0');return(h>=4&&h<12?'صبح':h<16?'دوپہر':h<19?'شام':'رات')+' '+(h%12||12)+':'+m};
const cbMg=()=>!(S.p&&S.p.u==='mmol');
const CBQUICK=[['Just now',['Just now','ابھی']],['This morning',['This morning','آج صبح']],['Afternoon',['Afternoon','دوپہر']],['Evening',['Evening','شام']]];
const CBFOODCHIPS=['Roti','Plain rice','Daal','Chai with sugar','Chai without sugar','Boiled eggs','Banana','Milk'];
const CBS=[
{id:'gT',t:['Sugar tested today','آج شوگر چیک کی'],q:['Have you tested your blood sugar today?','کیا آپ نے آج اپنی شوگر چیک کی ہے؟'],k:'yn'},
{id:'gV',t:['Sugar reading','شوگر کی ریڈنگ'],q:['What was the reading?','ریڈنگ کیا تھی؟'],h:()=>cbMg()?['For example: one twenty five','مثال: ایک سو پچیس']:['For example: seven point five','مثال: ساڑھے سات'],k:'num',skip:a=>a.gT!=='yes',
 parse:x=>{const n=cbNums(x)[0];if(n==null)return{err:cbU()?'مجھے کوئی عدد سنائی نہیں دیا۔':'I did not hear a number.'};const mg=cbMg()?n:n*18.016;if(mg<40||mg>600)return{err:cbU()?`یہ درست نہیں لگتا۔ براہِ کرم ${mm(40)} اور ${mm(600)} کے درمیان کوئی عدد بتائیں۔`:`That does not look right. Please say a number between ${mm(40)} and ${mm(600)}.`};return{val:Math.round(mg)}},
 lab:v=>`\u2066${mm(v)} ${unit()}\u2069`,say:v=>`${mm(v)} ${cbU()?(cbMg()?CT('mgUnit'):CT('mmolUnit')):unit()}`},
{id:'gW',t:['Test time','ٹیسٹ کا وقت'],q:['When did you take the test?','آپ نے ٹیسٹ کب کیا تھا؟'],h:()=>['For example: 8 in the morning, or 2 hours ago','مثال: صبح 8 بجے، یا 2 گھنٹے پہلے'],k:'time',skip:a=>a.gT!=='yes',lab:cbT},
{id:'gC',t:['Test type','ٹیسٹ کی قسم'],q:['Was it fasting, after eating, or a random test?','یہ نہار منہ تھی، کھانے کے بعد، یا کسی بھی وقت؟'],k:'ch',skip:a=>a.gT!=='yes',opts:[['Fasting',['Fasting (before eating)','نہار منہ (کھانے سے پہلے)']],['After meal',['After eating','کھانے کے بعد']],['Random',['Random','کسی بھی وقت']]],parse:cbCtx,lab:v=>{const o=CBS[3].opts.find(o=>o[0]===v);return o?o[1][cbU()?1:0]:v}},
{id:'sy',t:['Feeling','کیسا محسوس ہو رہا ہے'],q:['Are you feeling any of these?','کیا آپ ان میں سے کچھ محسوس کر رہے ہیں؟'],h:()=>['Tap all that apply, or say it','جو لاگو ہو ان سب پر ٹیپ کریں، یا بول کر بتائیں'],k:'multi',opts:CBSYM.map(x=>x[0]),lab:v=>v.map(cbSymL).join(cbSep())},
{id:'bT',t:['Blood pressure checked','بلڈ پریشر چیک کیا'],q:['Have you checked your blood pressure today?','کیا آپ نے آج بلڈ پریشر چیک کیا ہے؟'],k:'yn'},
{id:'bV',t:['Blood pressure','بلڈ پریشر'],q:['What was the reading? Top number, then bottom number.','ریڈنگ کیا تھی؟ پہلے اوپر والا عدد، پھر نیچے والا۔'],h:()=>['For example: 130 over 80','مثال: 130 بٹا 80'],k:'num',skip:a=>a.bT!=='yes',
 parse:x=>{const n=cbNums(x);if(n.length<2)return{err:cbU()?'مجھے دو عدد چاہییں، اوپر والا اور نیچے والا۔ مثال: 130 بٹا 80۔':'I need two numbers, top and bottom. For example: 130 over 80.'};const[s,d]=n;if(!(s>=70&&s<=260&&d>=40&&d<=160&&s>d))return{err:cbU()?'یہ درست نہیں لگتا۔ اوپر والا عدد 70 سے 260 اور نیچے والا 40 سے 160 کے درمیان ہونا چاہیے۔':'That does not look right. Top should be 70 to 260 and bottom 40 to 160.'};return{val:[s,d]}},
 lab:v=>`\u2066${v[0]}/${v[1]} mmHg\u2069`,say:v=>cbU()?`${v[0]} بٹا ${v[1]}`:`${v[0]} over ${v[1]}`},
{id:'mT',t:['Medicine taken today','آج دوا لی'],q:['Have you taken your medicine today?','کیا آپ نے آج اپنی دوا لی ہے؟'],k:'yn'},
{id:'mW',t:['Medicine time','دوا کا وقت'],q:['When did you take your medicine?','آپ نے دوا کب لی تھی؟'],h:()=>['For example: 8 in the morning','مثال: صبح 8 بجے'],k:'time',skip:a=>a.mT!=='yes',lab:cbT},
{id:'fd',t:['Food today','آج کا کھانا'],q:['What food have you eaten today?','آج آپ نے کیا کھایا ہے؟'],h:()=>['Say or type everything, for example: two rotis and daal for lunch. If you have not eaten, tap "I have not eaten anything".','سب کچھ بول کر یا لکھ کر بتائیں، مثال: دوپہر میں دو روٹیاں اور دال۔ اگر کچھ نہیں کھایا تو "میں نے ابھی کچھ نہیں کھایا" دبائیں۔'],k:'food',lab:v=>v.length?cbFL(v):CT('nothingFood')}];
const CBSUM=CBS.length;
const L2=x=>Array.isArray(x)?x[cbU()?1:0]:x;
const cbLab=(s,v)=>s.k==='yn'?CT(v==='yes'?'yes':'no'):s.lab?s.lab(v):String(v);
const cbSay=(s,v)=>s.say?s.say(v):cbLab(s,v);
const cbSteps=()=>CBS.filter(s=>!(s.skip&&s.skip(CB.a)));
const cbCur=()=>CBS[CB.i];
/* ---------- speech out ---------- */
const cbVoice=()=>{try{return speechSynthesis.getVoices().find(v=>/^ur([-_]|$)/i.test(v.lang))||null}catch(e){return null}};
function cbVoicesReady(go){try{const ss=window.speechSynthesis;if(!ss||ss.getVoices().length)return go();let d=0;const f=()=>{if(d)return;d=1;try{ss.removeEventListener('voiceschanged',f)}catch(e){}go()};ss.addEventListener('voiceschanged',f);setTimeout(f,800)}catch(e){go()}}
function cbSpeak(t,after){try{speechSynthesis.cancel()}catch(e){}
let uv=null;if(cbU()){uv=cbVoice();CB.noVoice=!uv}else CB.noVoice=false;
if(CB.muted||!window.speechSynthesis||(cbU()&&!uv)){after&&after();return}
const u=new SpeechSynthesisUtterance(t);u.lang=cbU()?'ur-PK':(/^ur/i.test(CBLANG)?'en-US':CBLANG);if(uv)u.voice=uv;u.rate=cbU()?.85:.88;let d=0;const go=()=>{if(d)return;d=1;after&&after()};u.onend=go;u.onerror=go;setTimeout(go,Math.max(2500,t.length*95));try{speechSynthesis.speak(u)}catch(e){go()}}
/* ---------- speech in ---------- */
function cbStopMic(){clearTimeout(cbTimer);if(cbRec){try{cbRec.onend=cbRec.onresult=cbRec.onerror=null;cbRec.abort()}catch(e){}cbRec=null}CB.live=false}
function cbListen(){if(!CB.on||CB.noMic||CB.live)return;cbStopMic();let r;try{r=new CBSR()}catch(e){CB.noMic=true;return cbDraw()}
r.lang=cbRecLang();r.interimResults=true;r.continuous=false;r.maxAlternatives=1;cbRec=r;CB.live=true;CB.heard='';let fin='';
r.onresult=e=>{let tx='';fin='';for(let i=0;i<e.results.length;i++){tx+=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=e.results[i][0].transcript}CB.heard=tx;const h=$('#cbh');h&&(h.textContent=tx)};
r.onerror=e=>{CB.live=false;if(e.error==='not-allowed'||e.error==='service-not-allowed'){CB.noMic=true;CB.msg=CT('micOff')}else if(e.error==='no-speech')CB.msg=CT('noSpeech');cbDraw()};
r.onend=()=>{CB.live=false;cbRec=null;const t=(fin||CB.heard||'').trim();if(t)cbText(t);else cbDraw()};
try{r.start();cbDraw()}catch(e){CB.live=false}}
/* ---------- flow ---------- */
function cbAsk(){CB.msg='';CB.pend=null;cbDraw();const s=cbCur();if(!s)return;cbSpeak(L2(s.q),()=>{CB.on&&!CB.noMic&&!CB.pend&&cbListen()});if(cbU())setTimeout(()=>CB.on&&cbDraw(),60)}
function cbNext(){CB.msg='';if(CB.edit){const m=CBS.findIndex(x=>!(x.skip&&x.skip(CB.a))&&CB.a[x.id]===undefined);if(m>=0){CB.i=m;return cbAsk()}CB.edit=false;CB.i=CBSUM;return cbSummary()}let j=CB.i+1;while(j<CBSUM&&CBS[j].skip&&CBS[j].skip(CB.a))j++;CB.hist.push(CB.i);CB.i=j;j>=CBSUM?cbSummary():cbAsk()}
function cbBack(){cbStopMic();try{speechSynthesis.cancel()}catch(e){}if(CB.i>=CBSUM&&!CB.edit){CB.i=CB.hist.pop()??0;return cbAsk()}if(CB.edit){CB.edit=false;CB.i=CBSUM;return cbDraw()}if(CB.hist.length){CB.i=CB.hist.pop();cbAsk()}else cbClose()}
function cbSet(val){const s=cbCur();CB.a[s.id]=val;if(s.id==='gT'&&val==='no'){['gV','gW','gC'].forEach(k=>{delete CB.a[k]})}if(s.id==='bT'&&val==='no'){delete CB.a.bV}if(s.id==='mT'&&val==='no'){delete CB.a.mW}cbStopMic();cbNext()}
/* an answer arrived (voice or typed) */
function cbText(x){const s=cbCur();if(!s||!CB.on)return;x=String(x).trim();if(!x)return;CB.msg='';
if(CB.pend){const y=cbYN(x);if(y==='yes'&&!/\d/.test(cbN(x)))return cbAccept();if(y==='no'&&!/\d/.test(cbN(x))){CB.pend=null;cbSpeak(CT('again'),cbListen);return cbDraw()}CB.pend=null}
if(s.k==='yn'){const y=cbYN(x);if(!y)return cbBad(CT('badYN'));return cbSet(y)}
if(s.k==='ch'){const v=s.parse(x);if(!v)return cbBad(CT('badCh'));return cbSet(v)}
if(s.k==='multi'){const v=cbSym(x);if(!v)return cbBad(CT('badSym'));return cbPropose(v)}
if(s.k==='time'){const r=cbTime(x);if(r.err==='future')return cbBad(CT('timeFuture'));if(r.err)return cbBad(CT('timeBad'));return cbPropose(r.t)}
if(s.k==='food'){if(cbNoFood(x))return cbPropose([]);const f=cbFood(x,Object.keys(DISH),new Date().getHours());if(!f.length)return cbBad(CT('foodBad'));return cbPropose(f)}
const r=s.parse(x);if(r.err)return cbBad(r.err);cbPropose(r.val)}
function cbBad(m){CB.msg=m;cbStopMic();cbDraw();cbSpeak(m)}
function cbPropose(val){CB.pend={val};cbStopMic();cbDraw();cbSpeak(CT('heardSay',cbSay(cbCur(),val)),()=>CB.on&&CB.pend&&!CB.noMic&&cbListen())}
function cbAccept(){const p=CB.pend;if(!p)return;cbSet(p.val)}
/* summary + save */
function cbSummary(){cbStopMic();CB.pend=null;CB.i=CBSUM;cbDraw();cbSpeak(CT('sumSay'))}
/* AI option kept: a food that is not in the built-in table is saved at once, then the AI estimates carbs/calories and the saved meal is updated. Any failure leaves the plain entry. */
async function cbAiFill(rec,f){try{const mm=await claude.use('meal');if(!mm)return;const r=await mm.estimate({lang:LANG(),freeText:true,dish:f.name,portionMultiplier:f.n,mealType:f.type,note:'',unit:unit()});
if(!r||r.status!=='ok'||!r.carbs_g||!r.calories)return;const rd=Math.round,mid=o=>o?rd((o.min+o.max)/2):0;
Object.assign(rec,{c:[rd(r.carbs_g.min),rd(r.carbs_g.max)],k:[rd(r.calories.min),rd(r.calories.max)],gi:({low:'Low',medium:'Medium',high:'High'})[r.glycemic_impact]||'Medium',n:[mid(r.protein_g),mid(r.fat_g),mid(r.fibre_g),mid(r.sugar_g),mid(r.sodium_mg)],alt:(r.swaps||[]).slice(0,3).map(x=>[x.dish,rd(x.carb_saving_g.min),rd(x.carb_saving_g.max),x.why_better]),src:'told to Care Buddy (AI estimate)',as:'AI estimate for: '+f.name+'.'});save()}catch(e){}}
function cbSave(){const now=Date.now(),a=CB.a,W=[];let med=0;
if(a.gT==='yes'&&a.gV){const t=a.gW||now,r={t,v:a.gV,c:a.gC||'Random',src:'Care Buddy'};S.g.push(r);if(a.gV<70)W.push([a.gV<54?'w_low54':'w_low']);else if(a.gV>300)W.push(['w_high'])}
if(a.bT==='yes'&&a.bV){(S.bp=S.bp||[]).push({t:now,s:a.bV[0],d:a.bV[1],src:'Care Buddy'});if(a.bV[0]>=180||a.bV[1]>=120)W.push(['w_bp'])}
if(a.mT==='yes'&&S.p&&S.p.meds&&S.p.meds.length){const k=dk(now),at=a.mW||now,dd=new Date(at),am=dd.getHours()*60+dd.getMinutes(),due=[];
S.p.meds.forEach((m,mi)=>{for(let s=0;s<m.n;s++){const key=k+'|'+mi+'|'+s;if(!S.d[key])due.push([key,tmin(medTime(mi,s))])}});
let pick=due.filter(x=>x[1]<=am+90);if(!pick.length&&due.length)pick=[due.sort((x,y)=>x[1]-y[1])[0]];pick.forEach(([key])=>{S.d[key]={s:'taken',at,src:'Care Buddy'};med++})}
const meals=[],ms=a.fd||[],slot={Breakfast:8,Lunch:13,Dinner:20,Snack:16};
ms.forEach(f=>{const D=DISH[f.name],m=f.n,r=Math.round,d=new Date(now);d.setHours(slot[f.type]||13,0,0,0);const t=Math.min(+d,now);
const rec=D?{dish:f.name,type:f.type,c:[r(D.c[0]*m),r(D.c[1]*m)],k:[r(D.k[0]*m),r(D.k[1]*m)],gi:D.gi,n:(NUT[f.name]||[0,0,0,0,0]).map(x=>r(x*m)),as:'Told to Care Buddy: '+(m!==1?m+' × ':'')+D.u+'.',src:'told to Care Buddy',alt:D.alt,t}:{dish:f.name,type:f.type,c:[0,0],k:[0,0],gi:'Not set',src:'told to Care Buddy (no estimate)',alt:[],t};
(S.meals=S.meals||[]).push(rec);meals.push(rec);if(!D)cbAiFill(rec,f)});
const sy=(a.sy||[]).filter(x=>x!=='None'),red=CBSYM.filter(x=>x[2]&&sy.includes(x[0])).map(x=>x[0]);
if(red.length)W.unshift(['w_red',red]);
(S.chk=S.chk||[]).push({t:now,glucoseTested:a.gT==='yes',glucose:a.gV||null,glucoseAt:a.gW||null,glucoseType:a.gC||null,symptoms:a.sy||[],bpChecked:a.bT==='yes',bp:a.bV||null,medicineTaken:a.mT==='yes',medicineAt:a.mW||null,foods:ms.map(f=>({name:f.name,n:f.n,type:f.type})),src:'Care Buddy'});
save();CB.done={W,med,meals:meals.length,noMeds:a.mT==='yes'&&!(S.p&&S.p.meds&&S.p.meds.length)};cbDraw();cbSpeak(W.length?CT('savedSay'):CT('savedOk'))}
const cbWarn=w=>w[0]==='w_red'?CT('w_red',w[1].map(x=>cbSymL(x).toLowerCase()).join(cbSep())):CT(w[0]);
/* ---------- screen ---------- */
function cbFrame(){CBE.dir=cbU()?'rtl':'ltr';CBE.lang=cbU()?'ur':'en';CBE.classList.toggle('ur',cbU());CBE.setAttribute('aria-label',CT('aria'))}
function cbDraw(){if(!CB.on)return;cbFrame();const s=cbCur(),n=cbSteps(),pos=Math.max(1,n.indexOf(s)+1),E=CBE;
const hd=`<header class="cbh"><button class="cbx" id="cbb" aria-label="${CB.i>=CBSUM&&!CB.done?CT('back'):CT('close')}">${cbIc(CB.i>=CBSUM||CB.hist.length?CBI.back:CBI.x,26)}</button><b>${cbIc(CBI.bot,22)} ${CT('title')}</b><span class="cbhr"><button class="cbx cblang" id="cbl" lang="${cbU()?'en':'ur'}" aria-label="${CT('langAria')}">${CT('langBtn')}</button><button class="cbx" id="cbm" aria-label="${CB.muted?CT('voiceOn'):CT('voiceOff')}" aria-pressed="${CB.muted}">${cbIc(CB.muted?CBI.mute:CBI.spk,24)}</button></span></header>`;
const nv=CB.noVoice&&cbU()&&!CB.muted?`<p class="lbl cbnv" role="note">${esc(CT('noVoice'))}</p>`:'';
if(CB.done){const d=CB.done;E.innerHTML=hd+`<div class="cbm"><div class="cbbub ok">${cbIc(CBI.ok,28)} <b>${CT('saved')}</b></div>${d.W.map(w=>`<div class="alert" style="border-color:var(--bad);margin:12px 0"><p><b>${CT('important')}</b> ${esc(cbWarn(w))}</p></div>`).join('')}${d.W.length?`<a class="emerg" href="tel:1122">${CT('emerg')}</a>`:''}<p class="lbl" style="font-size:1rem">${d.meals?CT('foodAdded',d.meals):''}${d.med?CT('medTicked',d.med):''}${d.noMeds?CT('noMeds'):''}</p><button class="btn full cbbig" id="cbf">${CT('finish')}</button></div>`;
$('#cbf').onclick=cbFinish;$('#cbb').onclick=cbFinish;$('#cbm').onclick=cbMute;$('#cbl').onclick=cbLang;return}
if(CB.i>=CBSUM){const rows=cbSteps().filter(x=>CB.a[x.id]!==undefined).map(x=>`<div class="cbrow"><span><small>${esc(L2(x.t))}</small><b>${esc(cbLab(x,CB.a[x.id]))}</b></span><button class="chip" data-ed="${CBS.indexOf(x)}" aria-label="${esc(CT('changeAria',L2(x.t)))}">${CT('change')}</button></div>`).join('');
E.innerHTML=hd+`<div class="cbm"><div class="cbbub"><b>${CT('sumHead')}</b><span>${CT('sumSub')}</span></div>${rows}<button class="btn full cbbig" id="cbs">${CT('saveAll')}</button><button class="btn sec full cbbig" id="cbc" style="margin-top:10px">${CT('startAgain')}</button></div>`;
$('#cbs').onclick=cbSave;$('#cbc').onclick=()=>{CB.a={};CB.hist=[];CB.i=0;cbAsk()};document.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{cbStopMic();CB.edit=true;CB.i=+b.dataset.ed;cbAsk()});$('#cbb').onclick=cbBack;$('#cbm').onclick=cbMute;$('#cbl').onclick=cbLang;return}
let ans='';const cur=CB.a[s.id];
if(CB.pend)ans=`<div class="cbconf"><small>${CT('heard')}</small><b>${esc(cbLab(s,CB.pend.val))}</b><button class="btn full cbbig" id="cby">${CT('rightYes')}</button><button class="btn sec full cbbig" id="cbn">${CT('rightNo')}</button></div>`;
else{if(s.k==='yn')ans=`<div class="cbyn">${['yes','no'].map(o=>`<button class="btn cbbig ${o}" data-yn="${o}" aria-pressed="${cur===o}">${CT(o)}</button>`).join('')}</div>`;
if(s.k==='ch')ans=s.opts.map(o=>`<button class="chip cbbig cbwide" data-ch="${o[0]}" aria-pressed="${cur===o[0]}">${esc(L2(o[1]))}</button>`).join('');
if(s.k==='multi')ans=`<div class="row cbchips">${s.opts.map(o=>`<button class="chip cbbig" data-sy="${esc(o)}" aria-pressed="${(CB.sy||[]).includes(o)}">${esc(cbSymL(o))}</button>`).join('')}</div><button class="chip cbbig cbwide" data-sy="None" aria-pressed="${(CB.sy||[]).includes('None')}">${CT('fine')}</button><button class="btn full cbbig" id="cbsy">${CT('done')}</button>`;
if(s.k==='time')ans=`<div class="row cbchips">${CBQUICK.map(o=>`<button class="chip cbbig" data-tq="${o[0]}">${o[1][cbU()?1:0]}</button>`).join('')}</div><label class="lbl" for="cbt">${CT('pickTime')}</label><input id="cbt" type="time" class="cbin" dir="ltr"><button class="btn full cbbig" id="cbtg" style="margin-top:8px">${CT('useTime')}</button>`;
if(s.k==='food')ans=`<button class="chip cbbig cbwide" id="cbnof">${CT('nothingBtn')}</button><div class="row cbchips">${CBFOODCHIPS.map(o=>`<button class="chip" data-fd="${esc(cbDishL(o))}">${esc(cbDishL(o))}</button>`).join('')}</div>`}
const mic=!CB.pend&&!CB.noMic?`<button class="cbmic${CB.live?' on':''}" id="cbmc" aria-label="${CB.live?CT('stopAria'):CT('tapSpeakAria')}">${cbIc(CBI.mic,34)}</button><div class="cbl" aria-live="polite">${CB.live?CT('listening'):CT('tapSpeak')}<br><span id="cbh">${esc(CB.heard)}</span></div>`:'';
const txt=!CB.pend&&s.k!=='yn'&&s.k!=='ch'&&s.k!=='time'?`<div class="cbtxt"><${s.k==='food'?'textarea rows="2"':'input'} id="cbi" class="cbin" dir="auto" placeholder="${CT('typeHere')}" aria-label="${CT('typeAria')}" ${s.k==='num'?'inputmode="decimal"':''}>${s.k==='food'?'</textarea>':''}<button class="btn" id="cbsend">${CT('ok')}</button></div>`:'';
const hint=s.h?L2(s.h()):'';
E.innerHTML=hd+`<div class="cbm">${nv}<div class="cbprog" aria-label="${CT('qn',pos,n.length)}">${n.map((_,i)=>`<i class="${i<pos?'on':''}"></i>`).join('')}</div><div class="cbbub"><span class="cbn">${CT('qn',pos,n.length)}</span><b>${esc(L2(s.q))}</b>${hint?`<span>${esc(hint)}</span>`:''}</div>
<button class="chip cbrep" id="cbr">${cbIc(CBI.spk,20)} ${CT('hear')}</button>${CB.msg?`<div class="cbmsg" role="alert">${esc(CB.msg)}</div>`:''}${ans}${mic?`<div class="cbmicw">${mic}</div>`:''}${txt}${CB.noMic&&!CB.pend?`<p class="lbl">${CT('noMic')}</p>`:''}</div>`;
cbBind(s)}
function cbBind(s){const g=x=>$(x);g('#cbb').onclick=cbBack;g('#cbm').onclick=cbMute;g('#cbl').onclick=cbLang;g('#cbr')&&(g('#cbr').onclick=()=>{cbStopMic();cbSpeak(L2(s.q),()=>cbListen())});
g('#cby')&&(g('#cby').onclick=cbAccept);g('#cbn')&&(g('#cbn').onclick=()=>{CB.pend=null;cbDraw();cbListen()});
g('#cbmc')&&(g('#cbmc').onclick=()=>{try{speechSynthesis.cancel()}catch(e){}if(CB.live){cbStopMic();cbDraw()}else cbListen()});
document.querySelectorAll('[data-yn]').forEach(b=>b.onclick=()=>cbSet(b.dataset.yn));
document.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>cbSet(b.dataset.ch));
if(s.k==='multi'){CB.sy=CB.sy||(CB.a.sy&&CB.a.sy.slice())||[];document.querySelectorAll('[data-sy]').forEach(b=>b.onclick=()=>{const v=b.dataset.sy;let l=CB.sy;l=v==='None'?(l.includes('None')?[]:['None']):l.filter(x=>x!=='None');if(v!=='None')l=l.includes(v)?l.filter(x=>x!==v):l.concat(v);CB.sy=l;document.querySelectorAll('[data-sy]').forEach(x=>x.setAttribute('aria-pressed',l.includes(x.dataset.sy)))});
g('#cbsy').onclick=()=>{if(!CB.sy.length){CB.msg=CT('needSym');return cbDraw()}const v=CB.sy.slice();CB.sy=null;cbSet(v)}}
document.querySelectorAll('[data-tq]').forEach(b=>b.onclick=()=>cbText(b.dataset.tq));
g('#cbtg')&&(g('#cbtg').onclick=()=>{const v=g('#cbt').value;if(!v){CB.msg=CT('needTime');return cbDraw()}const[h,m]=v.split(':').map(Number),d=new Date();d.setHours(h,m,0,0);if(+d>Date.now()+6e5){CB.msg=CT('timeNotYet');return cbDraw()}cbPropose(+d)});
g('#cbnof')&&(g('#cbnof').onclick=()=>cbSet([]));
document.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>{const i=g('#cbi');if(i){i.value=(i.value?i.value+cbSep():'')+b.dataset.fd;i.focus()}});
const send=()=>{const i=g('#cbi');if(i&&i.value.trim())cbText(i.value)};g('#cbsend')&&(g('#cbsend').onclick=send);g('#cbi')&&(g('#cbi').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}})}
function cbMute(){CB.muted=!CB.muted;if(CB.muted){try{speechSynthesis.cancel()}catch(e){}}cbDraw()}
/* switch the bot between English and Urdu without losing the answers given so far */
function cbLang(){cbStopMic();try{speechSynthesis.cancel()}catch(e){}try{localStorage.setItem('ss.lang.bot',cbU()?'en':'ur')}catch(e){}CB.msg='';CB.heard='';CB.sy=null;CB.noVoice=false;
const go=()=>{if(!CB.on)return;if(CB.done||CB.i>=CBSUM)cbDraw();else cbAsk()};cbU()?cbVoicesReady(go):go()}
function cbFinish(){cbClose();render();toast(CT('toastSaved'))}
function cbClose(){cbStopMic();try{speechSynthesis.cancel()}catch(e){}CB.on=false;CBE.classList.remove('on');document.body.style.overflow='';CBE.innerHTML='';window.__cbOpen=0;const b=$('#bot');b&&b.focus&&b.focus()}
function cbOpen(){CB={on:true,i:0,a:{},pend:null,edit:false,muted:CB.muted,heard:'',live:false,msg:'',noMic:!CBSR,hist:[],sy:null,noVoice:false};window.__cbOpen=1;cbFrame();CBE.classList.add('on');document.body.style.overflow='hidden';cbU()?cbVoicesReady(cbAsk):cbAsk()}
$('#bot')&&($('#bot').onclick=cbOpen);
addEventListener('keydown',e=>{if(e.key==='Escape'&&CB.on&&!CB.done)cbClose()});

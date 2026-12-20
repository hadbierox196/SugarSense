/**
 * Care Buddy parser tests (English, Urdu script, Roman Urdu). Run: npm run test:i18n
 * Loads the real parsing block straight out of the engine source, so it always tests what ships.
 */
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dish = JSON.parse(fs.readFileSync(path.join(root, 'src/lib/i18n/dish-ur.json'), 'utf8'));
const src = fs.readFileSync(path.join(root, 'src/lib/engine/parts/97-care-buddy.js'), 'utf8');
const pure=src.slice(src.indexOf('/*CB-PURE-START*/'),src.indexOf('/*CB-PURE-END*/'));
const f=new Function('DISH_UR',pure+';return {cbNums,cbYN,cbCtx,cbSym,cbTime,cbFood,cbPre,cbN}');
const T=f(dish);
let fail=0;const eq=(name,got,exp)=>{const g=JSON.stringify(got),e=JSON.stringify(exp);if(g!==e){fail++;console.log('FAIL',name,'\n  got',g,'\n  exp',e)}else console.log('ok  ',name,g)};
// numbers
eq('en 130 over 80',T.cbNums('130 over 80'),[130,80]);
eq('en words',T.cbNums('one thirty over eighty'),[130,80]);
eq('en a hundred and twenty five',T.cbNums('a hundred and twenty five'),[125]);
eq('en 7 point 5',T.cbNums('seven point five'),[7.5]);
eq('ur ایک سو پچیس',T.cbNums('ایک سو پچیس'),[125]);
eq('ur ایک سو تیس بٹا اسی',T.cbNums('ایک سو تیس بٹا اسی'),[130,80]);
eq('ur digits ۱۳۰ بٹا ۸۰',T.cbNums('۱۳۰ بٹا ۸۰'),[130,80]);
eq('ur arabic-indic ١٢٠',T.cbNums('١٢٠'),[120]);
eq('ur دو سو',T.cbNums('دو سو'),[200]);
eq('ur ڈیڑھ سو',T.cbNums('ڈیڑھ سو'),[150]);
eq('ur ڈھائی سو',T.cbNums('ڈھائی سو'),[250]);
eq('ur ساڑھے تین سو',T.cbNums('ساڑھے تین سو'),[350]);
eq('ur سو',T.cbNums('سو'),[100]);
eq('ur ایک سو تیس اسی (two numbers)',T.cbNums('ایک سو تیس اسی'),[130,80]);
eq('ur ایک سو بیس پر اسی',T.cbNums('ایک سو بیس پر اسی'),[120,80]);
eq('ur سات پوائنٹ پانچ',T.cbNums('سات پوائنٹ پانچ'),[7.5]);
eq('ur سات اعشاریہ پانچ',T.cbNums('سات اعشاریہ پانچ'),[7.5]);
eq('ur ساڑھے سات',T.cbNums('ساڑھے سات'),[7.5]);
eq('ur نوے',T.cbNums('نوے'),[90]);
eq('ur ننانوے',T.cbNums('ننانوے'),[99]);
eq('ur ایک سو اکیاسی',T.cbNums('ایک سو اکیاسی'),[181]);
eq('ur دو سو پچاس',T.cbNums('دو سو پچاس'),[250]);
eq('ur سوا سو',T.cbNums('سوا سو'),[125]);
eq('ur پونے دو سو',T.cbNums('پونے دو سو'),[175]);
// Roman Urdu numbers and times
eq('roman ek sau paintees',T.cbNums('ek sau paintees'),[135]);
eq('roman ek sau pachees',T.cbNums('ek sau pachees'),[125]);
eq('roman ek sau tees bata assi',T.cbNums('ek sau tees over assi'),[130,80]);
eq('roman sawa sau',T.cbNums('sawa sau'),[125]);
eq('roman derh sau',T.cbNums('derh sau'),[150]);
eq('roman do sau',T.cbNums('do sau'),[200]);
eq('roman sade saat (mmol)',T.cbNums('sade saat'),[7.5]);
eq('english untouched: i did not do it',T.cbNums('i did not do it'),[]);
eq('english untouched: one twenty five',T.cbNums('one twenty five'),[125]);
// yes/no
for(const [t,e] of [['جی ہاں','yes'],['ہاں','yes'],['جی','yes'],['نہیں','no'],['جی نہیں','no'],['ٹھیک ہے','yes'],['درست ہے','yes'],['ٹھیک نہیں','no'],['لے لی','yes'],['haan','yes'],['nahi','no'],['yes','yes'],['no','no'],['مجھے پتہ نہیں','no'],['bla bla',null]])eq('yn '+t,T.cbYN(t),e);
// context
for(const [t,e] of [['نہار منہ','Fasting'],['خالی پیٹ','Fasting'],['کھانے کے بعد','After meal'],['کھانا کھانے کے بعد','After meal'],['پتہ نہیں','Random'],['کسی بھی وقت','Random'],['fasting','Fasting'],['after eating','After meal'],['رینڈم','Random']])eq('ctx '+t,T.cbCtx(t),e);
// symptoms
for(const [t,e] of [['چکر آ رہے ہیں','["Dizzy"]'],['بہت پیاس لگ رہی ہے اور سر درد','["Very thirsty","Headache"]'],['میں ٹھیک ہوں','["None"]'],['کوئی مسئلہ نہیں','["None"]'],['طبیعت ٹھیک نہیں','null'],['سینے میں درد اور سانس کی تکلیف','["Trouble breathing","Chest pain"]'],['پاؤں میں سن ہو گیا','["Numb or tingling feet"]'],['بے ہوشی جیسا لگ رہا ہے','["Confused or fainting"]'],['کمزوری اور تھکاوٹ','["Weak or tired"]'],['i feel dizzy','["Dizzy"]'],['fine','["None"]'],['نظر دھندلی ہے','["Blurry vision"]'],['کانپ رہا ہوں اور پسینہ','["Shaky or sweating"]'],['بار بار پیشاب','["Passing urine often"]']]){const g=T.cbSym(t);const gs=g?JSON.stringify(g.slice().sort()):'null';const es=e==='null'?'null':JSON.stringify(JSON.parse(e).sort());if(gs!==es){fail++;console.log('FAIL sym',t,gs,es)}else console.log('ok   sym',t,gs)}
// time
const now=new Date(2026,11,19,20,0,0).getTime();const hm=(r)=>r.t?new Date(r.t).toTimeString().slice(0,5):r.err;
for(const [t,e] of [['صبح 8 بجے','08:00'],['صبح آٹھ بجے','08:00'],['صبح ساڑھے آٹھ بجے','08:30'],['شام پانچ بجے','17:00'],['دوپہر ایک بجے','13:00'],['دوپہر 12 بجے','12:00'],['2 گھنٹے پہلے','18:00'],['دو گھنٹے پہلے','18:00'],['ڈیڑھ گھنٹہ پہلے','18:30'],['آدھا گھنٹہ پہلے','19:30'],['پندرہ منٹ پہلے','19:45'],['ابھی','20:00'],['آج صبح','08:30'],['شام','18:00'],['سوا آٹھ بجے صبح','08:15'],['پونے آٹھ بجے صبح','07:45'],['ڈیڑھ بجے','13:30'],['رات نو بجے','future'],['رات آٹھ بجے','20:00'],['ناشتے سے پہلے','07:00'],['8 in the morning','08:00'],['2 hours ago','18:00'],['10:15','10:15'],['کچھ نہیں','none']])eq('time '+t,hm(T.cbTime(t,now)),e);
// food
const dn=['Roti','Plain rice','Brown rice','Daal','Chai with sugar','Chai without sugar','Boiled eggs','Banana','Milk','Chicken biryani','Seekh kebab','Plain paratha','Aloo paratha','Chana chaat','Soft drink','Mixed vegetable sabzi','Sweet lassi','Naan','Samosa','Plain yogurt (dahi)','Tea biscuits'];
const sh=r=>r.map(x=>`${x.n}x${x.name}/${x.type}`).join(', ');
for(const [t,e] of [['دو روٹیاں اور دال','2xRoti/Lunch, 1xDaal/Lunch'],['دو روٹیاں اور دال دوپہر کے کھانے میں','2xRoti/Lunch, 1xDaal/Lunch'],['ناشتے میں دو انڈے اور چائے','2xBoiled eggs/Breakfast, 1xChai with sugar/Breakfast'],['ایک پلیٹ بریانی','1xChicken biryani/Lunch'],['آدھی روٹی','0.5xRoti/Lunch'],['بغیر چینی کی چائے','1xChai without sugar/Lunch'],['چینی والی چائے اور بسکٹ','1xChai with sugar/Lunch, 1xTea biscuits/Lunch'],['تین سموسے','3xSamosa/Lunch'],['دہی اور روٹی','1xPlain yogurt (dahi)/Lunch, 1xRoti/Lunch'],['two rotis and daal for lunch','2xRoti/Lunch, 1xDaal/Lunch'],['ایک کیلا، ایک گلاس دودھ','1xBanana/Lunch, 1xMilk/Lunch'],['رات کے کھانے میں چاول اور دال','1xPlain rice/Dinner, 1xDaal/Dinner'],['کوفتہ','1xکوفتہ/Lunch'],['براؤن چاول','1xBrown rice/Lunch'],['سافٹ ڈرنک اور سموسہ','1xSoft drink/Lunch, 1xSamosa/Lunch'],['میٹھی لسی','1xSweet lassi/Lunch'],['آلو کا پراٹھا','1xAloo paratha/Lunch'],['پراٹھا','1xPlain paratha/Lunch']])eq('food '+t,sh(T.cbFood(t,dn,13)),e);
console.log(fail?`\n${fail} FAILED`:'\nALL PASSED');
process.exit(fail?1:0);

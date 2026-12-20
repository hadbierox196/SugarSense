import dishUr from './dish-ur.json';

/** Dish names come from the single shared file (dish-ur.json); the bot uses the same names. */
const DISHES: Record<string, string> = Object.fromEntries(Object.entries(dishUr as Record<string, { ur: string }>).map(([k, v]) => [k, v.ur]));

export const FOOD: Record<string, string> = {
  ...DISHES,
  // categories
  All: 'سب', Breakfast: 'ناشتہ', Staples: 'روزمرہ خوراک', Mains: 'سالن اور اصل کھانے', Snacks: 'ہلکا پھلکا', Sweets: 'میٹھا', Drinks: 'مشروبات', Lunch: 'دوپہر کا کھانا', Dinner: 'رات کا کھانا', Snack: 'ہلکا کھانا',
  // swaps that only appear as suggestions
  'Millet (bajra) roti': 'باجرے کی روٹی', 'Brown rice, smaller bowl': 'براؤن چاول، چھوٹی کٹوری', 'Daal with salad, no rice': 'دال اور سلاد، چاول کے بغیر', 'Roti instead of naan': 'نان کی جگہ روٹی', 'Roti instead of paratha': 'پراٹھے کی جگہ روٹی',
  'Omelette with 1 roti': 'آملیٹ کے ساتھ 1 روٹی', 'Chana chaat with 1 roti': 'چنا چاٹ کے ساتھ 1 روٹی', 'Plain roti with omelette': 'سادہ روٹی کے ساتھ آملیٹ', 'Moong daal (lighter)': 'مونگ کی دال (ہلکی)',
  'Chicken yakhni soup': 'چکن یخنی سوپ', 'Chicken karahi with 1 roti': 'چکن کڑاہی کے ساتھ 1 روٹی', 'Chicken pulao, brown rice': 'چکن پلاؤ، براؤن چاول', 'Chana chaat, small bowl': 'چنا چاٹ، چھوٹی کٹوری',
  'Roasted chana, small handful': 'بھنے چنے، چھوٹی مٹھی', 'One small fruit or a few nuts': 'ایک چھوٹا پھل یا چند میوے', 'Chai, no sugar': 'بغیر چینی کی چائے',
  'Plain water with lemon, no sugar': 'سادہ پانی میں لیموں، بغیر چینی', 'Sparkling water with lemon': 'لیموں والا سوڈا واٹر',
  // swap reasons
  'Slower-release carbs': 'آہستہ جذب ہونے والے کاربوہائیڈریٹس', 'More fibre, slower rise': 'زیادہ ریشہ، شوگر آہستہ بڑھتی ہے', 'Fewer carbs': 'کم کاربوہائیڈریٹس', 'Less oil, fewer carbs': 'کم تیل، کم کاربوہائیڈریٹس',
  'Protein-led breakfast': 'پروٹین والا ناشتہ', 'More fibre': 'زیادہ ریشہ', 'Gentler on sugar': 'شوگر پر ہلکا', Lighter: 'ہلکا', 'Protein-rich, fewer carbs': 'پروٹین سے بھرپور، کم کاربوہائیڈریٹس',
  'More fibre, less oil': 'زیادہ ریشہ، کم تیل', 'Less sugar': 'کم چینی', 'No added sugar': 'اوپر سے چینی نہیں', 'Much less sugar': 'بہت کم چینی', 'No sugar': 'چینی نہیں',
  // portions
  '1 roti': '1 روٹی', '1 bowl': '1 کٹوری', '1 naan': '1 نان', '1 paratha': '1 پراٹھا', '1 plate (2 puri, halwa, chana)': '1 پلیٹ (2 پوری، حلوہ، چنے)', '2-egg omelette': '2 انڈوں کا آملیٹ', '2 eggs': '2 انڈے',
  '1 small bowl': '1 چھوٹی کٹوری', '1 bowl, no naan': '1 کٹوری، نان کے بغیر', '1 plate': '1 پلیٹ', '4 pieces': '4 ٹکڑے', '2 kebabs': '2 کباب', '1 piece': '1 عدد', '1 handful (30 g)': '1 مٹھی (30 گرام)',
  '1 handful (28 g)': '1 مٹھی (28 گرام)', '1 medium': '1 درمیانا', '2 biscuits': '2 بسکٹ', '2 pieces': '2 ٹکڑے', '1 cup': '1 کپ', '1 glass': '1 گلاس', '1 can (330 ml)': '1 کین (330 ملی لیٹر)',
  Half: 'آدھا', Normal: 'عام', Large: 'بڑا', Double: 'دوگنا', Medium: 'درمیانہ',
  // log a meal
  'Today’s carbs (estimate)': 'آج کے کاربوہائیڈریٹس (تخمینہ)', 'General guidance: about 180 g a day, or 45–60 g per meal. Use your dietitian’s targets if you have them.': 'عمومی رہنمائی: دن میں تقریباً 180 گرام، یا فی کھانا 45 سے 60 گرام۔ اگر ماہرِ غذائیت نے اہداف دیے ہیں تو وہ استعمال کریں۔',
  'Log a meal': 'کھانا درج کریں', 'Today’s meals': 'آج کے کھانے', 'No meals yet. Log your first one.': 'ابھی کوئی کھانا نہیں۔ پہلا کھانا درج کریں۔', 'What did you eat?': 'آپ نے کیا کھایا؟', Portion: 'مقدار',
  'Special note (optional)': 'خاص نوٹ (اختیاری)', Meal: 'کھانا', 'Meal type': 'کھانے کی قسم', 'See estimate': 'تخمینہ دیکھیں', 'Estimate unavailable for this dish. Enter the carbs yourself.': 'اس کھانے کا تخمینہ دستیاب نہیں۔ کاربوہائیڈریٹس خود درج کریں۔',
  'Carbs (g)': 'کاربوہائیڈریٹس (گرام)', 'Save meal': 'کھانا محفوظ کریں', 'Estimated carbs': 'اندازاً کاربوہائیڈریٹس', 'Dish category': 'کھانے کا زمرہ', Dishes: 'کھانے',
  'Type any food, or pick below': 'کوئی بھی کھانا لکھیں، یا نیچے سے چنیں', 'Type any food or search dishes': 'کوئی بھی کھانا لکھیں یا تلاش کریں', 'Type any food, or pick one from the list.': 'کوئی بھی کھانا لکھیں، یا فہرست میں سے چنیں۔',
  'Not on the list? Tap See estimate and AI will work it out.': 'فہرست میں نہیں ہے؟ "تخمینہ دیکھیں" دبائیں، اے آئی اندازہ لگا دے گا۔', 'Not on the list. Tap See estimate and AI will work it out.': 'فہرست میں نہیں۔ "تخمینہ دیکھیں" دبائیں، اے آئی اندازہ لگا دے گا۔',
  'No dish found. Try another word or category.': 'کوئی کھانا نہیں ملا۔ کوئی اور لفظ یا زمرہ آزمائیں۔', 'Enter carbs between 0 and 300 g.': '0 سے 300 گرام کے درمیان کاربوہائیڈریٹس درج کریں۔', 'Not set': 'مقرر نہیں', 'typed by you': 'آپ نے خود لکھا',
  'Try a smaller portion and add a vegetable or salad side.': 'چھوٹی مقدار آزمائیں اور ساتھ سبزی یا سلاد شامل کریں۔', 'This fits a typical per-meal carb budget of 45–60 g.': 'یہ فی کھانا 45 سے 60 گرام کے عمومی کاربوہائیڈریٹ بجٹ میں آتا ہے۔',
  'Meal saved. Check your glucose in about 2 hours.': 'کھانا محفوظ ہو گیا۔ تقریباً 2 گھنٹے بعد اپنا گلوکوز چیک کریں۔', 'told to Care Buddy': 'کیئر بڈی کو بتایا', 'told to Care Buddy (no estimate)': 'کیئر بڈی کو بتایا (تخمینہ نہیں)',
  'Assumed low-carb flour cuts carbs by about a quarter.': 'فرض کیا گیا ہے کہ کم کاربوہائیڈریٹ آٹا کاربوہائیڈریٹس تقریباً ایک چوتھائی کم کرتا ہے۔', 'Assumed less oil cuts calories by about 12%.': 'فرض کیا گیا ہے کہ کم تیل سے کیلوریز تقریباً 12 فیصد کم ہوتی ہیں۔', 'Assumed no sugar added.': 'فرض کیا گیا ہے کہ چینی شامل نہیں کی گئی۔',
  'glycemic impact': 'گلائسیمک اثر', '· Glycemic impact': '· گلائسیمک اثر', '· Confidence': '· اعتماد', 'Home-cooked portions vary.': 'گھر کے پکے کھانے کی مقدار مختلف ہوتی ہے۔', 'Estimate only. Portions vary.': 'صرف اندازہ ہے۔ مقدار مختلف ہو سکتی ہے۔',
  'Lighter swaps': 'ہلکے متبادل', Nutrients: 'غذائی اجزا', '✦ AI notes': '✦ اے آئی کے نوٹ', Tips: 'مشورے', '✦ Tips': '✦ مشورے', Assumptions: 'مفروضے', 'AI estimated': 'اے آئی کا تخمینہ',
  Carbs: 'کاربوہائیڈریٹس', 'Carbs g': 'کاربوہائیڈریٹس (گرام)', 'Fat g': 'چکنائی (گرام)', 'Sugar g': 'چینی (گرام)', 'Sodium mg': 'سوڈیم (ملی گرام)', 'Protein g': 'پروٹین (گرام)', 'Fibre g': 'ریشہ (گرام)', Calories: 'کیلوریز', Protein: 'پروٹین', Fat: 'چکنائی', Fibre: 'ریشہ', Sugar: 'چینی', Sodium: 'سوڈیم',
  'No reading today': 'آج کوئی ریڈنگ نہیں', 'No glucose reading today': 'آج گلوکوز کی کوئی ریڈنگ نہیں', 'Glucose control': 'گلوکوز کنٹرول', 'Low carb': 'کم کاربوہائیڈریٹ',
  // AI meal loading
  'AI is checking this meal. This can take a few seconds.': 'اے آئی اس کھانے کو دیکھ رہا ہے۔ اس میں چند سیکنڈ لگ سکتے ہیں۔', 'Reading what you ate…': 'آپ نے جو کھایا اسے پڑھا جا رہا ہے…', 'Working out the portion…': 'مقدار کا اندازہ لگایا جا رہا ہے…',
  'Estimating carbs and calories…': 'کاربوہائیڈریٹس اور کیلوریز کا اندازہ لگایا جا رہا ہے…', 'Checking protein, fat and fibre…': 'پروٹین، چکنائی اور ریشے کی جانچ…', 'Looking for lighter swaps…': 'ہلکے متبادل تلاش کیے جا رہے ہیں…', 'Almost there…': 'بس ہونے ہی والا ہے…',
  'Still working. The AI is busy, thanks for waiting.': 'کام جاری ہے۔ اے آئی مصروف ہے، انتظار کا شکریہ۔', 'Taking a little longer than usual…': 'معمول سے کچھ زیادہ وقت لگ رہا ہے…', 'Enter carbs myself': 'کاربوہائیڈریٹس خود درج کروں گا/گی', '✦ Swaps': '✦ متبادل', Unavailable: 'دستیاب نہیں',
  'AI is not set up yet. Enter the carbs yourself.': 'اے آئی ابھی سیٹ اپ نہیں ہوا۔ کاربوہائیڈریٹس خود درج کریں۔', 'OpenRouter refused the request. Enter the carbs yourself.': 'اے آئی سروس نے درخواست قبول نہیں کی۔ کاربوہائیڈریٹس خود درج کریں۔',
  'Too many requests. Wait a minute or enter the carbs yourself.': 'بہت زیادہ درخواستیں۔ ایک منٹ انتظار کریں یا کاربوہائیڈریٹس خود درج کریں۔', 'AI was not allowed. Enter the carbs yourself.': 'اے آئی کی اجازت نہیں دی گئی۔ کاربوہائیڈریٹس خود درج کریں۔', 'AI could not answer. Enter the carbs yourself.': 'اے آئی جواب نہیں دے سکا۔ کاربوہائیڈریٹس خود درج کریں۔',
  'I could not tell what this is. Try describing it a little more.': 'میں سمجھ نہیں سکا کہ یہ کیا ہے۔ ذرا مزید تفصیل سے بتائیں۔',
};

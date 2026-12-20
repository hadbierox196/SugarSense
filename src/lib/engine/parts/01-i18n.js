/* ===== Language helpers shared by every part =====
   The app language is saved by src/lib/i18n/lang.ts (key ss.lang) and applied at page load.
   The Care Buddy can override it for itself (ss.lang.bot) so the bot can speak Urdu while the app stays English, or the reverse.
   Text on the other screens is translated by src/lib/i18n/translator.ts; the bot below does not use it (it needs the language for speech and parsing). */
const LANG=()=>{try{return localStorage.getItem('ss.lang')==='ur'?'ur':'en'}catch(e){return'en'}};
const LOC=()=>LANG()==='ur'?'ur-PK-u-nu-latn':'en';
const CBL=()=>{try{const v=localStorage.getItem('ss.lang.bot');if(v==='ur'||v==='en')return v}catch(e){}return LANG()};

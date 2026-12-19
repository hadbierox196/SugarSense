/* Tests: shared risk labels. The questionnaires live in 66-questionnaires.js */
const RL=n=>n===0?['Low','ok','●']:n===1?['Moderate','hi','▲']:['High','bad','▲▲'];
function bind2(){bind3();$('#lm')&&($('#lm').onclick=mealSheet);document.querySelectorAll('[data-qz]').forEach(b=>b.onclick=()=>qzOpen(b.dataset.qz));$('#qzall')&&($('#qzall').onclick=qzFinal)}

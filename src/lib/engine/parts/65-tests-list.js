/* Tests list: rendering moved to 66-questionnaires.js */
function bind4(){bind5();document.querySelectorAll('[data-due]').forEach(b=>b.onclick=()=>dueSheet(+b.dataset.due));$('#rmb')&&($('#rmb').onclick=remindSheet);$('#slb')&&($('#slb').onclick=()=>slipSheet('Manual'));$('#slb2')&&($('#slb2').onclick=()=>slipSheet('Manual'));
document.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{LAB()[b.dataset.lab]=dk(Date.now());save();render()})}

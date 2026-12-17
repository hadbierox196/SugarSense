/* Dispatch and glue */
function bind5(){bind6();bind7();document.querySelectorAll('[data-adj]').forEach(b=>b.onclick=remindSheet);$('#rkb')&&($('#rkb').onclick=riskSheet);$('#ctb')&&($('#ctb').onclick=careSheet);if(view==='stats'&&!$('#ins')){const c=document.createElement('div');c.className='card';c.id='ins';$('#app').appendChild(c);loadIns(c)}}

/* sheet */
let lastFocus;
function open(html){lastFocus=document.activeElement;$('#sheet').innerHTML=html;$('#sheet').classList.add('on');$('#bk').classList.add('on');const f=$('#sheet').querySelector('input,button,select');f&&setTimeout(()=>f.focus(),50)}
function close(){$('#sheet').classList.remove('on');$('#bk').classList.remove('on');lastFocus&&lastFocus.focus&&lastFocus.focus()}
$('#bk').onclick=close;addEventListener('keydown',e=>{if(e.key==='Escape')close()});
let tt;function toast(msg,undo){clearTimeout(tt);$('#tw').innerHTML=`<div class="toast" role="status"><span>${esc(msg)}</span>${undo?'<button id="un">Undo</button>':''}</div>`;if(undo)$('#un').onclick=()=>{undo();$('#tw').innerHTML=''};tt=setTimeout(()=>$('#tw').innerHTML='',5000)}

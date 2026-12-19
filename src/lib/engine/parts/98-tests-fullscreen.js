/* Full-screen shell used by the questionnaires */
let FSon=false,FSback=null;const FSE=document.createElement('div');FSE.id='tfs';FSE.setAttribute('role','dialog');FSE.setAttribute('aria-modal','true');FSE.setAttribute('aria-label','Questionnaire');FSE.innerHTML='<header class="tfh"><button class="tfx" id="tfx" aria-label="Back"></button><b id="tft"></b></header><div id="tfb"></div>';document.body.appendChild(FSE);
$('#tfx').innerHTML=lu('<path d="m15 18-6-6 6-6"/>',22);$('#tfx').onclick=()=>FSback?FSback():close();
function open(html){if(FSon){const b=$('#tfb');b.innerHTML=html;FSE.scrollTop=0;const f=b.querySelector('button:not([disabled]),input,select');f&&setTimeout(()=>f.focus({preventScroll:true}),50);return}
lastFocus=document.activeElement;$('#sheet').innerHTML=html;$('#sheet').classList.add('on');$('#bk').classList.add('on');const f=$('#sheet').querySelector('input,button,select');f&&setTimeout(()=>f.focus(),50)}
function close(){if(FSon){FSon=false;FSback=null;FSE.classList.remove('on');document.body.style.overflow='';render();return}
$('#sheet').classList.remove('on');$('#bk').classList.remove('on');lastFocus&&lastFocus.focus&&lastFocus.focus()}

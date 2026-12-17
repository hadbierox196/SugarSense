/* Next.js glue: navigation is handled by the Next router (BottomNav), not the engine */
function nav(){}
window.__ss={setView(v){view=v;render();window.scrollTo(0,0)}};
render();illSheet();

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-care]');if(b&&window.__ssNav){e.preventDefault();window.__ssNav(b.dataset.care)}});

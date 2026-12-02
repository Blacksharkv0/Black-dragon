'use strict';
/* Tab switches retain forms and the authenticated session. No credentials are sent. */
(()=>{
 const root=document.querySelector('[data-aw-tabs]');if(!root)return;
 const buttons=[...root.querySelectorAll('button[data-aw-tab]')],panes=[...document.querySelectorAll('[data-aw-pane]')];
 const valid=new Set(buttons.map(b=>b.dataset.awTab));
 function choose(name){if(!valid.has(name))return;for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.awTab===name));for(const p of panes)p.hidden=p.dataset.awPane!==name;}
 root.addEventListener('click',e=>{const b=e.target.closest('button[data-aw-tab]');if(b)choose(b.dataset.awTab)});
 window.BDAwakening={choose};choose(buttons[0]?.dataset.awTab);
 if(window.parent!==window){window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==window.parent||e.data?.source!=='bd-world-shell'||e.data.type!=='tab')return;choose(e.data.tab)});window.parent.postMessage({source:'bd-connection',type:'ready'},location.origin)}
})();

'use strict';
/* The official module owns authentication and server writes. No tokens or player
   records are copied into the original local RPG's storage. */
window.BDOnline=(()=>{
 const content=document.getElementById('content'),label=document.getElementById('gate-session'),bell=document.getElementById('bd-reward-bell');
 let frame=null,section=null,enabled=false,connected=false,unread=0;
 const routes={character:'sheet',matrix:'matrix',inventory:'treasury',market:'treasury',quests:'codex',secret:'codex',rewards:'rewards',library:'library',index:'index',bestiary:'index',combat:'combat'};let tab='sheet';
 function sendTab(){frame?.contentWindow?.postMessage({source:'bd-world-shell',type:'tab',tab},ownOrigin)}
 const ownOrigin=location.origin;
 function open(){
  if(enabled)return;enabled=true;connected=false;unread=0;
  section=document.createElement('section');section.id='bd-online-module';section.hidden=true;
  section.style.cssText='max-width:1450px;margin:auto;padding:16px;min-width:0';
  const note=document.createElement('p');note.textContent='Registros oficiais · A ficha, recompensas e Matriz abaixo são sincronizadas com o servidor. O Atlas e os catálogos continuam disponíveis na navegação.';
  frame=document.createElement('iframe');frame.title='Divine Connection — registros oficiais';frame.src='connection.html?embedded=1&v=122';frame.style.cssText='display:block;width:100%;height:850px;border:1px solid #846342;border-radius:12px;background:#171017';frame.referrerPolicy='no-referrer';frame.setAttribute('allow','clipboard-write');
  section.append(note,frame);content.after(section);label.textContent='Divine Connection · aguardando login';
 }
 function render(page){if(!enabled)return;const official=Object.hasOwn(routes,page);content.hidden=official;section.hidden=!official;if(official){tab=routes[page];sendTab()}if(bell){bell.hidden=false;bell.textContent='Registros oficiais'+(unread?' · '+unread:'')} }
 function close(){if(!enabled)return;window.BDPatchUI?.clear();enabled=false;connected=false;tab='sheet';section?.remove();frame=null;section=null;content.hidden=false;if(bell)bell.hidden=true;}
 window.addEventListener('message',e=>{
  if(!enabled||e.origin!==ownOrigin||e.source!==frame?.contentWindow||e.data?.source!=='bd-connection')return;
  if(e.data.type==='roll'){if(connected)window.BDPatchUI?.roll(e.data.payload);return}if(e.data.type==='gifts'){if(connected)window.BDPatchUI?.gifts(e.data.items,e.data.scope,()=>{location.hash='rewards';go('rewards')});return}if(e.data.type==='ready'){sendTab();return}
  if(e.data.type==='height'){const n=Number(e.data.height);if(Number.isFinite(n))frame.style.height=Math.max(560,Math.min(10000,Math.ceil(n)+16))+'px';}
  if(e.data.type==='unread'){const n=Number(e.data.count);if(connected&&Number.isSafeInteger(n)&&n>=0){unread=n;if(bell)bell.textContent='Registros oficiais'+(unread?' · '+unread:'')}}
  if(e.data.type==='state'){connected=e.data.connected===true;if(!connected){unread=0;window.BDPatchUI?.clear();}if(bell)bell.textContent='Registros oficiais'+(unread?' · '+unread:'');label.textContent=connected?'Divine Connection · '+(e.data.master===true?'FallenGod':'conta online'):'Divine Connection · aguardando login';}
 });
 // Capture the existing notification control before local-only handlers.
 document.addEventListener('click',e=>{if(enabled&&e.target.closest('#bd-reward-bell')){e.preventDefault();e.stopImmediatePropagation();location.hash='rewards';go('rewards')}},true);
 return {open,render,close,isOpen:()=>enabled};
})();

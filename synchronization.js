'use strict';
/* The official module owns authentication and server writes. No tokens or player
   records are copied into the original local RPG's storage. */
window.BDOnline=(()=>{
 const content=document.getElementById('content'),label=document.getElementById('gate-session'),bell=document.getElementById('bd-reward-bell');
 let frame=null,section=null,enabled=false,connected=false,unread=0;
 const routes={sessions:'dice',character:'sheet',matrix:'matrix',inventory:'treasury',market:'treasury',quests:'codex',secret:'codex',rewards:'rewards',library:'library',index:'index',bestiary:'index',combat:'combat'};let tab='sheet',encounterNotice=null,encounterKey='',arena=false,normalHeight='850px';
 function sendTab(){frame?.contentWindow?.postMessage({source:'bd-world-shell',type:'tab',tab},ownOrigin)}
 const ownOrigin=location.origin;
 function clearEncounter(){encounterNotice?.remove();encounterNotice=null;encounterKey=''}
 function setArena(value){if(!section||!frame)return;arena=value;if(value){section.style.cssText='position:fixed;inset:0;z-index:2147483000;margin:0;padding:0;width:100%;max-width:none;height:100dvh;background:#0d101b';section.firstChild.hidden=true;frame.style.cssText='display:block;width:100%;height:100%;border:0;background:#0d101b';}else{section.style.cssText='max-width:1450px;margin:auto;padding:16px;min-width:0';section.firstChild.hidden=false;frame.style.cssText='display:block;width:100%;height:'+normalHeight+';border:1px solid #846342;border-radius:12px;background:#171017';}}
 function showEncounter(data){if(!data.active){clearEncounter();return}if(encounterKey===data.key)return;clearEncounter();encounterKey=data.key;if(arena)return;const wrap=document.createElement('div'),label=document.createElement('strong'),open=document.createElement('button'),dismiss=document.createElement('button');wrap.setAttribute('role','status');wrap.style.cssText='position:fixed;inset:auto 14px 16px auto;z-index:2147482999;max-width:min(420px,calc(100vw - 28px));box-sizing:border-box;padding:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;background:#21182e;color:#f5e7d3;border:1px solid #a189c9;border-radius:12px;box-shadow:0 8px 30px #0009';label.textContent=String(data.label||'Novo encontro');label.style.flex='1 0 100%';open.textContent='Entrar na batalha';dismiss.textContent='Agora não';for(const b of [open,dismiss]){b.type='button';b.style.cssText='padding:10px;border:1px solid #967faf;border-radius:7px;background:#30243e;color:#f5e7d3;cursor:pointer;min-height:42px'}open.addEventListener('click',()=>{wrap.remove();location.hash='combat';go('combat')});dismiss.addEventListener('click',()=>wrap.remove());wrap.append(label,open,dismiss);document.body.append(wrap);encounterNotice=wrap;}
 function open(){
  if(enabled)return;enabled=true;connected=false;unread=0;
  section=document.createElement('section');section.id='bd-online-module';section.hidden=true;
  section.style.cssText='max-width:1450px;margin:auto;padding:16px;min-width:0';
  const note=document.createElement('p');note.textContent='Registros oficiais · A ficha, recompensas e Matriz abaixo são sincronizadas com o servidor. O Atlas e os catálogos continuam disponíveis na navegação.';
  frame=document.createElement('iframe');frame.title='Divine Connection — registros oficiais';frame.src='connection.html?embedded=1&v=131';frame.style.cssText='display:block;width:100%;height:850px;border:1px solid #846342;border-radius:12px;background:#171017';frame.referrerPolicy='no-referrer';frame.setAttribute('allow','clipboard-write');
  section.append(note,frame);content.after(section);label.textContent='Divine Connection · aguardando login';
 }
 function render(page){if(!enabled)return;const official=Object.hasOwn(routes,page);content.hidden=official;section.hidden=!official;setArena(official&&routes[page]==='combat');if(official){tab=routes[page];if(arena)encounterNotice?.remove();sendTab()}if(bell){bell.hidden=false;bell.textContent='Registros oficiais'+(unread?' · '+unread:'')} }
 function close(){if(!enabled)return;window.BDPatchUI?.clear();enabled=false;connected=false;tab='sheet';clearEncounter();arena=false;section?.remove();frame=null;section=null;content.hidden=false;if(bell)bell.hidden=true;}
 window.addEventListener('message',e=>{
  if(!enabled||e.origin!==ownOrigin||e.source!==frame?.contentWindow||e.data?.source!=='bd-connection')return;
  if(e.data.type==='combat-encounter'){if(connected)showEncounter(e.data);return}if(e.data.type==='combat-exit'){if(connected&&arena){location.hash='character';go('character')}return}
  if(e.data.type==='roll'){if(connected)window.BDPatchUI?.roll(e.data.payload);return}if(e.data.type==='gifts'){if(connected)window.BDPatchUI?.gifts(e.data.items,e.data.scope,()=>{location.hash='rewards';go('rewards')});return}if(e.data.type==='ready'){sendTab();return}
  if(e.data.type==='height'){const n=Number(e.data.height);if(Number.isFinite(n)&&!arena){normalHeight=Math.max(560,Math.min(10000,Math.ceil(n)+16))+'px';frame.style.height=normalHeight;}}
  if(e.data.type==='unread'){const n=Number(e.data.count);if(connected&&Number.isSafeInteger(n)&&n>=0){unread=n;if(bell)bell.textContent='Registros oficiais'+(unread?' · '+unread:'')}}
  if(e.data.type==='state'){connected=e.data.connected===true;if(!connected){unread=0;clearEncounter();setArena(false);window.BDPatchUI?.clear();}if(bell)bell.textContent='Registros oficiais'+(unread?' · '+unread:'');label.textContent=connected?'Divine Connection · '+(e.data.master===true?'FallenGod':'conta online'):'Divine Connection · aguardando login';}
 });
 // Capture the existing notification control before local-only handlers.
 document.addEventListener('click',e=>{if(enabled&&e.target.closest('#bd-reward-bell')){e.preventDefault();e.stopImmediatePropagation();location.hash='rewards';go('rewards')}},true);
 return {open,render,close,isOpen:()=>enabled};
})();

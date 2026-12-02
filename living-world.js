'use strict';
window.BDLivingWorld=(()=>{
 const API='https://lrrkfhrvfcnsbenmzehm.supabase.co',KEY='sb_publishable_SeZZtafzL28pORPb-DqrzA_wDemhIDi';
 let clock=null,realms=[],error=false,loading=false,last=0,page='',region=null;
 async function get(t){const res=await fetch(API+'/rest/v1/'+t,{headers:{apikey:KEY,Accept:'application/json'},cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error('HTTP '+res.status);return res.json()}
 function add(parent,tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e}
 function card(parent,title,lines){const e=document.createElement('article');e.className='panel';add(e,'h3',title);for(const line of lines)if(line)add(e,'p',line);parent.append(e);return e}
 function paint(){const root=document.getElementById('bd-living-world');if(!root)return;root.replaceChildren();add(root,'small','LIVING WORLD / H2V6G8','eyebrow');add(root,'h2',page==='market'?'Economia regional':page==='atlas'?'Condições atuais do mundo':'Calendário vivo');
 const b=add(root,'button','Atualizar mundo');b.type='button';b.disabled=loading;b.addEventListener('click',refresh);
 add(root,'p',error?(clock?'Conexão indisponível. Exibindo a última leitura desta sessão.':'Não foi possível consultar o mundo. Tente atualizar.'):clock?'Última consulta: '+new Date(last).toLocaleTimeString('pt-BR'):'Consultando registros oficiais…','atlas-caption');
 if(!clock)return;
 if(page!=='market'){card(root,clock.weekday+(clock.weekday?', ':'')+clock.day+' de '+clock.month+', Ano '+clock.year,[clock.era,'Fase lunar: '+(clock.lunar_phase||'Não registrada'),clock.lunar_event?'Evento lunar: '+clock.lunar_event:'',clock.world_notice]);}
 if(page==='atlas'||page==='market'){const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:12px';for(const r of realms.filter(x=>!region||page!=='atlas'||x.id===region)){const lines=page==='market'?['Economia: '+(r.economy||'Não registrada'),'Índice de preços: '+(r.price_index===null?'Não definido':r.price_index+'% da referência'),r.notice]:['Condição: '+(r.condition||'Não registrada'),'Economia: '+(r.economy||'Não registrada'),'Índice de preços: '+(r.price_index===null?'Não definido':r.price_index+'% da referência'),r.notice];card(grid,r.name,lines)}root.append(grid)}
 if(page==='market'){const p=add(root,'p','Compras e vendas são realizadas com a conta oficial.');const a=add(p,'a',' Abrir Divine Treasury');a.href='connection.html';}
 if(page==='calendar'||page==='quests'){const p=add(root,'p','Missões e eventos exclusivos de mesa estão disponíveis nos registros oficiais da Divine Connection.');const a=add(p,'a',' Abrir registros');a.href='connection.html';}
 }
 async function refresh(){if(loading)return;loading=true;paint();try{const [c,r]=await Promise.all([get('bd_world_clock?id=eq.h2v6g8&select=*'),get('bd_realm_state?select=*&order=name.asc')]);if(c.length!==1||!Array.isArray(r))throw Error('Dados inválidos');clock=c[0];realms=r;error=false;last=Date.now()}catch{error=true}finally{loading=false;paint()}}
 function render(p,r){page=p;region=r;const content=document.getElementById('content');if(!content||!['home','atlas','calendar','market','quests'].includes(p))return;const root=document.createElement('section');root.id='bd-living-world';root.className='panel';root.style.marginTop='16px';if(p==='calendar')content.replaceChildren(root);else content.append(root);paint();if(!last||Date.now()-last>30000)refresh()}
 setInterval(()=>{if(!document.hidden&&document.getElementById('bd-living-world'))refresh()},30000);
 return {render};
})();

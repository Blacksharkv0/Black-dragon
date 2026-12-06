
'use strict';
const API="https://lrrkfhrvfcnsbenmzehm.supabase.co", KEY="sb_publishable_SeZZtafzL28pORPb-DqrzA_wDemhIDi";
const $=id=>document.getElementById(id);
let token=null,expires=0,user=null,members=[],directory=[],pending=false,pendingReward=null;
const kinds={key:'Chave Matriz',points:'Pontos arbóreos',item:'Item',title:'Título',skill:'Habilidade',message:'Mensagem'};
function authorized(rows,id){return Array.isArray(rows)&&rows.length===1&&rows[0].user_id===id}
function rewardBody(member,kind,name,note,qty,requestId){
 const reserved=member.startsWith('id:')&&directory.some(p=>'id:'+p.player_id===member);if((!reserved&&!members.some(m=>m.id===member))||!Object.hasOwn(kinds,kind))throw Error('Destinatário ou tipo inválido.');
 name=['key','points'].includes(kind)?kinds[kind]:String(name).trim();
 qty=['points','item'].includes(kind)?Number(qty):1;
 if(!name||name.length>100||String(note).length>1000||!Number.isInteger(qty)||qty<1||qty>1000)throw Error('Confira nome e quantidade (1 a 1000).');
 return {...(reserved?{player_id:member.slice(3)}:{member_id:member}),request_id:requestId,kind,name,note:String(note),qty};
}
async function call(path,{method='GET',body,auth=true,prefer}={}){
 if(auth&&(!token||Date.now()>=expires))throw Error('Sessão expirada. Entre novamente.');
 const headers={apikey:KEY,Accept:'application/json'};
 if(auth)headers.Authorization='Bearer '+token;
 if(body!==undefined)headers['Content-Type']='application/json';
 if(prefer)headers.Prefer=prefer;
 const res=await fetch(API+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
 const raw=await res.text();let data=null;try{data=raw?JSON.parse(raw):null}catch{}
 if(!res.ok){const err=new Error(res.status===401?'Credenciais inválidas ou sessão expirada.':res.status===403?'Operação não autorizada.':res.status===409?'Registro já existente.':res.status===429?'Muitas tentativas. Tente novamente mais tarde.':'Não foi possível concluir a solicitação. ('+res.status+')');err.status=res.status;throw err}
 return data;
}
function say(id,t){$(id).textContent=t}
function busy(v){pending=v;for(const id of ['login-submit','send','reload','logout'])$(id).disabled=v}
function clear(){token=null;expires=0;user=null;members=[];directory=[];pendingReward=null;$('panel').hidden=true;$('login').hidden=false;$('password').value='';$('recipient').replaceChildren();$('history').replaceChildren();$('reward').reset();say('reward-status','');say('login-status','');say('member-count','0 aventureiros');fields()}
async function checkRole(){const me=await call('/auth/v1/user');if(!me?.id)throw Error('Identidade não confirmada.');const rows=await call('/rest/v1/bd_master?select=user_id&user_id=eq.'+encodeURIComponent(me.id));if(!authorized(rows,me.id))throw Error('Conta autenticada, mas sem autoridade de mestre.');user=me;return me}
async function loadAccessRequests(){
 const list=$('bd-access-requests');if(!list)return;const rows=await call('/rest/v1/bd_access_requests?select=id,player_id,created_at&status=eq.pending&order=created_at.desc');list.replaceChildren();
 for(const r of rows){const li=document.createElement('li'),p=document.createElement('p'),title=document.createElement('strong');title.textContent=(directory.find(d=>d.player_id===r.player_id)?.alias||'Aventureiro')+' · '+r.player_id;p.textContent='Protocolo: '+r.id+' · '+new Date(r.created_at).toLocaleString('pt-BR');li.append(title,p);
 for(const status of ['approved','rejected']){const b=document.createElement('button');b.type='button';b.className=status==='rejected'?'secondary':'';b.textContent=status==='approved'?'Aprovar acesso':'Recusar';b.addEventListener('click',async()=>{if(pending)return;if(!confirm(status==='approved'?'Confirme com o jogador o protocolo '+r.id+' antes de aprovar. Vincular esta conta ao ID '+r.player_id+'?':'Recusar esta solicitação?'))return;busy(true);try{const result=await call('/rest/v1/bd_access_requests?id=eq.'+encodeURIComponent(r.id)+'&status=eq.pending',{method:'PATCH',body:{status},prefer:'return=representation'});if(result?.length!==1)throw Error('Solicitação não atualizada.');await loadMembers();say('bd-access-status',status==='approved'?'Acesso aprovado. O jogador já pode fazer login.':'Solicitação recusada.')}catch(e){say('bd-access-status',e.message)}finally{busy(false)}});li.append(b)}list.append(li)}
 if(!rows.length){const li=document.createElement('li');li.textContent='Nenhuma solicitação pendente.';list.append(li)}
}
async function loadMembers(){
 await checkRole();const [rows,ids,mapping]=await Promise.all([call('/rest/v1/bd_members?select=id,table_id,alias,user_id&order=table_id.asc,alias.asc'),call('/rest/v1/bd_player_invites?select=player_id,alias,waiting,redeemed_at&order=waiting.asc,alias.asc'),call('/rest/v1/bd_player_ids?select=player_id,user_id')]);
 members=rows;directory=ids;const sel=$('recipient'),previous=sel.value;sel.replaceChildren();
 for(const p of directory){const uid=mapping.find(x=>x.player_id===p.player_id)?.user_id;const linked=members.filter(m=>m.user_id===uid);if(linked.length){for(const m of linked){const o=document.createElement('option');o.value=m.id;o.textContent=p.alias+' · '+p.player_id+' · '+m.table_id;sel.append(o)}}else{const o=document.createElement('option');o.value='id:'+p.player_id;o.textContent=p.alias+' · '+p.player_id+' · '+(p.waiting?'Reservado':p.redeemed_at?'Sem mesa':'Aguardando ativação');sel.append(o)}}
 for(const m of members.filter(m=>!directory.some(p=>mapping.some(x=>x.player_id===p.player_id&&x.user_id===m.user_id)))){const o=document.createElement('option');o.value=m.id;o.textContent=m.alias+' · '+m.table_id;sel.append(o)}
 if([...sel.options].some(o=>o.value===previous))sel.value=previous;
 say('member-count',directory.length+' IDs cadastrados · '+members.length+' vínculos com mesas');$('reward').hidden=!sel.options.length;$('empty').hidden=!!sel.options.length;await history();await loadAccessRequests();
}
async function history(){const id=$('recipient').value;$('history').replaceChildren();if(!id)return;const queued=id.startsWith('id:');const rows=await call(queued?'/rest/v1/bd_reward_queue?select=kind,name,qty,note,created_at,delivered_at&player_id=eq.'+encodeURIComponent(id.slice(3))+'&order=created_at.desc&limit=50':'/rest/v1/bd_rewards?select=kind,name,qty,note,created_at&member_id=eq.'+encodeURIComponent(id)+'&order=created_at.desc&limit=50');if(!Array.isArray(rows))return;for(const r of rows){const li=document.createElement('li'),b=document.createElement('strong'),p=document.createElement('p');b.textContent=(kinds[r.kind]||r.kind)+' · '+r.name+' ×'+r.qty+(queued?(r.delivered_at?' · Entregue':' · Aguardando mesa'):'');p.textContent=r.note||'Sem mensagem adicional.';li.append(b,p);$('history').append(li)}if(!rows.length){const li=document.createElement('li');li.textContent='Nenhuma recompensa oficial registrada.';$('history').append(li)}}
function fields(){const v=$('kind').value;$('name-row').hidden=['key','points'].includes(v);$('qty-row').hidden=!['points','item'].includes(v);$('reward-name').required=!$('name-row').hidden}
$('login').addEventListener('submit',async e=>{e.preventDefault();if(pending)return;busy(true);say('login-status','Verificando sua identidade…');try{const identity=$('email').value.trim(),password=$('password').value;const numeric=/^\d{7}$/.test(identity);const s=await call(numeric?'/functions/v1/bd-player-login':'/auth/v1/token?grant_type=password',{method:'POST',auth:false,body:numeric?{player_id:identity,password}:{email:identity,password}});$('password').value='';if(!s?.access_token||!Number.isFinite(s.expires_in))throw Error('Sessão inválida.');token=s.access_token;expires=Date.now()+s.expires_in*1000;await loadMembers();$('login').hidden=true;$('panel').hidden=false;say('login-status','');say('reward-status','Autoridade confirmada pelo servidor.')}catch(err){const msg=err.message;clear();say('login-status',msg)}finally{busy(false)}});
$('reward').addEventListener('submit',async e=>{e.preventDefault();if(pending)return;busy(true);try{await checkRole();const b=rewardBody($('recipient').value,$('kind').value,$('reward-name').value,$('note').value,$('qty').value,crypto.randomUUID());const signature=JSON.stringify({...b,request_id:null});if(pendingReward?.signature===signature)b.request_id=pendingReward.id;else pendingReward={signature,id:b.request_id};if(!confirm('Confirmar envio oficial de '+b.name+'?'))return;const table=b.player_id?'bd_reward_queue':'bd_rewards';try{await call('/rest/v1/'+table,{method:'POST',body:b,prefer:'return=minimal'})}catch(err){if(err.status!==409)throw err;const rows=await call('/rest/v1/'+table+'?select=id&request_id=eq.'+encodeURIComponent(b.request_id)+'&issued_by=eq.'+encodeURIComponent(user.id));if(!rows?.length)throw err}pendingReward=null;say('reward-status',b.player_id?'Recompensa reservada. Entrega automática após vinculação à mesa.':'Recompensa registrada no servidor.');await history()}catch(err){say('reward-status',err.message)}finally{busy(false)}});
$('recipient').addEventListener('change',async()=>{if(pending)return;busy(true);try{await history()}catch(err){say('reward-status',err.message)}finally{busy(false)}});
$('kind').addEventListener('change',fields);
$('reload').addEventListener('click',async()=>{if(pending)return;busy(true);try{await loadMembers();say('reward-status','Registros atualizados.')}catch(err){const msg=err.message;clear();say('login-status',msg)}finally{busy(false)}});
$('logout').addEventListener('click',async()=>{if(pending)return;busy(true);try{if(token&&Date.now()<expires)await call('/auth/v1/logout?scope=local',{method:'POST'})}catch{}finally{clear();busy(false)}});
fields();
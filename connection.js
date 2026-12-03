'use strict';
const API='https://lrrkfhrvfcnsbenmzehm.supabase.co',KEY='sb_publishable_SeZZtafzL28pORPb-DqrzA_wDemhIDi';
const $=id=>document.getElementById(id),say=s=>$('status').textContent=s;
const fields=['name','race','origin','role','appearance','story'];
const extraFields=()=>[...$('sheet').querySelectorAll('[data-sheet-field]')];
let sheetDirty=false,sheetOwner=null;
function sheetStatus(text){$('sheet-feedback').textContent=text;}
function sheetPreview(){const name=$('name').value.trim(),level=$('sheet-level').value.trim(),rank=$('sheet-rank').value.trim(),title=$('sheet-title').value.trim();$('sheet-character-name').textContent=name||'Personagem sem nome';$('sheet-character-meta').textContent=[level&&'Nível '+level,rank&&'Rank '+rank,title].filter(Boolean).join(' · ')||'Identidade ainda não preenchida';}
function setSheet(row){for(const f of fields)$(f).value=row?.[f]||'';for(const el of extraFields())el.value=typeof row?.sheet_data?.[el.dataset.sheetField]==='string'?row.sheet_data[el.dataset.sheetField]:'';sheetDirty=false;if(vitality){vitality.status.textContent='';vitality.amount.value='';}sheetPreview();updateAttributes(true);sheetStatus(row?'Ficha sincronizada.':'Ficha em branco — personalize quando quiser.');}
function confirmDiscard(){return !sheetDirty||confirm('Existem mudanças não salvas na ficha. Deseja descartá-las?');}

const attributeNames={strength:'Força',agility:'Agilidade',luck:'Sorte',slash:'Corte',resistance:'Resistência',intellect:'Intelecto',senses:'Sentidos',aim:'Mira',intimidation:'Intimidação',charisma:'Carisma'};
const integerText=v=>/^[0-9]{1,3}$/.test(v);
function attributeCap(v){if(!integerText(v)||Number(v)>100)return null;const n=Number(v);return n===0?0:n<5?70:n<10?150:150+Math.floor(n/10)*50;}
const attributeUI=[];
let engineNote,engineResult,rollKind,transformList,hpEffect;let vitality=null,vitalityPending=null;let transformations=[];let actionPending=null;
const activeTransform=()=>transformations.find(t=>t.active);
const attrEffective=n=>Math.floor(n*(10000+Math.round(Number(activeTransform()?.attribute_percent||0)*100))/10000);
let equipmentRows=[],equipmentPanel=null;
const equipmentPhysical=()=>equipmentRows.reduce((n,e)=>n+(e.equipped?BigInt(e.physical_bonus):0n),0n);
function renderEquipment(){if(!equipmentPanel)return;equipmentPanel.replaceChildren();equipmentPanel.hidden=!equipmentRows.length;for(const item of equipmentRows){const label=document.createElement('label'),box=document.createElement('input'),name=document.createElement('span');box.type='checkbox';box.checked=item.equipped;box.disabled=pending;name.textContent=item.name+' · +'+item.physical_bonus+' defesa física';label.append(box,name);equipmentPanel.append(label);box.addEventListener('change',()=>{const equipped=box.checked;box.checked=item.equipped;run(async()=>{const rows=await rest('bd_character_equipment','player_id=eq.'+eq(item.player_id)+'&table_id=eq.'+eq(item.table_id)+'&item_key=eq.'+eq(item.item_key),{method:'PATCH',body:{equipped},prefer:'return=representation'});if(rows?.length!==1)throw Error('Equipamento não atualizado.');await loadEquipment();say(equipped?'Equipamento ativado.':'Equipamento retirado.');});});}}
async function loadEquipment(){const selected=members.find(m=>m.id===member);equipmentRows=selected?await rest('bd_character_equipment','select=*&table_id=eq.'+eq(selected.table_id)+'&player_id=eq.'+eq($('uid').value)) : [];renderEquipment();renderVitality();}
function renderVitality(){if(!vitality)return;const current=$('sheet-hp_current').value,max=$('sheet-hp_max').value,regen=$('sheet-hp_regen').value;const integer=v=>/^[0-9]{1,240}$/.test(v);const valid=integer(current)&&integer(max)&&BigInt(current)<=BigInt(max)&&(regen===''||integer(regen));vitality.hp.textContent=valid?current+' / '+max+' HP':'Preencha HP atual e máximo';vitality.bar.style.width=valid&&BigInt(max)>0n?String(Number(BigInt(current)*10000n/BigInt(max))/100)+'%':'0%';vitality.note.textContent=valid?'Regeneração: +'+(regen||'0')+' HP por turno'+(BigInt(current)===0n?' · HP zerado: regeneração pausada.':''):'Use números inteiros não negativos; HP atual não pode ultrapassar o máximo.';const physical=$('sheet-physical_defense').value.trim(),magic=$('sheet-magic_defense').value.trim();const defense=vitality.damageType.value==='magic'?magic:physical;vitality.defenseInfo.textContent='Defesa física: '+(physical||'0')+(equipmentPhysical()>0n?' + '+equipmentPhysical().toString()+' equipamento = '+((physical===''||integer(physical))?(BigInt(physical||'0')+equipmentPhysical()).toString():'—'):'')+' · Defesa mágica: '+(magic||'0')+(defense!==''&&!integer(defense)?' · Informe a defesa selecionada em pontos inteiros.':'');for(const b of vitality.buttons)b.disabled=pending||sheetDirty||!hasSheet||!valid||(b===vitality.buttons[0]&&defense!==''&&!integer(defense));}
function initVitality(){const grid=$('sheet-hp_current').closest('.ds-grid');const panel=document.createElement('div');panel.className='ds-vitality ds-wide';const hp=document.createElement('strong'),track=document.createElement('div'),bar=document.createElement('span'),note=document.createElement('p'),amount=document.createElement('input'),controls=document.createElement('div'),status=document.createElement('p'),damageType=document.createElement('select'),defenseInfo=document.createElement('p');damageType.setAttribute('aria-label','Tipo de dano recebido');for(const [value,label] of [['physical','Dano físico'],['magic','Dano mágico']])option(damageType,value,label);track.className='ds-vitality-track';track.append(bar);amount.inputMode='numeric';amount.maxLength=240;amount.placeholder='Quantidade de dano ou cura';amount.setAttribute('aria-label','Quantidade de dano ou cura');controls.className='ds-vitality-controls';status.setAttribute('role','status');status.setAttribute('aria-live','polite');const buttons=[];for(const [action,label] of [['damage','Receber dano'],['heal','Cura manual'],['turn','Avançar turno']]){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=label;controls.append(b);buttons.push(b);b.addEventListener('click',()=>run(async()=>{if(sheetDirty||!hasSheet)throw Error('Salve a ficha antes de alterar a vida.');const n=action==='turn'?'0':amount.value.trim();if(!/^[0-9]{1,240}$/.test(n)||(action!=='turn'&&BigInt(n)===0n))throw Error('Informe uma quantidade inteira positiva.');const body={member_id:member,action,amount:n,damage_type:action==='damage'?damageType.value:'physical'};const signature=JSON.stringify(body);const id=vitalityPending?.signature===signature?vitalityPending.id:crypto.randomUUID();vitalityPending={signature,id};let rows;try{rows=await rest('bd_vitality_actions','',{method:'POST',body:{id,...body},prefer:'return=representation'});}catch(e){if(e.status!==409)throw e;rows=await rest('bd_vitality_actions','select=result&id=eq.'+eq(id));}const result=rows?.[0]?.result;if(!result||typeof result.after!=='string')throw Error('Alteração de HP não confirmada.');vitalityPending=null;$('sheet-hp_current').value=result.after;renderVitality();status.textContent=(action==='damage'?'Dano '+(result.damage_type==='magic'?'mágico':'físico')+': '+result.incoming+' − '+result.blocked+' bloqueado = '+result.net_damage+' de dano após defesa. ':label+': ')+result.before+' → '+result.after+' HP ('+(action==='damage'?'−':'+')+result.applied+')'+(result.regen_paused?' · Regeneração pausada com HP zero.':'');sheetStatus('HP atualizado e salvo na nuvem.');}));}panel.append(hp,track,note,defenseInfo,damageType,amount,controls,status);grid.append(panel);vitality={hp,bar,note,amount,buttons,status,damageType,defenseInfo};damageType.addEventListener('change',renderVitality);renderVitality();}
function renderHpEffect(){if(!hpEffect)return;const t=activeTransform();if(!t){hpEffect.textContent='Sem HP adicional de transformação.';return;}const base=$('sheet-hp_max').value.trim(),bonus=String(t.hp_bonus);let total='';if(/^\d+$/.test(base)&&/^\d+$/.test(bonus)&&Number.isSafeInteger(Number(bonus)))total=' · HP máximo efetivo: '+(BigInt(base)+BigInt(bonus)).toString();hpEffect.textContent='HP temporário adicional: +'+bonus+total+' · '+t.name+' (HP original preservado).';}
async function loadTransforms(){transformations=await rest('bd_transformations','select=*&member_id=eq.'+eq(member)+'&order=created_at.asc');renderTransforms();updateAttributes();}
function renderTransforms(){if(!transformList)return;transformList.replaceChildren();const active=activeTransform();renderHpEffect();renderVitality();if(!transformations.length){transformList.textContent='Nenhuma transformação concedida pelo FallenGod.';return}for(const t of transformations){const card=document.createElement('div');card.className='ds-transform';const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=t.active;box.disabled=pending||(!t.active&&(t.remaining===0||!!active));label.append(box,document.createTextNode(' '+t.name));const info=document.createElement('p');info.textContent='+'+t.attribute_percent+'% de atributos · +'+t.hp_bonus+' HP · '+t.remaining+'/'+t.duration+' ataques restantes';const desc=document.createElement('p');desc.textContent=t.description;card.append(label,info,desc);transformList.append(card);box.addEventListener('change',()=>{const action=box.checked?'activate':'deactivate';box.checked=t.active;run(async()=>{await performAction(action,null,t.id);await loadTransforms();})});}}
async function performAction(action,attribute=null,transformation_id=null){const body={member_id:member,action,attribute,transformation_id};const signature=JSON.stringify(body);const id=actionPending?.signature===signature?actionPending.id:crypto.randomUUID();actionPending={signature,id};let rows;try{rows=await rest('bd_transform_actions','',{method:'POST',body:{id,...body},prefer:'return=representation'});}catch(e){if(e.status!==409)throw e;rows=await rest('bd_transform_actions','select=result&id=eq.'+eq(id));}if(!rows?.[0]?.result)throw Error('Resultado não confirmado.');actionPending=null;return rows[0].result;}
function updateAttributes(clearRoll=false){
 if(!engineNote)return true;renderHpEffect();renderVitality();
 const lv=$('sheet-level').value,cap=attributeCap(lv);
 let valid=lv===''||cap!==null;
 engineNote.textContent=lv===''?'Informe o nível para desbloquear os atributos.':cap===null?'Nível inválido: use 0 a 100.':cap===0?'Nível 00: aquisição aguardando regra oficial.':'Dificuldade 1% · Limite individual: '+cap+' pontos · +1 a cada 10.';
 for(const x of attributeUI){const v=x.input.value,ok=v===''||(cap!==null&&integerText(v)&&Number(v)<=cap);valid=valid&&ok;const ready=ok&&v!=='';const n=ready?Number(v):0;
 x.input.setCustomValidity(ok?'':'Use pontos inteiros de 0 a '+(cap??0)+'; informe um nível válido.');
 x.input.setAttribute('aria-invalid',String(!ok));
 x.text.textContent=!ok?'Investimento inválido':v===''?'Sem pontos informados':n+' / '+cap+' base · '+attrEffective(n)+' efetivos · 1d20 + '+Math.floor(attrEffective(n)/10);
 x.bar.style.width=(cap&&ready?100*n/cap:0)+'%';x.roll.disabled=pending||!ready||sheetDirty||!hasSheet;
 }
 $('sheet-level').setCustomValidity(lv===''||cap!==null?'':'Informe um nível inteiro de 0 a 100.');
 if(clearRoll)engineResult.textContent='Escolha um atributo para rolar.';
 return valid;
}
function initAttributes(){
 const lvl=$('sheet-level');lvl.inputMode='numeric';lvl.maxLength=3;lvl.placeholder='00–100';
 const grid=$('sheet-strength').closest('.ds-grid');
 rollKind=document.createElement('select');rollKind.setAttribute('aria-label','Tipo da rolagem');rollKind.className='ds-wide';for(const [v,l] of [['test','Teste comum'],['attack','Ataque — consome duração'],['counter','Contra-ataque — não consome']])option(rollKind,v,l);grid.prepend(rollKind);engineNote=document.createElement('p');engineNote.className='ds-engine-note ds-wide';grid.prepend(engineNote);
 for(const [key,label] of Object.entries(attributeNames)){
 const input=$('sheet-'+key);input.inputMode='numeric';input.maxLength=3;input.placeholder='—';const host=input.closest('label');
 const text=document.createElement('small');text.className='ds-attribute-meta';const track=document.createElement('span');track.className='ds-attribute-track';const bar=document.createElement('span');track.append(bar);
 const roll=document.createElement('button');roll.type='button';roll.className='secondary ds-roll';roll.textContent='Rolar d20';host.append(text,track);host.after(roll);const wrap=document.createElement('div');wrap.className='ds-attribute';host.before(wrap);wrap.append(host,roll);attributeUI.push({input,text,bar,roll});
 roll.addEventListener('click',()=>run(async()=>{if(sheetDirty||!hasSheet)throw Error('Salve a ficha antes de rolar.');if(input.value===''||!updateAttributes())throw Error('Confira os atributos.');const kind=rollKind.value;const r=await performAction(kind,key);await loadTransforms();engineResult.textContent=label+' · '+rollKind.options[rollKind.selectedIndex].text+': '+r.die+' (d20) + '+r.bonus+' = '+r.total+(r.transformation?' · '+r.transformation+' · '+r.remaining+' ataques restantes':'')+(r.expired?' · Transformação encerrada.':'');}));
 }
 engineResult=document.createElement('p');engineResult.className='ds-engine-result ds-wide';engineResult.setAttribute('role','status');engineResult.setAttribute('aria-live','polite');grid.append(engineResult);transformList=document.createElement('div');transformList.className='ds-wide';$('sheet-modes').closest('.ds-grid').append(transformList);hpEffect=document.createElement('p');hpEffect.className='ds-wide ds-engine-note';$('sheet-hp_current').closest('.ds-grid').append(hpEffect);initVitality();equipmentPanel=document.createElement('div');equipmentPanel.className='ds-transform ds-wide';equipmentPanel.hidden=true;$('sheet-armor').closest('.ds-grid').append(equipmentPanel);renderTransforms();updateAttributes(true);
}

const kinds={key:'Chave Matriz',points:'Pontos arbóreos',item:'Item',title:'Título',skill:'Habilidade',message:'Mensagem'};
const trees={dom:'Dominação',con:'Conquista',poe:'Poesia'};
let token=null,expires=0,uid=null,master=false,members=[],member=null,hasSheet=false,pending=false;
function show(id,v){$(id).hidden=!v}
function option(sel,value,label){const o=document.createElement('option');o.value=value;o.textContent=label;sel.append(o)}
function entry(list,title,description){const li=document.createElement('li'),b=document.createElement('strong'),p=document.createElement('p');b.textContent=title;p.textContent=description;li.append(b,p);list.append(li);return li}
function lock(v){pending=v;document.querySelectorAll('button,select,input:not([readonly]),textarea').forEach(el=>el.disabled=v);if(!v){renderTransforms();renderEquipment();updateAttributes()}}
async function run(fn){if(pending)return;lock(true);try{await fn()}catch(e){say(e.message||'Falha de conexão.');if(e.status===401&&token)reset()}finally{lock(false)}}
async function api(path,{method='GET',body,auth=true,prefer}={}){
 if(auth&&(!token||Date.now()>=expires)){const e=Error('Sessão expirada. Entre novamente.');e.status=401;throw e}
 const h={apikey:KEY,Accept:'application/json'};if(auth)h.Authorization='Bearer '+token;if(body!==undefined)h['Content-Type']='application/json';if(prefer)h.Prefer=prefer;
 const res=await fetch(API+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body),credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
 let data;try{data=await res.json()}catch{data=null}
 if(!res.ok){const e=Error(({400:'Confira os dados informados.',401:'Credenciais inválidas ou sessão expirada.',403:'Operação não autorizada.',409:'Registro já existente ou conflito.',422:'Não foi possível criar a conta. Confira os dados.',429:'Muitas tentativas. Tente novamente mais tarde.'})[res.status]||'Falha na solicitação ('+res.status+').');e.status=res.status;throw e}return data;
}
const rest=(t,q='',o)=>api('/rest/v1/'+t+(q?'?'+q:''),o);
const eq=v=>encodeURIComponent(v);
function reset(){window.BDTreasuryPlayer?.clear();notifyState(false,false);token=null;expires=0;uid=null;master=false;members=[];member=null;hasSheet=false;for(const id of ['identity','master','waiting','player'])show(id,false);show('auth',true);$('password').value='';$('uid').value='';$('target').value='';$('alias').value='';$('who').textContent='';for(const id of ['roster','rewards','membership','skills','tables','world-records'])$(id).replaceChildren();$('sheet').reset();sheetOwner=null;transformations=[];equipmentRows=[];renderEquipment();actionPending=null;vitalityPending=null;if(vitality){vitality.status.textContent='';vitality.amount.value='';}setSheet(null);renderTransforms();$('totals').textContent='';$('matrix-state').textContent=''}
async function load(){
 const me=await api('/auth/v1/user');if(!me?.id)throw Error('Identidade inválida.');uid=me.id;
 const role=await rest('bd_master','select=user_id&user_id=eq.'+eq(uid));master=role.some(r=>r.user_id===uid);
 members=await rest('bd_members','select=id,table_id,user_id,alias&order=table_id.asc,alias.asc'+(master?'':'&user_id=eq.'+eq(uid)));
 const tables=await rest('bd_tables','select=id,name&order=id.asc'),names=new Map(tables.map(t=>[t.id,t.name]));
 const ids=await rest('bd_player_ids','select=player_id&user_id=eq.'+eq(uid));notifyState(true,master);show('auth',false);show('identity',true);$('uid').value=ids[0]?.player_id||uid;$('who').textContent=master?'FallenGod':'Aventureiro conectado';show('master',master);show('waiting',!master&&!members.length);show('player',!master&&!!members.length);
 if(master){$('tables').replaceChildren();for(const t of tables)option($('tables'),t.id,t.name);$('roster').replaceChildren();for(const m of members)entry($('roster'),m.alias,names.get(m.table_id)||m.table_id);if(!members.length)entry($('roster'),'Nenhum aventureiro','Aguardando a primeira vinculação.');return}
 if(!members.length)return;const previous=member;$('membership').replaceChildren();for(const m of members)option($('membership'),m.id,(names.get(m.table_id)||m.table_id)+' · '+m.alias);if(members.some(m=>m.id===previous))$('membership').value=previous;await loadMember();
}
async function loadMember(){
 member=$('membership').value;if(!members.some(m=>m.id===member))throw Error('Mesa inválida.');const filter='member_id=eq.'+eq(member);
 const [s,r,reads,c,skills]=await Promise.all([rest('bd_sheets','select=*&'+filter),rest('bd_rewards','select=id,kind,name,qty,note,created_at&'+filter+'&order=created_at.desc'),rest('bd_reward_reads','select=reward_id&'+filter),rest('bd_matrix_choices','select=tree,skill&'+filter),rest('bd_matrix_skills','select=tree,skill&order=tree.asc,skill.asc')]);
 const selected=members.find(m=>m.id===member);const world=await rest('bd_world_records','select=kind,title,body,table_id,created_at&status=eq.published&or=(table_id.is.null,table_id.eq.'+eq(selected.table_id)+')&order=created_at.desc');$('world-records').replaceChildren();const labels={quest:'Missão',event:'Evento mundial',secret:'Arquivo revelado'};for(const w of world)entry($('world-records'),(labels[w.kind]||w.kind)+' · '+w.title,w.body);if(!world.length)entry($('world-records'),'Nenhum registro revelado','Aguarde as intervenções do FallenGod.');
 hasSheet=!!s.length;if(sheetOwner!==member||!sheetDirty){sheetOwner=member;setSheet(s[0]);}await loadEquipment();await loadTransforms();
 const readSet=new Set(reads.map(x=>x.reward_id));notifyUnread(r.filter(x=>!readSet.has(x.id)).length);$('rewards').replaceChildren();for(const x of r){const li=entry($('rewards'),(kinds[x.kind]||x.kind)+' · '+x.name+' ×'+x.qty+(readSet.has(x.id)?'':' · NOVO'),x.note||'Recompensa oficial.');if(!readSet.has(x.id)){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Marcar como lida';b.addEventListener('click',()=>run(async()=>{try{await rest('bd_reward_reads','',{method:'POST',body:{member_id:member,reward_id:x.id},prefer:'return=minimal'})}catch(e){if(e.status!==409)throw e}await loadMember();say('Leitura registrada.')}));li.append(b)}}
 if(!r.length)entry($('rewards'),'Nenhuma recompensa','As recompensas narrativas e mensagens aparecerão aqui. Itens negociáveis ficam em Cristais & itens.');
 $('totals').textContent='Pontos arbóreos recebidos: '+r.filter(x=>x.kind==='points').reduce((n,x)=>n+x.qty,0);
 const key=r.some(x=>x.kind==='key');$('matrix-state').textContent=c.length?'Matriz despertada: '+(trees[c[0].tree]||c[0].tree)+' · '+c[0].skill:key?'Chave reconhecida. Escolha com cuidado; o despertar é único.':'Matriz selada. Aguarde uma Chave Matriz oficial.';
 $('skills').replaceChildren();for(const x of skills)option($('skills'),JSON.stringify([x.tree,x.skill]),(trees[x.tree]||x.tree)+' · '+x.skill);show('awaken',key&&!c.length&&!!skills.length);
 try{await window.BDTreasuryPlayer?.load()}catch(e){document.getElementById('dt-status').textContent='Tesouro indisponível: '+e.message;}
}
const invitation=new URLSearchParams(location.hash.slice(1));
let activation=/^\d{7}$/.test(invitation.get('id')||'')&&/^[a-f0-9]{48}$/.test(invitation.get('invite')||'');
function setActivation(value){
 activation=value;
 $('player-id').readOnly=value;
 if(value)$('player-id').value=invitation.get('id');
 $('password').minLength=value?8:6;
 $('password').autocomplete=value?'new-password':'current-password';
 $('login-submit').textContent=value?'Criar senha e entrar':'Link Start';
 $('signup').hidden=value;
 $('auth-help').textContent=value?'Primeiro acesso: crie sua senha pessoal (mínimo 8 caracteres). Este convite só pode ser utilizado uma vez.':'Entre com seu ID de 7 dígitos e senha. No primeiro acesso, use o link privado enviado pelo FallenGod.';
}
$('login').addEventListener('submit',e=>{e.preventDefault();run(async()=>{
 const player_id=$('player-id').value.trim(),password=$('password').value;
 if(!/^\d{7}$/.test(player_id))throw Error('Informe um ID de exatamente 7 dígitos.');
 try{
  if(activation){
   if(new TextEncoder().encode(password).length>72||password.length<8)throw Error('Escolha uma senha com 8 a 72 bytes.');
   await api('/functions/v1/bd-player-activate',{method:'POST',auth:false,body:{player_id,invite:invitation.get('invite'),password}});
   setActivation(false);history.replaceState(null,'',location.pathname+location.search);
  }
  const s=await api('/functions/v1/bd-player-login',{method:'POST',auth:false,body:{player_id,password}});
  if(!s?.access_token||!Number.isFinite(s.expires_in))throw Error('Sessão inválida.');
  token=s.access_token;expires=Date.now()+s.expires_in*1000;await load();say('Conexão divina estabelecida.');
 }catch(e){if(!activation)reset();throw e}finally{$('password').value=''}
})});
$('signup').addEventListener('click',()=>say('Solicite ao FallenGod o seu link privado de primeiro acesso.'));
setActivation(activation);
$('copy').addEventListener('click',()=>run(async()=>{await navigator.clipboard.writeText($('uid').value);say('Identificador copiado.')}));$('reload').addEventListener('click',()=>{if(!confirmDiscard())return;run(async()=>{sheetDirty=false;await load();say('Registros sincronizados.')})});$('logout').addEventListener('click',()=>{if(!confirmDiscard())return;run(async()=>{try{await api('/auth/v1/logout?scope=local',{method:'POST'})}finally{reset();say('Sessão encerrada.')}})});
$('enroll').addEventListener('submit',e=>{e.preventDefault();run(async()=>{if(!master)throw Error('Acesso restrito.');let target=$('target').value.trim().toLowerCase();if(/^\d{7}$/.test(target)){const ids=await rest('bd_player_ids','select=user_id&player_id=eq.'+eq(target));target=ids[0]?.user_id||''}const alias=$('alias').value.trim(),table=$('tables').value;if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(target)||!alias||alias.toLowerCase()==='fallengod'||target===uid)throw Error('Confira o identificador e o apelido.');if(!confirm('Vincular '+alias+' à mesa selecionada? Confira o identificador com o jogador.'))return;await rest('bd_members','',{method:'POST',body:{user_id:target,alias,table_id:table},prefer:'return=minimal'});$('enroll').reset();await load();say('Aventureiro vinculado oficialmente.')} )});
$('membership').addEventListener('change',()=>{if(!confirmDiscard()){$('membership').value=member;return}run(async()=>{sheetDirty=false;await loadMember();say('Mesa carregada.')})});$('sheet').addEventListener('submit',e=>{e.preventDefault();run(async()=>{if(!updateAttributes())throw Error('Confira os limites dos atributos antes de salvar.');if(!member||sheetOwner!==member)throw Error('Sincronize a mesa antes de salvar.');const body=Object.fromEntries(fields.map(f=>[f,$(f).value]));body.sheet_data=Object.fromEntries(extraFields().map(el=>[el.dataset.sheetField,el.value]));if(hasSheet){const rows=await rest('bd_sheets','member_id=eq.'+eq(member),{method:'PATCH',body,prefer:'return=representation'});if(rows?.length!==1)throw Error('Ficha não localizada. Sincronize antes de salvar.')}else await rest('bd_sheets','',{method:'POST',body:{member_id:member,...body},prefer:'return=minimal'});hasSheet=true;sheetDirty=false;updateAttributes();sheetStatus('Ficha salva na nuvem.');say('Ficha salva na nuvem.')} )});
$('sheet').addEventListener('input',e=>{if(!fields.includes(e.target.id)&&!e.target.matches('[data-sheet-field]'))return;sheetDirty=true;sheetPreview();updateAttributes(true);sheetStatus('Alterações não salvas.');});
window.addEventListener('beforeunload',e=>{if(sheetDirty){e.preventDefault();e.returnValue='';}});
$('awaken').addEventListener('submit',e=>{e.preventDefault();run(async()=>{const [tree,skill]=JSON.parse($('skills').value);if(!confirm('Despertar '+skill+'? Essa escolha é permanente.'))return;await rest('bd_matrix_choices','',{method:'POST',body:{member_id:member,tree,skill},prefer:'return=minimal'});await loadMember();say('Matriz despertada oficialmente.')} )});
initAttributes();reset();

function notifyState(connected,master){if(window.parent!==window)window.parent.postMessage({source:'bd-connection',type:'state',connected,master},location.origin)}
function notifyUnread(count){if(window.parent!==window)window.parent.postMessage({source:'bd-connection',type:'unread',count},location.origin)}
if(window.parent!==window){
 document.documentElement.classList.add('bd-embedded');
 const reportHeight=()=>window.parent.postMessage({source:'bd-connection',type:'height',height:document.querySelector('main').getBoundingClientRect().height},location.origin);
 new ResizeObserver(reportHeight).observe(document.querySelector('main'));window.addEventListener('load',reportHeight);
}
let checkingUnread=false;
setInterval(async()=>{if(!token||master||!member||pending||checkingUnread||document.hidden||Date.now()>=expires)return;checkingUnread=true;const selected=member;const session=token;try{const filter='member_id=eq.'+eq(selected);const [r,reads]=await Promise.all([rest('bd_rewards','select=id&'+filter),rest('bd_reward_reads','select=reward_id&'+filter)]);if(member!==selected||token!==session)return;const seen=new Set(reads.map(x=>x.reward_id));notifyUnread(r.filter(x=>!seen.has(x.id)).length)}catch{}finally{checkingUnread=false}},30000);

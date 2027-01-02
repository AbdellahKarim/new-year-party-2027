import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {getAuth,signInAnonymously,setPersistence,browserLocalPersistence} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getDatabase,ref,get,set,update,remove,onValue,onDisconnect,runTransaction} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js';
import {MAJORITY,SWITCH} from './questions.js?v=20270102.1';
import {list,roster,newRound,nextAuthor,addConstraint,voteResult,makeId} from './engine.js?v=20270102.1';
import {MODES as V2_MODE_CARDS} from './party-v2-content.js?v=20270102.1';
import {isV2} from './party-v2-engine.js?v=20270102.1';
import {createV2Controller} from './party-v2-bridge.js?v=20270102.1';
import {renderV2,renderModeCards,blankDraft,buildInput} from './party-v2-ui.js?v=20270102.1';

const config={
  apiKey:'AIzaSyDAAkDtRl06eedUQkeJUPG_7lMmv8bvink',
  authDomain:'new-year-party-2027.firebaseapp.com',
  databaseURL:'https://new-year-party-2027-default-rtdb.europe-west1.firebasedatabase.app',
  projectId:'new-year-party-2027',
  storageBucket:'new-year-party-2027.firebasestorage.app',
  messagingSenderId:'163167117030',
  appId:'1:163167117030:web:cdb6a8bed7f7ee79702527'
};
const firebase=initializeApp(config),auth=getAuth(firebase),db=getDatabase(firebase);
const el=document.getElementById('app'),connection=document.getElementById('connection');
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const storage={get:key=>{try{return localStorage.getItem(key)}catch{return null}},set:(key,value)=>{try{localStorage.setItem(key,value)}catch{}},del:key=>{try{localStorage.removeItem(key)}catch{}}};
const AVATARS=['🎉','🦊','🐼','🐯','🐸','🦄','🦁','🐙','🐨','👑','🎧','🦋','🚀','🐵','⚡','🌙'];
const cleanCode=value=>String(value||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
const makeRoomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
let uid='',code='',room=null,info=null,requests={},presence={},ownVote=null,ownConstraint=null;
let online=false,offset=0,unsubs=[],phaseUnsubs=[],phaseKey='',busy=false,hostBusy=false,pending=false,toastId,watching=false,requestSent=false;
let draft={choice:'',guess:'',constraint:''},lobbyMode='majority',lobbyTotal=10,lobbyTheme='Tous';
let v2Input=null,v2InputPending=false,v2Card=null,v2Draft=blankDraft(),v2Consents={},v2OwnOff=()=>{},v2Level='fun',v2Diagnostic=null;
const entryForm={name:storage.get('partyName')||'',avatar:storage.get('partyAvatar')||AVATARS[0],capacity:9,code:cleanCode(new URLSearchParams(location.search).get('room'))};
const now=()=>Date.now()+offset;
const base=()=>`rooms/${code}`;
const r=path=>ref(db,`${base()}${path?'/'+path:''}`);
const v2=createV2Controller({
  r,get,set,update,runTransaction,onValue,
  getRoom:()=>room,getUid:()=>uid,getRoomPath:()=>base(),now,isOnline:()=>online,
  onError:error=>console.warn('V2 Firebase',error),
  onDiagnostic:error=>{v2Diagnostic={...v2Diagnostic,error};render()}
});
const isHost=()=>room?.info?.host===uid;
const isMember=()=>Boolean(room?.players?.[uid]);
const playerName=id=>room?.players?.[id]?.name||'Joueur';
const bankFor=mode=>mode==='switch'?SWITCH:MAJORITY;
const themed=(mode,theme)=>theme&&theme!=='Tous'?bankFor(mode).filter(q=>q.theme===theme):bankFor(mode);
const phaseIds=()=>Object.keys(room?.state?.eligible||{});

function say(message){
  const toast=$('toast');
  toast.textContent=message;toast.classList.add('show');clearTimeout(toastId);
  toastId=setTimeout(()=>toast.classList.remove('show'),4500);
}
function reportError(error){
  console.error(error);
  say(error?.code==='PERMISSION_DENIED'||error?.code==='database/permission-denied'
    ?'Accès refusé. Vérifie le salon et les règles Firebase.'
    :error?.message||'Une erreur est survenue.');
}
function setHeader(){
  connection.textContent=online?'● Connecté':'● Reconnexion…';
  connection.style.color=online?'#81e3a7':'#ffb2a8';
}
function stopWatching(){
  v2OwnOff();v2OwnOff=()=>{};
  unsubs.forEach(unsubscribe=>unsubscribe());phaseUnsubs.forEach(unsubscribe=>unsubscribe());
  unsubs=[];phaseUnsubs=[];phaseKey='';watching=false;
}
function resetDraft(){draft={choice:'',guess:'',constraint:''};ownVote=null;ownConstraint=null}
async function refreshV2Diagnostic(phaseId){
  if(!isHost()||room?.state.phaseId!==phaseId)return;
  try{
    const status=await v2.inspect(room.state);
    if(room?.state.phaseId===phaseId&&status){v2Diagnostic={...v2Diagnostic,status};render()}
  }catch(error){console.warn('V2 confirmation diagnostic unavailable',error)}
}
function watch(target,callback,collection=unsubs,onError=reportError){
  collection.push(onValue(target,snapshot=>callback(snapshot.val()),onError));
}
function remember(){
  storage.set('partyRoom',code);storage.set('partyName',entryForm.name);storage.set('partyAvatar',entryForm.avatar);
}
function updateURL(){
  const url=new URL(location.href);
  if(code)url.searchParams.set('room',code);else url.searchParams.delete('room');
  history.replaceState(null,'',url);
}
function observePhase(){
  const state=room?.state,key=state?.phaseId||'';
  if(key===phaseKey)return;
  v2OwnOff();v2OwnOff=()=>{};
  phaseUnsubs.forEach(unsubscribe=>unsubscribe());phaseUnsubs=[];phaseKey=key;resetDraft();
  v2Input=null;v2Card=null;v2Draft=blankDraft();
  v2InputPending=false;
  v2Diagnostic=null;
  if(!key)return;
  if(isV2(state.mode)&&state.phase==='extra'){
    const phaseId=state.phaseId;
    v2OwnOff=v2.watchOwn(state,
      value=>{if(room?.state.phaseId===phaseId&&!v2InputPending){v2Input=value;render()}},
      value=>{if(room?.state.phaseId===phaseId){v2Card=value;render()}});
    if(isHost()){
      refreshV2Diagnostic(phaseId);
      phaseUnsubs.push(onValue(r('extraInputs/'+phaseId),()=>{refreshV2Diagnostic(phaseId);hostTick()},reportError));
    }
    return;
  }
  if(state.phase==='vote'){
    watch(r(`votes/${key}/${uid}`),vote=>{ownVote=vote;render()},phaseUnsubs);
    if(isHost())phaseUnsubs.push(onValue(r(`votes/${key}`),()=>hostTick(),reportError));
  }
  if(state.phase==='constraint'&&state.author===uid)
    watch(r(`constraints/${key}/${uid}`),value=>{ownConstraint=value;render()},phaseUnsubs);
}
async function presenceOn(){
  if(!isMember()||!online)return;
  const presenceRef=r(`presence/${uid}`);
  try{await onDisconnect(presenceRef).remove();await set(presenceRef,{since:now()})}
  catch(error){console.warn('Présence non actualisée',error)}
}
function watchRoom(){
  if(watching||!code)return;
  watching=true;
  watch(r('public'),value=>{
    if(!value)return;
    const first=!room;
    room=value;info=value.info;pending=false;requestSent=false;
    if(!isMember()){leaveLocal(false);say('Tu as été retiré du salon.');return}
    remember();observePhase();
    if(first){
      watch(r('presence'),value=>{presence=value||{};render()});
      if(isHost())watch(r('requests'),value=>{requests=value||{};hostTick()});
      unsubs.push(v2.watchConsent(value=>{
        v2Consents=value;
        if(!roster(room).every(id=>v2Consents[id]===true))v2Level='fun';
        render();
      }));
      presenceOn();
    }
    render();
  },unsubs,()=>{leaveLocal(false);say('Tu ne fais plus partie de ce salon.')});
}
async function connectRoom(joinCode,resume=false){
  if(!/^[A-Z0-9]{8}$/.test(joinCode))throw Error('Le code doit contenir 8 caractères.');
  stopWatching();code=joinCode;room=null;info=null;requests={};presence={};v2Consents={};v2Level='fun';pending=false;requestSent=false;resetDraft();updateURL();
  const infoSnap=await get(r('public/info'));info=infoSnap.val();
  if(!info){code='';updateURL();throw Error('Ce salon est introuvable.')}
  try{
    const current=await get(r('public'));
    if(current.exists()&&current.val().players?.[uid]){watchRoom();return}
  }catch{}
  if(!info.open){code='';updateURL();throw Error('La partie a déjà commencé.')}
  if(info.count>=info.capacity){code='';updateURL();throw Error('Le salon est complet.')}
  pending=true;render();
  try{
    const admission=await get(r(`admissions/${uid}`));
    if(admission.val()?.accepted===false)await remove(r(`admissions/${uid}`));
  }catch{}
  watch(r('public/info'),async value=>{
    info=value;
    if(!info){say('Salon fermé.');leaveLocal(false);return}
    if(!info.open&&pending){
      try{
        const memberSnap=await get(r('public'));
        if(memberSnap.val()?.players?.[uid]){watchRoom();return}
      }catch{}
      if(pending){say('La partie a démarré sans toi.');leaveLocal();return}
    }
    render();
  });
  watch(r(`admissions/${uid}`),value=>{
    if(value?.accepted===true){pending=false;watchRoom()}
    else if(value?.accepted===false){say(value.reason||'Salon complet.');leaveLocal(false)}
  });
  if(resume){
    try{
      const request=await get(r(`requests/${uid}`));
      if(request.exists()){requestSent=true;render();return}
    }catch{}
  }
  try{
    await set(r(`requests/${uid}`),{name:entryForm.name.trim(),avatar:entryForm.avatar,joined:now()});
    requestSent=true;remember();render();
  }catch(error){
    try{if((await get(r(`requests/${uid}`))).exists()){requestSent=true;remember();return}}catch{}
    throw error;
  }
}
async function createRoom(){
  const me={name:entryForm.name.trim(),avatar:entryForm.avatar,score:0,joined:now()};
  for(let attempt=0;attempt<5;attempt++){
    code=makeRoomCode();
    const data={info:{host:uid,capacity:entryForm.capacity,open:true,count:1,created:now()},
      players:{[uid]:me},state:{phase:'lobby'}};
    const result=await runTransaction(r('public'),current=>current===null?data:undefined,{applyLocally:false});
    if(result.committed){updateURL();remember();watchRoom();return}
  }
  code='';updateURL();throw Error('Impossible de créer un code de salon unique. Réessaie.');
}
function leaveLocal(clear=true){
  const previous=code,wasPending=pending;
  stopWatching();
  if(previous){
    remove(ref(db,`rooms/${previous}/presence/${uid}`)).catch(reportError);
    if(wasPending)remove(ref(db,`rooms/${previous}/requests/${uid}`)).catch(reportError);
  }
  code='';room=null;info=null;pending=false;requests={};presence={};v2Consents={};v2Level='fun';ownVote=null;ownConstraint=null;
  if(clear)storage.del('partyRoom');
  updateURL();render();
}
async function mutate(update){
  const result=await runTransaction(r('public'),current=>{
    if(!current||current.info.host!==uid)return;
    return update(current);
  },{applyLocally:false});
  return result;
}
async function inPhase(state,update){
  return mutate(current=>current.state.phase===state.phase&&current.state.phaseId===state.phaseId
    ?update(current):undefined);
}
async function finishVoteIfReady(state,requireReady=false){
  const snapshot=await get(r(`votes/${state.phaseId}`)),votes=snapshot.val()||{};
  const eligible=[...new Set(Object.keys(state.eligible||{}))];
  const confirmed=eligible.filter(id=>votes[id]).length;
  if(confirmed===eligible.length||now()>=state.deadline)
    return inPhase(state,current=>voteResult(current,votes));
  if(confirmed!==state.progress)
    await inPhase(state,current=>({...current,state:{...current.state,progress:confirmed}}));
  if(requireReady)throw Error('Les résultats ne sont pas prêts : les joueurs n’ont pas tous voté et le délai n’est pas écoulé.');
  return false;
}
async function admit(){
  if(!isHost()||room.state.phase!=='lobby')return;
  const waiting=Object.entries(requests).sort((a,b)=>(a[1].joined||0)-(b[1].joined||0));
  for(const [id,request] of waiting){
    if(!code||!room||room.state.phase!=='lobby')return;
    const beforeCount=Object.keys(room.players||{}).length;
    const result=await mutate(current=>{
      if(current.state.phase!=='lobby')return;
      if(current.players?.[id])return current;
      if(Object.keys(current.players||{}).length>=current.info.capacity)return;
      const players={...current.players,[id]:{name:request.name,avatar:request.avatar,score:0,joined:request.joined}};
      return {...current,players,info:{...current.info,count:Object.keys(players).length}};
    });
    const accepted=Boolean(result.snapshot.val()?.players?.[id]);
    const afterCount=Object.keys(result.snapshot.val()?.players||{}).length;
    if(result.committed&&afterCount>beforeCount)await remove(r('extraConsent'));
    await set(r(`admissions/${id}`),accepted?{accepted:true}:{accepted:false,reason:'Le salon est complet.'});
    await remove(r(`requests/${id}`));
  }
}
async function hostTick(){
  if(hostBusy||!isHost()||!online||!room||busy)return;
  hostBusy=true;
  try{
    const state=room.state;
    if(state.phase==='lobby'){await admit();return}
    if(isV2(state.mode)){await v2.tick();return}
    if(state.phase==='vote'){
      await finishVoteIfReady(state);
    }else if(state.phase==='constraint'){
      const snapshot=await get(r(`constraints/${state.phaseId}/${state.author}`)),value=snapshot.val();
      if(value?.text)
        await inPhase(state,current=>({...current,state:addConstraint(current.state,value.text,now())}));
      else if(now()>=state.deadline)
        await inPhase(state,current=>({...current,state:{...current.state,phase:'result',deadline:0,
          result:{next:'constraint',message:'Temps écoulé : au joueur suivant.',noVote:true}}}));
    }
  }catch(error){
    console.error('Échec de synchronisation hôte', {mode:room?.state?.mode,phase:room?.state?.phase,phaseId:room?.state?.phaseId,error});
    say(`Synchronisation impossible : ${error?.message||'erreur Firebase inconnue'}`);
  }
  finally{hostBusy=false}
}
async function start(){
  const count=Object.keys(room.players).length;
  if(count<3)throw Error('Il faut au moins 3 joueurs.');
  if(count<room.info.capacity&&!confirm(`Démarrer avec ${count} joueurs sur ${room.info.capacity} ?`))return;
  if(isV2(lobbyMode)){
    const ok=await v2.start(lobbyMode,lobbyTotal,v2Level);
    if(!ok)throw Error('Le salon a changé, réessaie.');
    return;
  }
  const bank=themed(lobbyMode,lobbyTheme);
  if(!bank.length)throw Error('Pas de dilemme dans cette catégorie.');
  const state=newRound(room,lobbyMode,lobbyTotal,bank,now());state.theme=lobbyTheme;
  await mutate(current=>current.state.phase==='lobby'&&Object.keys(current.players).length===count
    ?{...current,info:{...current.info,open:false},state}:undefined);
}
async function next(){
  const state=room.state;
  if(state.phase!=='result')return;
  if(state.result?.next==='constraint'){
    await inPhase(state,current=>({...current,state:nextAuthor(current.state,now())}));
  }else if(state.round>=state.total){
    await inPhase(state,current=>({...current,state:{...current.state,phase:'finished',deadline:0}}));
  }else{
    const nextState=newRound(room,state.mode,state.total,themed(state.mode,state.theme),now());
    nextState.theme=state.theme;
    await inPhase(state,current=>({...current,state:nextState}));
  }
}
async function cancelRound(){
  if(!confirm('Annuler cette manche sans attribuer de point ?'))return;
  const state=room.state;
  await inPhase(state,current=>({...current,state:{...current.state,phase:'result',deadline:0,
    awards:null,result:{next:'round',noVote:true,message:'Manche annulée par l’hôte.'}}}));
}
async function backLobby(){
  const result=await mutate(current=>current.state.phase==='finished'
    ?{...current,info:{...current.info,open:true},state:{phase:'lobby'}}:undefined);
  if(result.committed){
    await remove(r('extraConsent'));
    v2Level='fun';
  }
}
async function kick(id){
  if(id===uid||!confirm('Retirer ce joueur ?'))return;
  const result=await mutate(current=>{
    if(current.state.phase!=='lobby')return;
    const players={...current.players};delete players[id];
    return {...current,players,info:{...current.info,count:Object.keys(players).length}};
  });
  if(result.committed&&!result.snapshot.val()?.players?.[id])await remove(r('extraConsent'));
  await remove(r(`admissions/${id}`));
}
async function submitVote(){
  const state=room.state;
  if(!draft.choice||(state.mode==='majority'&&!draft.guess))throw Error('Choisis et confirme tes deux réponses.');
  if(!online||now()>=state.deadline)throw Error('Vote indisponible ou temps écoulé.');
  const vote={choice:draft.choice,...(state.mode==='majority'?{guess:draft.guess}:{})};
  await set(r(`votes/${state.phaseId}/${uid}`),vote);
  ownVote=vote;render();
}
async function submitConstraint(){
  const state=room.state,text=draft.constraint.trim();
  if(text.length<3||text.length>180)throw Error('Écris une contrainte entre 3 et 180 caractères.');
  if(!online||now()>=state.deadline)throw Error('Temps écoulé ou connexion indisponible.');
  await set(r(`constraints/${state.phaseId}/${uid}`),{text});
  ownConstraint={text};render();
}
function playersHTML(ranked=false){
  const ids=roster(room);
  if(ranked)ids.sort((a,b)=>(room.players[b].score||0)-(room.players[a].score||0));
  return ids.map(id=>{
    const player=room.players[id],present=Boolean(presence[id]);
    return `<div class="player"><span>${esc(player.avatar)}</span><b>${esc(player.name)}${id===uid?' (toi)':''}${id===room.info.host?' 👑':''}</b><small class="${present?'online':'offline'}">${present?'●':'○'}</small><span class="score">${player.score||0} pt</span>${isHost()&&!ranked&&id!==uid?`<button class="ghost" data-kick="${esc(id)}" title="Retirer ${esc(player.name)}">×</button>`:''}</div>`;
  }).join('');
}
const modeLabel=mode=>mode==='switch'?'Faire basculer':'La majorité';
const actionHTML=(label,action,classes='secondary',disabled=false)=>`<button class="${classes}" data-action="${action}" ${disabled?'disabled':''}>${label}</button>`;
const legacyModeCards=()=>`<div class="v2-mode-grid">
  <button type="button" class="v2-mode ${lobbyMode==='majority'?'v2-selected':''}" data-legacy-mode="majority" aria-pressed="${lobbyMode==='majority'}"><span class="v2-icon">🗳️</span><strong>Tu préfères — La majorité</strong><small>Vote pour ton choix et prédis la majorité.</small></button>
  <button type="button" class="v2-mode ${lobbyMode==='switch'?'v2-selected':''}" data-legacy-mode="switch" aria-pressed="${lobbyMode==='switch'}"><span class="v2-icon">🔀</span><strong>Tu préfères — Faire basculer</strong><small>Ajoutez des contraintes pour faire basculer les votes.</small></button>
  </div>${renderModeCards(lobbyMode)}`;
function homeHTML(){
  return `<div class="panel hero"><div class="symbol">✦</div><div class="label">Nouvel an 2027</div><h1>À toi de<br>jouer.</h1><p class="muted">Une soirée, des dilemmes impossibles, un seul classement.</p></div>
  <div class="panel stack"><label for="name">Ton pseudo</label><input id="name" maxlength="24" autocomplete="nickname" value="${esc(entryForm.name)}" placeholder="Ex. Amine">
  <label for="avatar">Ton avatar</label><select id="avatar">${AVATARS.map(avatar=>`<option ${entryForm.avatar===avatar?'selected':''}>${avatar}</option>`).join('')}</select>
  <label for="capacity">Nombre de joueurs, toi inclus</label><select id="capacity">${Array.from({length:18},(_,i)=>i+3).map(n=>`<option ${n===entryForm.capacity?'selected':''}>${n}</option>`).join('')}</select>
  ${actionHTML('Créer une partie','create','full',busy||!online)}<p class="muted" style="text-align:center;margin:5px">— ou —</p>
  <label for="invite">Code de la partie</label><input id="invite" maxlength="8" autocapitalize="characters" spellcheck="false" value="${esc(entryForm.code)}" placeholder="CODE À 8 CARACTÈRES">
  ${actionHTML('Rejoindre une partie','join','secondary full',busy||!online)}</div>`;
}
function lobbyHTML(){
  const count=Object.keys(room.players).length,themes=['Tous',...new Set(bankFor(lobbyMode).map(question=>question.theme))];
  const members=roster(room),consented=members.filter(id=>v2Consents[id]===true).length;
  const allConsented=members.length>0&&consented===members.length;
  const selectedV2=V2_MODE_CARDS[lobbyMode];
  return `<div class="panel hero"><div class="label">Code de la partie</div><div class="room-code">${esc(code)}</div><p class="muted">Partage ce lien avec tes amis.</p>${actionHTML('Partager le lien 🔗','share','full')}</div>
  <div class="panel"><div class="row"><h2>Joueurs</h2><span class="pill">${count} / ${room.info.capacity}</span></div>${playersHTML()}</div>
  <div class="panel stack"><h2>Mode Piquant</h2><label class="v2-consent"><input type="checkbox" data-v2-consent ${v2Consents[uid]===true?'checked':''}> J’ai 18 ans ou plus et je souhaite participer au mode Piquant.</label><p class="fine">Déclaration volontaire, sans vérification ni stockage d’âge. Refuser n’empêche pas de jouer aux cartes Fun.</p>
  ${isHost()?`<p class="fine">Accords des joueurs présents : ${consented} / ${members.length}</p>`:''}</div>
  ${isHost()?`<div class="panel stack"><h2>Choisir un jeu</h2>${legacyModeCards()}
  ${selectedV2?`<p class="fine">${esc(selectedV2.desc)}</p><label for="v2-level">Niveau</label><select id="v2-level"><option value="fun" ${v2Level==='fun'?'selected':''}>Fun</option>${allConsented?`<option value="piquant" ${v2Level==='piquant'?'selected':''}>Piquant</option><option value="all" ${v2Level==='all'?'selected':''}>Tout mélanger</option>`:''}</select>`:''}
  ${!isV2(lobbyMode)?`<p class="fine">${lobbyMode==='majority'?'Vote pour ton choix puis prédis la majorité.':'Ajoutez chacun une contrainte négative pour conserver exactement 20 % des votes, arrondis.'}</p>
  <label for="theme">Catégorie</label><select id="theme">${themes.map(theme=>`<option ${theme===lobbyTheme?'selected':''}>${esc(theme)}</option>`).join('')}</select>`:''}
  <label for="total">Nombre de manches</label><select id="total">${[1,5,10,15,20,30].map(n=>`<option ${n===lobbyTotal?'selected':''}>${n}</option>`).join('')}</select>
  ${actionHTML('Lancer le jeu','start','full',count<3||busy||!online)}</div>`:'<div class="panel"><p class="notice">En attente du lancement par l’hôte…</p></div>'}
  ${actionHTML('Quitter le salon','leave','ghost full')}`;
}
function cardQuestion(state,interactive=false){
  const option=(letter,text)=>`<${interactive?'button':'div'} class="option ${letter.toLowerCase()}${interactive&&draft.choice===letter?' selected':''}${interactive?'':' static'}" ${interactive?`data-choose="${letter}"`:''}><span>OPTION ${letter}${state.target===letter?' · CIBLÉE':''}</span>${esc(text)}</${interactive?'button':'div'}>`;
  return `<div class="label">${esc(state.question?.theme)}</div><h1>Tu préfères…</h1><div class="grid">${option('A',state.question.a)}${option('B',state.question.b)}</div>
  ${list(state.constraints).map((constraint,index)=>`<div class="constraint"><small>Option ${state.target} · ${esc(playerName(constraint.author))} · contrainte ${index+1}</small><div>${esc(constraint.text)}</div></div>`).join('')}
  ${state.goal?`<p class="fine" style="margin-top:10px">Objectif : conserver exactement ${state.goal} sur ${phaseIds().length} votes pour ${state.target}.</p>`:''}`;
}
function top(state){
  return `<div class="row"><div><div class="label">${modeLabel(state.mode)}</div><div class="muted">Manche ${state.round} / ${state.total}</div></div>${state.deadline?'<div id="timer" class="timer">--:--</div>':''}</div>`;
}
function ranking(){return `<div class="panel"><h2>Classement général</h2>${playersHTML(true)}</div>`}
function gameHTML(){
  const state=room.state;
  if(state.phase==='finished')
    return `<div class="panel hero winner"><div class="symbol">🏆</div><h1>Partie terminée !</h1><p>Bravo à tous.</p></div>${ranking()}${isHost()?actionHTML('Retour aux jeux','back','full'):'<p class="muted">En attente de l’hôte…</p>'}${actionHTML('Quitter le salon','leave','ghost full')}`;
  if(isV2(state.mode)&&['extra','extraResult'].includes(state.phase))
    return renderV2({room,uid,card:v2Card,ownInput:v2Input,draft:v2Draft,now:now(),online,busy,diagnostic:v2Diagnostic})+ranking();
  let body=top(state);
  if(state.phase==='vote'){
    const confirmed=Boolean(ownVote),expired=now()>=state.deadline;
    body+=cardQuestion(state,!confirmed&&!expired&&state.eligible?.[uid]);
    if(confirmed)body+=`<p class="notice">✓ Vote confirmé : ${esc(ownVote.choice)}${ownVote.guess?' · prédiction '+esc(ownVote.guess):''}</p>`;
    else if(expired)body+='<p class="notice">Temps écoulé. Résultats en attente…</p>';
    else if(!state.eligible?.[uid])body+='<p class="muted">Tu n’es pas inscrit à cette manche.</p>';
    else{
      if(state.mode==='majority')body+=`<h3 style="margin-top:19px">Quelle option sera majoritaire ?</h3><div class="grid"><button class="option a guess ${draft.guess==='A'?'selected':''}" data-guess="A">A</button><button class="option b guess ${draft.guess==='B'?'selected':''}" data-guess="B">B</button></div>`;
      body+=`<div style="margin-top:15px">${actionHTML('Confirmer mon vote','vote','full',!draft.choice||(state.mode==='majority'&&!draft.guess)||busy||!online)}</div>`;
    }
    const eligibleCount=phaseIds().length;
    body+=`<div style="margin-top:18px" class="row"><small>Votes confirmés</small><small>${state.progress||0} / ${eligibleCount}</small></div><div class="progress"><div style="width:${(state.progress||0)/Math.max(eligibleCount,1)*100}%"></div></div>`;
    if(isHost()&&((state.progress||0)>=eligibleCount||expired))
      body+=actionHTML('Révéler les résultats','reveal','full',busy||!online);
  }else if(state.phase==='constraint'){
    body+=cardQuestion(state,false)+`<h2 style="margin-top:18px">Au tour de ${esc(playerName(state.author))}</h2>`;
    if(state.author===uid&&!ownConstraint&&now()<state.deadline)
      body+=`<label for="constraint">Ajoute une contrainte négative à l’option ${state.target}</label><textarea id="constraint" maxlength="180" placeholder="Ex. Tu dois renoncer à ton téléphone.">${esc(draft.constraint)}</textarea><p class="fine">Une seule nouvelle contrainte ; ne change pas l’autre option.</p>${actionHTML('Valider ma contrainte','constraint','full',busy||!online)}`;
    else body+=`<p class="notice">${ownConstraint?'✓ Contrainte envoyée.':'En attente de la prochaine contrainte…'}</p>`;
  }else if(state.phase==='result'){
    const result=state.result||{},percentA=result.total?Math.round(result.A/result.total*100):0,percentB=100-percentA;
    body+=cardQuestion(state,false);
    if(!result.noVote){
      body+=`<div class="row" style="margin-top:18px"><b>A · ${result.A||0} vote(s) · ${percentA} %</b><b>B · ${result.B||0} vote(s) · ${percentB} %</b></div>
      <div class="resultbar"><div class="bar-a" style="width:${percentA}%">${percentA>10?percentA+' %':''}</div><div class="bar-b" style="width:${percentB}%">${percentB>10?percentB+' %':''}</div></div>`;
      if(result.missing)body+=`<p class="fine">${result.missing} joueur(s) sans vote confirmé.</p>`;
    }
    body+=`<div class="notice winner"><h2>${esc(result.message)}</h2>${result.winner?`<p>🏆 ${esc(playerName(result.winner))} gagne 1 point.</p>`:''}${state.awards?.[uid]?'<b>+1 point pour toi 🎉</b>':''}</div>`;
    if(isHost())body+=`<div style="margin-top:15px">${actionHTML(result.next==='constraint'?'Contrainte suivante':state.round>=state.total?'Voir le classement final':'Manche suivante','next','full',busy||!online)}</div>`;
    else body+='<p class="fine" style="margin-top:12px">L’hôte lance la suite.</p>';
  }
  return `<div class="panel">${body}</div>${ranking()}${isHost()&&['vote','constraint'].includes(state.phase)?actionHTML('Annuler la manche','cancel','ghost full'):''}<p class="fine" style="text-align:center">Salon ${esc(code)} · Garde cet onglet ouvert.</p>`;
}
function render(){
  if(!uid)return;
  const active=document.activeElement,id=active?.id;
  const selection=active?.tagName==='INPUT'||active?.tagName==='TEXTAREA'?[active.selectionStart,active.selectionEnd]:null;
  if(room)el.innerHTML=room.state.phase==='lobby'?lobbyHTML():gameHTML();
  else if(pending)el.innerHTML=`<div class="panel hero"><div class="label">Salon ${esc(code)}</div><h1>On t’attend !</h1><p class="muted">${info?.count||0} / ${info?.capacity||'?'} joueurs</p><p>${requestSent?'Inscription en cours…':'Connexion au salon…'}</p>${actionHTML('Annuler','leave','ghost')}</div>`;
  else el.innerHTML=homeHTML();
  if(id&&$(id)){
    const input=$(id);input.focus({preventScroll:true});
    if(selection&&selection[0]!=null)try{input.setSelectionRange(...selection)}catch{}
  }
  clock();
}
function clock(){
  const timer=$('timer');
  if(!timer||!room?.state?.deadline)return;
  const seconds=Math.max(0,Math.ceil((room.state.deadline-now())/1000));
  timer.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  timer.classList.toggle('clock-low',seconds<20);
  if(seconds===0)for(const button of el.querySelectorAll('[data-action="vote"],[data-action="constraint"],[data-v2="submit"],[data-v2="skip"]'))button.disabled=true;
}
async function share(){
  const url=new URL(location.href);url.searchParams.set('room',code);
  if(navigator.share){
    try{await navigator.share({title:'New Year Party 2027',text:'Rejoins la partie '+code,url:url.href});return}
    catch(error){if(error.name==='AbortError')return}
  }
  try{await navigator.clipboard.writeText(url.href);say('Lien copié !')}
  catch{prompt('Copie le lien :',url.href)}
}
el.addEventListener('input',event=>{
  const target=event.target;
  if(target.id==='name')entryForm.name=target.value;
  if(target.id==='invite'){entryForm.code=cleanCode(target.value);target.value=entryForm.code}
  if(target.id==='constraint')draft.constraint=target.value;
  if(target.id==='v2-text')v2Draft.text=target.value;
  if(target.id==='v2-number')v2Draft.number=target.value;
});
el.addEventListener('change',async event=>{
  const target=event.target;
  if(target.id==='avatar')entryForm.avatar=target.value;
  if(target.id==='capacity')entryForm.capacity=Number(target.value);
  if(target.id==='mode'){lobbyMode=target.value;lobbyTheme='Tous';render()}
  if(target.id==='theme')lobbyTheme=target.value;
  if(target.id==='total')lobbyTotal=Number(target.value);
  if(target.id==='v2-level'){v2Level=target.value;render()}
  if(target.matches('[data-v2-consent]')){
    try{
      await v2.consent(target.checked);
      if(!target.checked)v2Level='fun';
    }catch(error){reportError(error)}
    render();
  }
});
el.addEventListener('click',async event=>{
  const button=event.target.closest('button');
  if(!button||button.disabled)return;
  if(button.dataset.v2Mode){lobbyMode=button.dataset.v2Mode;v2Level='fun';render();return}
  if(button.dataset.legacyMode){lobbyMode=button.dataset.legacyMode;lobbyTheme='Tous';v2Level='fun';render();return}
  if(button.dataset.choose){draft.choice=button.dataset.choose;render();return}
  if(button.dataset.guess){draft.guess=button.dataset.guess;render();return}
  for(const key of ['choice','guess','number']){
    const prop='v2'+key[0].toUpperCase()+key.slice(1);
    if(button.dataset[prop]!==undefined){v2Draft[key]=button.dataset[prop];render();return}
  }
  if(button.dataset.v2){
    if(busy)return;
    busy=true;button.disabled=true;
    try{
      const action=button.dataset.v2;
      if(action==='submit'||action==='skip'){
        const phase=room.state.phaseId;
        v2InputPending=true;
        const input=await v2.submit(buildInput(room.state,v2Draft,action==='skip'),v2Card);
        v2InputPending=false;
        if(room?.state.phaseId===phase)v2Input=input;
      }else if(action==='reveal'){
        await v2.reveal();
      }else if(action==='next')await v2.next();
      else if(action==='cancel'&&confirm('Annuler la manche sans nouveau point ?'))await v2.cancel();
    }catch(error){v2InputPending=false;reportError(error)}
    finally{busy=false;render();hostTick()}
    return;
  }
  if(busy)return;
  const action=button.dataset.action;
  if(!action&&!button.dataset.kick)return;
  busy=true;button.disabled=true;
  try{
    if(action==='create'||action==='join'){
      entryForm.name=entryForm.name.trim();
      if(!entryForm.name||entryForm.name.length>24)throw Error('Entre un pseudo (1 à 24 caractères).');
      storage.set('partyName',entryForm.name);storage.set('partyAvatar',entryForm.avatar);
      if(action==='create')await createRoom();else await connectRoom(entryForm.code);
    }else if(action==='share')await share();
    else if(action==='start')await start();
    else if(action==='next')await next();
    else if(action==='back')await backLobby();
    else if(action==='cancel')await cancelRound();
    else if(action==='vote')await submitVote();
    else if(action==='constraint')await submitConstraint();
    else if(action==='reveal')await finishVoteIfReady(room.state,true);
    else if(action==='leave'){
      if(isHost()&&room?.state.phase!=='finished'&&!pending&&!confirm('Si l’hôte part, la partie sera en pause jusqu’à son retour sur ce même appareil. Continuer ?'))return;
      leaveLocal();
    }else if(button.dataset.kick)await kick(button.dataset.kick);
  }catch(error){
    reportError(error);
    if(!room&&(pending||code))leaveLocal(false);
  }finally{busy=false;render();hostTick()}
});
async function boot(){
  await setPersistence(auth,browserLocalPersistence);
  await auth.authStateReady();
  if(!auth.currentUser)await signInAnonymously(auth);
  uid=auth.currentUser.uid;
  onValue(ref(db,'.info/serverTimeOffset'),snapshot=>{offset=snapshot.val()||0});
  onValue(ref(db,'.info/connected'),snapshot=>{
    online=snapshot.val()===true;setHeader();
    if(online){presenceOn();hostTick()}
    render();
  });
  render();
  const remembered=storage.get('partyRoom'),queryCode=entryForm.code;
  if(remembered&&(!queryCode||queryCode===remembered)&&entryForm.name){
    try{await connectRoom(remembered,true)}
    catch(error){storage.del('partyRoom');leaveLocal(false);say(error.message)}
  }
  setInterval(()=>{clock();if(isHost())hostTick()},1000);
}
boot().catch(error=>{
  console.error(error);
  el.innerHTML=`<div class="panel"><h2>Connexion impossible</h2><p class="error">${esc(error.message)}</p><p>Vérifie Internet et l’activation de Firebase Authentication anonyme.</p><button id="reload">Réessayer</button></div>`;
  $('reload').onclick=()=>location.reload();
});

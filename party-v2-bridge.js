// Couche Firebase injectée (sans nouvelle initialisation Firebase).
import {isV2,prepareRound,advance,continueReview,cancelRound,confirmed,applyPack,validInput,values} from './party-v2-engine.js?v=20270102.1';
export function createV2Controller({r,get,set,update,runTransaction,onValue,getRoom,getUid,getRoomPath=()=>'',now=Date.now,isOnline=()=>true,onError=console.error,onDiagnostic=()=>{}}){
 let running=false;
 const hostOnly=()=>{const room=getRoom();if(!room||room.info.host!==getUid())throw Error('Action réservée à l’hôte.');return room};
 const same=(a,b)=>a&&b&&a.phase===b.phase&&a.phaseId===b.phaseId&&a.mode===b.mode;
 const roster=room=>Object.keys(room.players||{}).sort((a,b)=>(room.players[a].joined||0)-(room.players[b].joined||0)||a.localeCompare(b));
 const retryable=error=>{
  const code=String(error?.code||'').toLowerCase();
  return ['network_error','disconnected','unavailable','timeout','etimedout'].some(v=>code.includes(v))
   ||/network|timed out|temporarily unavailable|disconnected/i.test(String(error?.message||''));
 };
 async function retry(work){
  for(let attempt=0;;attempt++){
   try{return await work()}
   catch(error){
    if(attempt>=2||!isOnline()||!retryable(error))throw error;
    await new Promise(resolve=>setTimeout(resolve,150*(attempt+1)));
   }
  }
 }
 const fullPath=path=>'/'+[getRoomPath(),path].filter(Boolean).join('/');
 async function firebaseCall(operation,path,work){
  try{return await work()}
  catch(error){
   onDiagnostic({type:'error',operation,path:fullPath(path),code:error?.code||'unknown',message:error?.message||String(error)});
   throw error;
  }
 }
 const read=(path,operation='read')=>firebaseCall(operation,path,()=>retry(()=>get(r(path))));
 const secretPath=s=>'extraPrivate/'+s.roundId+'/steps/'+s.phaseId;
 const ownCardsPath=s=>'extraPrivate/'+s.roundId+'/cards/'+s.phaseId+'/'+getUid();
 // Écrire d'abord au chemin privé propre au NOUVEL identifiant de phase.
 // Aucun état de vote publié tant que le checkpoint secret n'est pas enregistré.
 async function publish(pack,expected,initialOrder){
  const s=pack.state;
  if(!isOnline())throw Error('Connexion indisponible.');
  await firebaseCall('publish() -> checkpoint update', 'extraPrivate/'+s.roundId, ()=>retry(()=>update(r('extraPrivate/'+s.roundId),{
    ['steps/'+s.phaseId]:pack.secret,
    ['cards/'+s.phaseId]:Object.keys(pack.cards||{}).length?pack.cards:null
  })));
  const result=await firebaseCall('publish() -> results transaction','public',()=>retry(()=>runTransaction(r('public'),room=>{
   if(!room||room.info.host!==getUid()||!same(room.state,expected))return;
   if(initialOrder&&JSON.stringify(roster(room))!==JSON.stringify(initialOrder))return;
   return applyPack(room,pack,expected);
  },{applyLocally:false})));
  if(result.committed)return true;
  const current=result.snapshot?.val();
  if(current?.state?.roundId===s.roundId&&current.state.phaseId===s.phaseId)return true;
  onDiagnostic({type:'error',operation:'publish() -> results transaction',path:fullPath('public'),
   code:'transaction-not-committed',message:'La transaction a été annulée car la phase attendue ne correspond plus à l’état courant.'});
  throw Error('Publication refusée : la phase '+expected.phaseId+' a changé avant l’enregistrement des résultats.');
 }
 async function secret(s){
  const value=(await read(secretPath(s),'read private checkpoint')).val();
  if(!value)throw Error('Checkpoint privé introuvable. Vérifie les nouvelles règles Firebase.');
  return value;
 }
 async function advanceIfReady(s,requireReady=false){
  const extra=await secret(s),inputs=(await read('extraInputs/'+s.phaseId,'read confirmations')).val()||{};
  const n=confirmed(s,inputs,extra),expected=Object.keys(s.expected||{}).length;
  if(n<expected&&now()<s.deadline){
   if(n!==(s.progress||0)){
    const result=await firebaseCall('advanceIfReady() -> confirmation progress transaction','public',()=>retry(()=>runTransaction(r('public'),v=>v&&same(v.state,s)&&v.info.host===getUid()
     ?{...v,state:{...v.state,progress:n}}:undefined,{applyLocally:false})));
    const current=result.snapshot?.val();
    if(!result.committed&&current?.state?.phaseId===s.phaseId){
     onDiagnostic({type:'error',operation:'advanceIfReady() -> confirmation progress transaction',path:fullPath('public'),
      code:'transaction-not-committed',message:'La transaction de progression a été annulée alors que la phase est toujours active.'});
    }
   }
   if(requireReady)throw Error('Les résultats ne sont pas prêts : les joueurs n’ont pas tous confirmé et le délai n’est pas écoulé.');
   return false;
  }
  return publish(advance(s,inputs,extra,now()),s);
 }
 async function guarded(work){
  if(running)return false;running=true;
  try{return await work()}finally{running=false}
 }
 return {
  isV2,
  async start(mode,total,level='fun'){
   return guarded(async()=>{
    const room=hostOnly();
    if(room.state.phase!=='lobby')throw Error('Reviens au salon avant de lancer un jeu.');
    if(!isV2(mode))throw Error('Jeu inconnu.');
    const order=roster(room);
    if(order.length<3)throw Error('Au moins 3 joueurs.');
    if(!Number.isInteger(total)||total<1||total>30)throw Error('Nombre de manches invalide.');
    if(level!=='fun'){
     // Consentement écrit par chacun dans le lobby : aucune option adulte sans ce contrôle.
     const approvals=(await get(r('extraConsent'))).val()||{};
     if(!order.every(id=>approvals[id]===true))throw Error('La catégorie Piquant exige l’accord de tous les adultes présents.');
    }
    const pack=prepareRound({mode,order,total,level,now:now()});
    return publish(pack,room.state,order);
   });
  },
  async tick(){
   if(running||!isOnline())return false;
   const room=getRoom();
   if(!room||room.info.host!==getUid()||!isV2(room.state.mode)||room.state.phase!=='extra')return false;
   return guarded(()=>advanceIfReady(room.state));
  },
  async reveal(){
   return guarded(async()=>{
    const room=hostOnly(),s=room.state;
    if(!isV2(s.mode)||s.phase!=='extra')return false;
    if(!isOnline())throw Error('Connexion indisponible.');
    return advanceIfReady(s,true);
   });
  },
  async next(){
   return guarded(async()=>{
    const room=hostOnly(),s=room.state;
    if(!isV2(s.mode)||s.phase!=='extraResult')return false;
    return publish(continueReview(s,await secret(s),now()),s);
   });
  },
  async cancel(){
   return guarded(async()=>{
    const s=hostOnly().state;
    if(!isV2(s.mode)||s.phase!=='extra')return false;
    return publish(cancelRound(s,await secret(s),now()),s);
   });
  },
  async submit(input,card){
   const room=getRoom(),s=room?.state,uid=getUid();
   if(!isOnline()||!s||!isV2(s.mode)||s.phase!=='extra'||now()>=s.deadline)throw Error('Vote indisponible ou temps écoulé.');
   // Le client n'accède qu'à sa propre carte. Le moteur hôte refait la validation complète.
   const rankMoves=s.kind==='rank'?{[uid]:Object.fromEntries(values(card?.placements).map((v,i)=>[i,v]))}:{};
   const rankOwners=card?.ownBoard?{[card.ownBoard]:uid}:{};
   if(!validInput(s,uid,input,{rankMoves,rankOwners}))throw Error('Réponse invalide ou incomplète.');
   const path='extraInputs/'+s.phaseId+'/'+uid;
   try{await firebaseCall('submit() -> confirmation write',path,()=>retry(()=>set(r(path),input)))}
   catch(error){
    try{
     const stored=(await read(path)).val();
     if(stored&&JSON.stringify(stored)===JSON.stringify(input))return input;
    }catch{}
    throw error;
   }
   return input;
  },
  watchOwn(s,onInput,onCard){
   if(!s||!isV2(s.mode)||s.phase!=='extra')return ()=>{};
   const off1=onValue(r('extraInputs/'+s.phaseId+'/'+getUid()),v=>onInput(v.val()),onError);
   const off2=onValue(r(ownCardsPath(s)),v=>onCard(v.val()),onError);
   return ()=>{off1();off2()};
  },
  watchConsent(onConsent){
   return onValue(r('extraConsent'),v=>onConsent(v.val()||{}),onError);
  },
  async consent(value){
   const room=getRoom();if(!room||room.state.phase!=='lobby')throw Error('Le choix est disponible dans le salon.');
   await set(r('extraConsent/'+getUid()),value===true);
  },
  async inspect(s){
   if(!s||!isV2(s.mode)||s.phase!=='extra'||getRoom()?.info?.host!==getUid())return null;
   const extra=await secret(s),inputs=(await read('extraInputs/'+s.phaseId,'inspect confirmations')).val()||{};
   const expected=Object.keys(s.expected||{}),validIds=expected.filter(id=>validInput(s,id,inputs[id],extra));
   return {
    phaseId:s.phaseId,
    confirmed:validIds.length,
    expected:expected.length,
    stored:expected.filter(id=>Object.hasOwn(inputs,id)).length,
    missing:expected.filter(id=>!validIds.includes(id))
   };
  }
 };
}

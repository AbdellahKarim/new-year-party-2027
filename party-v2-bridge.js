// Couche Firebase injectée (sans nouvelle initialisation Firebase).
import {isV2,prepareRound,advance,continueReview,cancelRound,confirmed,applyPack,validInput,values} from './party-v2-engine.js';
export function createV2Controller({r,get,set,update,runTransaction,onValue,getRoom,getUid,now=Date.now,isOnline=()=>true,onError=console.error}){
 let running=false;
 const hostOnly=()=>{const room=getRoom();if(!room||room.info.host!==getUid())throw Error('Action réservée à l’hôte.');return room};
 const same=(a,b)=>a&&b&&a.phase===b.phase&&a.phaseId===b.phaseId&&a.mode===b.mode;
 const roster=room=>Object.keys(room.players||{}).sort((a,b)=>(room.players[a].joined||0)-(room.players[b].joined||0)||a.localeCompare(b));
 const secretPath=s=>'extraPrivate/'+s.roundId+'/steps/'+s.phaseId;
 const ownCardsPath=s=>'extraPrivate/'+s.roundId+'/cards/'+s.phaseId+'/'+getUid();
 // Écrire d'abord au chemin privé propre au NOUVEL identifiant de phase.
 // Aucun état de vote publié tant que le checkpoint secret n'est pas enregistré.
 async function publish(pack,expected,initialOrder){
  const s=pack.state;
  if(!isOnline())throw Error('Connexion indisponible.');
  await update(r('extraPrivate/'+s.roundId),{
    ['steps/'+s.phaseId]:pack.secret,
    ['cards/'+s.phaseId]:Object.keys(pack.cards||{}).length?pack.cards:null
  });
  const result=await runTransaction(r('public'),room=>{
   if(!room||room.info.host!==getUid()||!same(room.state,expected))return;
   if(initialOrder&&JSON.stringify(roster(room))!==JSON.stringify(initialOrder))return;
   return applyPack(room,pack,expected);
  },{applyLocally:false});
  return result.committed;
 }
 async function secret(s){
  const value=(await get(r(secretPath(s)))).val();
  if(!value)throw Error('Checkpoint privé introuvable. Vérifie les nouvelles règles Firebase.');
  return value;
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
   return guarded(async()=>{
    const s=room.state,extra=await secret(s),inputs=(await get(r('extraInputs/'+s.phaseId))).val()||{};
    const n=confirmed(s,inputs,extra),expected=Object.keys(s.expected||{}).length;
    if(n>=expected||now()>=s.deadline+1200){
     const pack=advance(s,inputs,extra,now());
     return publish(pack,s);
    }
    if(n!==(s.progress||0))await runTransaction(r('public'),v=>v&&same(v.state,s)&&v.info.host===getUid()?{...v,state:{...v.state,progress:n}}:undefined,{applyLocally:false});
    return false;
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
   await set(r('extraInputs/'+s.phaseId+'/'+uid),input);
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
  }
 };
}

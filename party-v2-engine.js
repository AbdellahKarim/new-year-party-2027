// Moteur pur, indépendant de Firebase et du DOM.
import {MODES,getBank} from './party-v2-content.js?v=20270102.1';
export const V2_MODES=Object.keys(MODES);
export const isV2=mode=>V2_MODES.includes(mode);
export const MAX_PRICE=1_000_000_000;
export const values=x=>Array.isArray(x)?x.filter(v=>v!=null):Object.values(x||{});
export const mapIds=ids=>Object.fromEntries(ids.map(id=>[id,true]));
const ids=s=>values(s.order);
const obj=x=>x||{};
const clone=x=>JSON.parse(JSON.stringify(x));
export const newId=()=>crypto.randomUUID().replaceAll('-','');
const clean=x=>String(x??'').trim();
export const normalize=x=>clean(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const countBy=arr=>arr.reduce((acc,v)=>(acc[v]=(acc[v]||0)+1,acc),Object.create(null));
const serialCounts=arr=>Object.fromEntries(Object.entries(countBy(arr)));
const tops=counts=>{
 const entries=Object.entries(counts);if(!entries.length)return [];
 const n=Math.max(...entries.map(([,c])=>c));return entries.filter(([,c])=>c===n).map(([key])=>key);
};
const oneWinner=counts=>{const t=tops(counts);return t.length===1?t[0]:null};
const points=winners=>Object.fromEntries([...new Set(winners.filter(Boolean))].map(id=>[id,1]));
// L'ordre pseudo-aléatoire des auteurs/rankings est basé sur une graine secrète jamais publiée.
const hash=x=>{let h=2166136261;for(const c of x){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
const shuffled=(arr,salt)=>[...arr].sort((a,b)=>hash(salt+'|'+a)-hash(salt+'|'+b)||String(a).localeCompare(String(b)));
const eligible=(s,uid)=>Boolean(s.expected?.[uid]);
const rootFields=s=>({version:2,mode:s.mode,round:s.round,total:s.total,level:s.level,roundId:s.roundId,order:ids(s),eligible:mapIds(ids(s))});
function stage(s,kind,expected,now,seconds,fields={}){
 const seq=(s.seq||0)+1;
 return {...rootFields(s),seq,phaseId:s.roundId+'_'+seq,phase:'extra',kind,expected:mapIds(expected),deadline:now+seconds*1000,progress:0,...fields};
}
function review(s,now,message,awards={},details={},next='round'){
 const seq=(s.seq||0)+1;
 return {...rootFields(s),seq,phaseId:s.roundId+'_'+seq,phase:'extraResult',kind:'review',deadline:0,progress:0,
 result:{message,details,next},awards};
}
const finishPack=(state,secret,awards={})=>({state,secret,cards:cardsFor(state,secret),awards});
function stageWith(s,secret,kind,expected,now,sec,fields){return finishPack(stage(s,kind,expected,now,sec,fields),secret)}
function reviewWith(s,secret,now,message,awards={},details={},next='round'){return finishPack(review(s,now,message,awards,details,next),secret,awards)}
export function prepareRound({mode,order,round=1,total=10,level='fun',used=[],now=Date.now(),random=Math.random,roundId=newId(),salt=newId()}){
 if(!isV2(mode)||order.length<3||new Set(order).size!==order.length)throw Error('Mode ou liste de joueurs invalide.');
 if(!['fun','piquant','all'].includes(level))throw Error('Niveau invalide.');
 const bank=getBank(mode,level),prior=values(used),unseen=bank.filter(q=>!prior.includes(q.id)),pool=unseen.length?unseen:bank;
 if(!pool.length)throw Error('Banque vide.');
 const q=pool[Math.min(pool.length-1,Math.max(0,Math.floor(random()*pool.length)))];
 const secret={q,used:[...(unseen.length?prior:[]),q.id],salt};
 const initial={version:2,mode,round,total,level,roundId,order,seq:0};
 switch(mode){
  case 'who':return stageWith(initial,secret,'who',order,now,180,{question:q.text});
  case 'impostor':{
   secret.impostor=order[Math.min(order.length-1,Math.floor(random()*order.length))];
   return stageWith(initial,secret,'clue',[order[0]],now,45,{question:'Donne un indice sans révéler le mot.',author:order[0],clueIndex:0,clues:[]});
  }
  case 'author':return stageWith(initial,secret,'answer',order,now,120,{question:q.text});
  case 'blindrank':{
   secret.rankMoves={};
   const indices=shuffled([0,1,2,3,4],salt).map(Number);
   secret.items=indices.map(i=>q.items[i]);
   return stageWith(initial,secret,'rank',order,now,60,{question:q.text,item:secret.items[0],itemIndex:0});
  }
  case 'samebrain':return stageWith(initial,secret,'match',order,now,60,{question:q.text});
  case 'price':{
   const subject=order[(round-1)%order.length];secret.subject=subject;
   return stageWith(initial,secret,'offer',[subject],now,90,{question:q.text,subject});
  }
 }
}
const priorMoves=(secret,uid,index)=>Object.entries(obj(secret.rankMoves?.[uid])).filter(([k])=>Number(k)<index).map(([,move])=>move);
export function cardsFor(s,secret){
 if(s.mode==='impostor'&&s.phase==='extra'){
  return Object.fromEntries(ids(s).map(uid=>[uid,uid===secret.impostor?{role:'impostor'}:{role:'civil',word:secret.q.text}]));
 }
 if(s.mode==='blindrank'&&s.kind==='rank'){
  return Object.fromEntries(ids(s).map(uid=>[uid,{placements:priorMoves(secret,uid,s.itemIndex)}]));
 }
 if(s.mode==='blindrank'&&s.kind==='best_rank'){
  return Object.fromEntries(ids(s).map(uid=>[uid,{ownBoard:Object.entries(obj(secret.rankOwners)).find(([,owner])=>owner===uid)?.[0]||''}]));
 }
 return {};
}
export function validInput(s,uid,input,secret={}){
 if(s.phase!=='extra'||!eligible(s,uid)||!input||input.kind!==s.kind)return false;
 const keys=Object.keys(input);
 if(input.skip===true)return keys.every(k=>['kind','skip'].includes(k));
 const textOK=(max)=>typeof input.text==='string'&&clean(input.text).length>0&&input.text.length<=max;
 const player=x=>typeof x==='string'&&s.eligible?.[x]===true;
 const allowed=(...fields)=>keys.every(k=>k==='kind'||fields.includes(k));
 switch(s.kind){
  case 'who':return player(input.choice)&&player(input.guess)&&allowed('choice','guess');
  case 'clue':return textOK(45)&&allowed('text');
  case 'suspect':return player(input.choice)&&input.choice!==uid&&allowed('choice');
  case 'answer':return textOK(180)&&allowed('text');
  case 'author_guess':return player(input.choice)&&allowed('choice');
  case 'match':return textOK(60)&&normalize(input.text).length>0&&allowed('text');
  case 'rank':return Number.isInteger(input.number)&&input.number>=1&&input.number<=5&&!priorMoves(secret,uid,s.itemIndex).some(m=>m.rank===input.number)&&allowed('number');
  case 'best_rank':return typeof input.choice==='string'&&!!s.boards?.[input.choice]&&secret.rankOwners?.[input.choice]!==uid&&allowed('choice');
  case 'offer':case 'estimate':return Number.isSafeInteger(input.number)&&input.number>=0&&input.number<=MAX_PRICE&&allowed('number');
  default:return false;
 }
}
export function confirmed(s,inputs,secret){
 return Object.keys(s.expected||{}).filter(id=>validInput(s,id,inputs?.[id],secret)).length;
}
const usable=(s,inputs,secret)=>Object.keys(s.expected||{}).flatMap(uid=>{
 const value=inputs?.[uid];return validInput(s,uid,value,secret)&&!value.skip?[{uid,...value}]:[];
});
const clueStage=(s,secret,index,clues,now)=>stageWith(s,secret,'clue',[ids(s)[index]],now,45,{question:'Donne un indice sans révéler le mot.',author:ids(s)[index],clueIndex:index,clues});
function pickAuthorStage(s,secret,index,now){
 const item=secret.queue[index];
 return stageWith(s,secret,'author_guess',ids(s),now,60,{question:secret.q.text,answerText:item.text,answerIndex:index,answerCount:secret.queue.length});
}
const money=x=>new Intl.NumberFormat('fr-FR').format(x)+' €';
export function advance(s,inputMap,secretIn,now=Date.now()){
 if(s.phase!=='extra')throw Error('Phase non jouable.');
 const secret=clone(secretIn),rows=usable(s,inputMap,secret),players=ids(s);
 switch(s.kind){
  case 'who':{
   const counts=serialCounts(rows.map(x=>x.choice)),winner=oneWinner(counts);
   const winners=winner?rows.filter(x=>x.guess===winner).map(x=>x.uid):[];
   return reviewWith(s,secret,now,winner?'Un joueur arrive en tête !':'Égalité ou aucun vote : aucun point.',points(winners),{type:'who',question:s.question,counts,winner:winner||'',total:rows.length});
  }
  case 'clue':{
   const clues=[...values(s.clues),{uid:s.author,text:rows[0]?clean(rows[0].text):'— (passé)'}];
   const next=s.clueIndex+1;
   if(next<players.length)return clueStage(s,secret,next,clues,now);
   return stageWith(s,secret,'suspect',players,now,90,{question:'Qui est l’imposteur ?',clues});
  }
  case 'suspect':{
   const counts=serialCounts(rows.map(x=>x.choice)),suspect=oneWinner(counts);
   const caught=rows.length>=2&&suspect===secret.impostor;
   const winners=rows.length<2?[]:caught?rows.filter(x=>x.choice===secret.impostor&&x.uid!==secret.impostor).map(x=>x.uid):[secret.impostor];
   return reviewWith(s,secret,now,rows.length<2?'Votes insuffisants : aucun point.':caught?'L’imposteur est démasqué !':'L’imposteur a réussi à se cacher !',points(winners),{type:'impostor',word:secret.q.text,impostor:secret.impostor,counts,caught});
  }
  case 'answer':{
   const byId=Object.fromEntries(rows.map(r=>[r.uid,clean(r.text)]));
   secret.queue=shuffled(Object.keys(byId),secret.salt).map(uid=>({uid,text:byId[uid]}));
   if(secret.queue.length<2)return reviewWith(s,secret,now,'Moins de deux réponses : manche passée.',{}, {type:'empty'});
   return pickAuthorStage(s,secret,0,now);
  }
  case 'author_guess':{
   const index=s.answerIndex,answer=secret.queue[index],winners=rows.filter(r=>r.choice===answer.uid&&r.uid!==answer.uid).map(r=>r.uid);
   const next=index+1<secret.queue.length?'author_next':'round';
   return reviewWith(s,secret,now,'Auteur révélé !',points(winners),{type:'author',author:answer.uid,text:answer.text,answerIndex:index,answerCount:secret.queue.length,counts:serialCounts(rows.map(r=>r.choice))},next);
  }
  case 'rank':{
   const i=s.itemIndex;
   secret.rankMoves ||= {};
   const byId=Object.fromEntries(rows.map(r=>[r.uid,r]));
   for(const uid of players){
    const moves=secret.rankMoves[uid]||{};
    const used=new Set(priorMoves(secret,uid,i).map(m=>m.rank));
    const free=[1,2,3,4,5].filter(n=>!used.has(n));
    const rank=byId[uid]?.number??free[0];
    moves[String(i)]={rank,item:s.item,automatic:!byId[uid]};
    secret.rankMoves[uid]=moves;
   }
   if(i<4)return stageWith(s,secret,'rank',players,now,60,{question:s.question,item:secret.items[i+1],itemIndex:i+1});
   const ordered=shuffled(players,secret.salt+'rank');
   secret.rankOwners=Object.fromEntries(ordered.map((uid,i)=>['R'+(i+1),uid]));
   const boards=Object.fromEntries(Object.entries(secret.rankOwners).map(([board,uid])=>[board,
    {placements:values(secret.rankMoves[uid]).sort((a,b)=>a.rank-b.rank).map(m=>({rank:m.rank,item:m.item}))}]));
   return stageWith(s,secret,'best_rank',players,now,90,{question:s.question,boards});
  }
  case 'best_rank':{
   const counts=serialCounts(rows.map(x=>x.choice)),winner=oneWinner(counts);
   return reviewWith(s,secret,now,winner?'Le meilleur classement a été choisi !':'Égalité ou aucun vote : aucun point.',points(winner?[secret.rankOwners[winner]]:[]),{type:'rank',counts,winner:winner||'',owners:secret.rankOwners,boards:s.boards});
  }
  case 'match':{
   const counts=countBy(rows.map(x=>normalize(x.text))),winning=oneWinner(counts),win=winning&&counts[winning]>=2?winning:null;
   const winners=win?rows.filter(x=>normalize(x.text)===win).map(x=>x.uid):[];
   // Convert to array: arbitrary strings must never become Firebase path keys.
   const groups=Object.entries(counts).map(([text,count])=>({text,count}));
   return reviewWith(s,secret,now,win?'Les cerveaux se sont connectés !':'Aucune réponse majoritaire partagée.',points(winners),{type:'match',question:s.question,groups,winner:win||''});
  }
  case 'offer':{
   if(!rows.length)return reviewWith(s,secret,now,'Le joueur a passé le défi. Aucun point.',{}, {type:'empty'});
   secret.offer=rows[0].number;
   return stageWith(s,secret,'estimate',players.filter(id=>id!==s.subject),now,90,{question:s.question,subject:s.subject});
  }
  case 'estimate':{
   const ranked=rows.map(r=>({uid:r.uid,number:r.number,difference:Math.abs(r.number-secret.offer)})).sort((a,b)=>a.difference-b.difference);
   const winners=ranked.length?ranked.filter(r=>r.difference===ranked[0].difference).map(r=>r.uid):[];
   return reviewWith(s,secret,now,ranked.length?'Prix secret : '+money(secret.offer):'Aucune estimation confirmée.',points(winners),{type:'price',subject:s.subject,offer:secret.offer,estimates:ranked});
  }
  default:throw Error('Phase inconnue : '+s.kind);
 }
}
export function continueReview(s,secret,now=Date.now()){
 if(s.phase!=='extraResult')throw Error('Résultats non disponibles.');
 if(s.result?.next==='author_next')return pickAuthorStage(s,clone(secret),s.result.details.answerIndex+1,now);
 if(s.round>=s.total){
  const seq=s.seq+1;
  return finishPack({...rootFields(s),seq,phaseId:s.roundId+'_'+seq,phase:'finished',deadline:0},clone(secret));
 }
 return prepareRound({mode:s.mode,order:ids(s),round:s.round+1,total:s.total,level:s.level,used:secret.used,now});
}
export function cancelRound(s,secret,now=Date.now()){
 return reviewWith(s,clone(secret),now,'Manche interrompue par l’hôte. Aucun nouveau point.',{}, {type:'empty'});
}
export function applyPack(room,pack,expected){
 const current=room.state;
 if(current.phase!==expected.phase||current.phaseId!==expected.phaseId||current.mode!==expected.mode)return undefined;
 const players=Object.fromEntries(Object.entries(room.players||{}).map(([uid,p])=>[uid,{...p,score:(Number(p.score)||0)+(pack.awards?.[uid]||0)}]));
 return {...room,players,info:{...room.info,open:false},state:pack.state};
}

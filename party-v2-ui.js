// HTML accessible et responsive. Utilise les classes .panel/.grid/.stack de la V1.
import {MODES} from './party-v2-content.js?v=20270102.1';
import {values,MAX_PRICE} from './party-v2-engine.js?v=20270102.1';
export const blankDraft=()=>({choice:'',guess:'',text:'',number:''});
export const escapeHTML=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const E=escapeHTML;
const money=x=>new Intl.NumberFormat('fr-FR').format(Number(x))+' €';
const uidName=(room,id)=>room.players?.[id]?.name||'Joueur';
const player=(room,id)=>E(room.players?.[id]?.avatar||'🎉')+' '+E(uidName(room,id));
const button=(text,action,cls='secondary',disabled=false)=>'<button type="button" class="'+cls+'" data-v2="'+action+'" '+(disabled?'disabled':'')+'>'+text+'</button>';
const choose=(text,value,field,selected)=>'<button type="button" class="v2-choice '+(selected===value?'v2-selected':'')+'" data-v2-'+field+'="'+E(value)+'" aria-pressed="'+(selected===value)+'">'+text+'</button>';
const question=s=>s.question?'<h2 class="v2-question">'+E(s.question)+'</h2>':'';
const roster=s=>values(s.order);
const userChoices=(room,s,draft,field='choice',exclude='')=>'<div class="v2-picks">'+roster(s).filter(id=>id!==exclude).map(id=>choose(player(room,id),id,field,draft[field])).join('')+'</div>';
const textInput=(draft,max,placeholder)=>'<label for="v2-text">Ta réponse</label><textarea id="v2-text" maxlength="'+max+'" placeholder="'+E(placeholder)+'">'+E(draft.text)+'</textarea>';
const numInput=draft=>'<label for="v2-number">Montant fictif (€)</label><input id="v2-number" type="number" inputmode="numeric" min="0" max="'+MAX_PRICE+'" step="1" placeholder="Ex. 10000" value="'+E(draft.number)+'">';
const clues=s=>values(s.clues).map(c=>'<div class="v2-clue"><b>'+E(c.text)+'</b></div>').join('');
function clueHistory(room,s){const all=values(s.clues);return all.length?'<div class="v2-history"><h3>Indices donnés</h3>'+all.map(c=>'<div class="v2-clue"><strong>'+player(room,c.uid)+'</strong> · '+E(c.text)+'</div>').join('')+'</div>':''}
const slots=(moves)=>'<ol class="v2-slots">'+[1,2,3,4,5].map(n=>'<li><b>'+n+'</b> '+E(values(moves).find(m=>m.rank===n)?.item||'—')+'</li>').join('')+'</ol>';
function counts(room,counts){const entries=roster(room.state).map(id=>[id,counts?.[id]||0]).sort((a,b)=>b[1]-a[1]);const total=entries.reduce((n,[,c])=>n+c,0);return entries.map(([id,c])=>'<div class="row v2-tally"><span>'+player(room,id)+'</span><strong>'+c+' · '+Math.round(c/Math.max(total,1)*100)+' %</strong></div>').join('')}
export function buildInput(s,draft,skip=false){
 if(skip)return {kind:s.kind,skip:true};
 const kind=s.kind;
 if(kind==='who'){if(!draft.choice||!draft.guess)throw Error('Choisis un joueur et prédis le gagnant.');return {kind,choice:draft.choice,guess:draft.guess}}
 if(['suspect','author_guess','best_rank'].includes(kind)){if(!draft.choice)throw Error('Choisis une proposition.');return {kind,choice:draft.choice}}
 if(['clue','answer','match'].includes(kind)){const text=draft.text.trim();if(!text)throw Error('Écris une réponse ou passe.');return {kind,text}}
 if(['rank','offer','estimate'].includes(kind)){
  const v=String(draft.number??'').trim();if(!v||!/^\d+$/.test(v))throw Error('Entre un nombre entier.');
  const number=Number(v);if(!Number.isSafeInteger(number)||number<0||number>MAX_PRICE)throw Error('Montant invalide.');
  return {kind,number};
 }
 throw Error('Action invalide.');
}
function resultHTML(room,s,uid){
 const x=s.result||{},d=x.details||{},domain=d.type;
 let b='<h2>'+E(x.message)+'</h2>';
 if(domain==='who'){
  b+='<p>'+E(d.question)+'</p>'+(d.winner?'<div class="notice">🏆 '+player(room,d.winner)+'</div>':'')+counts(room,d.counts);
 }
 if(domain==='impostor')b+='<div class="notice">Imposteur : '+player(room,d.impostor)+'</div><p>Mot secret : <b>'+E(d.word)+'</b></p>'+counts(room,d.counts);
 if(domain==='author')b+='<blockquote class="v2-quote">« '+E(d.text)+' »</blockquote><div class="notice">Écrit par '+player(room,d.author)+'</div>'+counts(room,d.counts);
 if(domain==='rank'){
  for(const [key,board] of Object.entries(d.boards||{})){
   b+='<div class="v2-board"><h3>'+player(room,d.owners?.[key])+(d.winner===key?' 🏆':'')+' · '+(d.counts?.[key]||0)+' vote(s)</h3>'+slots(board.placements)+'</div>';
  }
 }
 if(domain==='match')b+='<p>'+E(d.question)+'</p>'+values(d.groups).sort((a,b)=>b.count-a.count).map(g=>'<div class="row v2-tally"><span>'+E(g.text)+(g.text===d.winner?' ⭐':'')+'</span><b>'+g.count+'</b></div>').join('');
 if(domain==='price')b+='<div class="notice">'+player(room,d.subject)+' demandait '+money(d.offer)+'</div>'+values(d.estimates).map(v=>'<div class="row v2-tally"><span>'+player(room,v.uid)+'</span><b>'+money(v.number)+' · écart '+money(v.difference)+'</b></div>').join('');
 const awards=Object.keys(s.awards||{});
 if(awards.length)b+='<p class="fine">+1 point : '+awards.map(id=>player(room,id)).join(', ')+'</p>';
 if(s.awards?.[uid])b+='<div class="notice">🎉 +1 point pour toi !</div>';
 return b;
}
function hostDiagnostic(room,diagnostic){
 if(!diagnostic)return '';
 const status=diagnostic.status;
 let html='<section class="v2-diagnostic" aria-label="Diagnostic Firebase hôte"><h3>Diagnostic hôte · Firebase</h3>';
 if(status){
  html+='<p>Confirmations valides : <b>'+status.confirmed+' / '+status.expected+'</b></p>';
  if(status.missing.length)
   html+='<p>En attente de : '+status.missing.map(id=>E(room.players?.[id]?.name||id)).join(', ')+'</p>';
  else html+='<p>Tous les joueurs attendus ont confirmé.</p>';
 }
 if(diagnostic.error){
  const error=diagnostic.error;
  html+='<div class="v2-diagnostic-error"><b>Erreur : '+E(error.code)+'</b>'+
   '<div>Fonction : <code>'+E(error.operation)+'</code></div>'+
   '<div>Chemin refusé : <code>'+E(error.path)+'</code></div>'+
   '<div>'+E(error.message)+'</div></div>';
 }
 return html+'</section>';
}
export function renderV2({room,uid,state:s=room.state,card=null,ownInput=null,draft=blankDraft(),now=Date.now(),online=true,busy=false,isHost=room.info.host===uid,diagnostic=null}){
 const mode=MODES[s.mode];if(!mode)return '';
 let b='<div class="panel v2-game"><div class="row"><div><div class="label">'+mode.emoji+' '+E(mode.label)+'</div><div class="muted">Manche '+s.round+' / '+s.total+'</div></div>'+(s.deadline?'<div class="timer" id="timer">--:--</div>':'')+'</div>';
 if(s.phase==='extraResult'){
  b+=resultHTML(room,s,uid);
  b+=isHost?button(s.result?.next==='author_next'?'Réponse suivante':s.round>=s.total?'Classement final':'Manche suivante','next','full',busy||!online):'<p class="fine">L’hôte lance la suite.</p>';
  return b+'</div>';
 }
 if(s.phase!=='extra')return '';
 b+=question(s);
 if(s.mode==='impostor'){
  b+=card?.role==='impostor'?'<div class="v2-role warning">🕵️ Tu es l’imposteur ! Improvise.</div>':card?.role==='civil'?'<div class="v2-role">🔐 Ton mot : <strong>'+E(card.word)+'</strong></div>':'<p class="fine">Carte secrète en cours de chargement…</p>';
  b+=clueHistory(room,s);
 }
 if(s.kind==='clue')b+='<p>Au tour de '+player(room,s.author)+'</p>';
 if(s.kind==='author_guess')b+='<p class="fine">Réponse '+(s.answerIndex+1)+' / '+s.answerCount+'</p><blockquote class="v2-quote">« '+E(s.answerText)+' »</blockquote>';
 if(s.kind==='rank')b+='<p class="fine">Élément '+(s.itemIndex+1)+' / 5</p><div class="v2-quote">'+E(s.item)+'</div>'+slots(card?.placements);
 if(s.kind==='offer'||s.kind==='estimate')b+='<p>Prix demandé par '+player(room,s.subject)+'. Aucun argent réel.</p>';
 const allowed=Boolean(s.expected?.[uid]),expired=now>=s.deadline;
 let fields='';
 if(allowed&&!ownInput&&!expired){
  switch(s.kind){
   case 'who':fields='<h3>Qui pourrait le faire ?</h3>'+userChoices(room,s,draft)+'<h3>Qui sera le plus voté ?</h3>'+userChoices(room,s,draft,'guess');break;
   case 'clue':fields=textInput(draft,45,'Un seul indice');break;
   case 'suspect':fields='<h3>Désigne ton suspect</h3>'+userChoices(room,s,draft,'choice',uid);break;
   case 'answer':fields=textInput(draft,180,'Réponse drôle, réelle ou inventée…');break;
   case 'author_guess':fields='<h3>Qui a écrit cela ?</h3>'+userChoices(room,s,draft);break;
   case 'match':fields=textInput(draft,60,'Un mot ou une courte expression');break;
   case 'rank':{
    const used=new Set(values(card?.placements).map(m=>m.rank));
    fields='<h3>Choisis une place libre</h3><div class="v2-picks">'+[1,2,3,4,5].filter(n=>!used.has(n)).map(n=>choose('Place '+n,String(n),'number',String(draft.number))).join('')+'</div>';break;
   }
   case 'best_rank':fields=Object.entries(s.boards||{}).map(([key,board])=>'<div class="v2-board"><h3>Classement '+E(key.slice(1))+(card?.ownBoard===key?' · le tien':'')+'</h3>'+slots(board.placements)+(card?.ownBoard===key?'':choose('Voter pour ce classement',key,'choice',draft.choice))+'</div>').join('');break;
   case 'offer':case 'estimate':fields=numInput(draft);break;
  }
  const loading=(s.mode==='impostor'&&!card)||(s.kind==='rank'&&s.itemIndex>0&&!card)||(s.kind==='best_rank'&&!card?.ownBoard);
  b+=fields+button('Confirmer','submit','full',busy||!online||loading)+button(s.kind==='offer'?'Jamais / passer':'Passer','skip','ghost full',busy||!online);
 }else if(ownInput)b+='<div class="notice">✓ '+(ownInput.skip?'Passé':'Réponse confirmée')+'</div>';
 else if(expired)b+='<p class="notice">Temps écoulé. On attend les résultats…</p>';
 else b+='<p class="notice">En attente des autres joueurs…</p>';
 const total=Object.keys(s.expected||{}).length;
 b+='<div class="row"><small>Confirmations</small><small>'+(s.progress||0)+' / '+total+'</small></div><div class="progress"><div style="width:'+Math.min(100,(s.progress||0)*100/Math.max(1,total))+'%"></div></div>';
 if(isHost)b+=hostDiagnostic(room,diagnostic);
 if(isHost&&((s.progress||0)>=total||expired))b+=button('Révéler les résultats','reveal','full',busy||!online);
 if(isHost)b+=button('Annuler la manche','cancel','ghost full');
 return b+'</div>';
}
export function renderModeCards(selected){
 return '<div class="v2-mode-grid">'+Object.entries(MODES).map(([id,m])=>'<button type="button" class="v2-mode '+(selected===id?'v2-selected':'')+'" data-v2-mode="'+id+'"><span class="v2-icon">'+m.emoji+'</span><strong>'+E(m.label)+'</strong><small>'+E(m.desc)+'</small></button>').join('')+'</div>';
}

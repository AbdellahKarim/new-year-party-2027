// Moteur pur : aucun accès réseau. Les transitions sont appliquées par l'hôte.
export const GOAL = n => Math.max(1, Math.round(n * .2));
export const roster = room => Object.keys(room.players || {}).sort((a,b) =>
  (room.players[a].joined || 0) - (room.players[b].joined || 0) || a.localeCompare(b));
export const list = x => Array.isArray(x) ? x.filter(v => v != null) : Object.values(x || {});
export const makeId = () => crypto.randomUUID().replaceAll('-', '');
const eligible = ids => Object.fromEntries(ids.map(id => [id,true]));
export const countVotes = (votes, ids) => {
  const valid = ids.map(uid => ({uid, ...(votes?.[uid] || {})})).filter(v => ['A','B'].includes(v.choice));
  const A = valid.filter(v => v.choice === 'A').length;
  const B = valid.length - A;
  return {A, B, total:valid.length, valid, majority:A === B ? null : A > B ? 'A' : 'B'};
};
const resetPhase = (s, phase, now) => ({...s, phase, phaseId:makeId(),
  deadline:now + (phase === 'constraint' ? 90000 : 180000), progress:0});
export function newRound(room, mode, total, bank, now) {
  const prev = room.state || {};
  const round = prev.phase === 'lobby' ? 1 : prev.round + 1;
  const used = prev.phase === 'lobby' ? [] : list(prev.used);
  const candidates = bank.filter(q => !used.includes(q.id));
  const pool = candidates.length ? candidates : bank;
  if (!pool.length) throw new Error('Aucun dilemme disponible.');
  const question = pool[Math.floor(Math.random() * pool.length)];
  const ids = roster(room);
  if (!ids.length) throw new Error('Aucun joueur dans le salon.');
  return resetPhase({mode,total,round,question,used:[...(candidates.length ? used : []),question.id],
    eligible:eligible(ids),order:ids,turnIndex:(round - 1) % ids.length,attempt:0,constraints:[]},'vote',now);
}
export function nextAuthor(s, now) {
  const order = list(s.order);
  if (!order.length) throw new Error('Aucun joueur éligible.');
  const turnIndex = s.attempt === 0 ? s.turnIndex : (s.turnIndex + 1) % order.length;
  return resetPhase({...s,turnIndex,author:order[turnIndex],attempt:s.attempt + 1,
    voteKind:'revote',result:null},'constraint',now);
}
export function addConstraint(s, text, now) {
  return resetPhase({...s,constraints:[...list(s.constraints),{text,author:s.author}],
    voteKind:'revote',result:null},'vote',now);
}
export function voteResult(room, votes) {
  const s = room.state, ids = list(s.order), c = countVotes(votes,ids), scores = {};
  const result = {A:c.A,B:c.B,total:c.total,missing:ids.length-c.total,next:'round',message:''};
  if (s.mode === 'majority') {
    if (!c.majority) result.message = c.total ? 'Égalité : aucun point.' : 'Aucun vote confirmé.';
    else {
      c.valid.filter(v => v.guess === c.majority).forEach(v => scores[v.uid] = 1);
      result.majority = c.majority;
      result.message = 'La majorité a choisi ' + c.majority + '.';
    }
  } else if (c.total !== ids.length) {
    result.message = 'Vote incomplet : manche annulée, aucun point.';
  } else if (s.voteKind !== 'revote') {
    if (!c.majority) result.message = 'Égalité initiale : nouvelle manche.';
    else {
      result.next = 'constraint';
      result.message = 'Option ' + c.majority + ' ciblée : ramenez-la à ' + GOAL(ids.length) + ' vote(s).';
    }
  } else {
    const remaining = c[s.target];
    result.target = s.target; result.remaining = remaining; result.goal = s.goal;
    if (remaining === s.goal) {
      scores[s.author] = 1; result.winner = s.author;
      result.message = 'Objectif atteint !';
    } else if (remaining === 0) result.message = 'Tout le monde a basculé : échec, aucun point.';
    else {
      result.next = 'constraint';
      result.message = 'Objectif non atteint : au joueur suivant.';
    }
  }
  const state = {...s,phase:'result',deadline:0,progress:c.total,result,
    ...(s.mode === 'switch' && s.voteKind !== 'revote' && c.majority && c.total === ids.length
      ? {target:c.majority,goal:GOAL(ids.length)} : {})};
  const players = Object.fromEntries(Object.entries(room.players).map(([id,p]) =>
    [id,{...p,score:(p.score || 0) + (scores[id] || 0)}]));
  return {...room,players,state:{...state,awards:scores}};
}

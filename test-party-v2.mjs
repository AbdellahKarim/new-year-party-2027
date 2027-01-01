import assert from 'node:assert/strict';
import {BANK,getBank} from './party-v2-content.js';
import {prepareRound,advance,continueReview,applyPack,validInput,normalize,confirmed,cardsFor} from './party-v2-engine.js';
import {buildInput,blankDraft,renderV2,renderModeCards} from './party-v2-ui.js';
import {createV2Controller} from './party-v2-bridge.js';
import {readFileSync} from 'node:fs';
const p=['p1','p2','p3','p4','p5','p6','p7','p8','p9'];
const t=Date.now(),start=(mode,total=2)=>prepareRound({mode,order:p,total,now:t,random:()=>0.11,roundId:'abc'+mode,salt:'private123'});
const send=(kind,items)=>Object.fromEntries(Object.entries(items).map(([id,v])=>[id,{kind,...v}]));
// Realtime Database drops empty objects/arrays; emulate the relevant behavior.
function clean(v){
 if(v===null||typeof v!=='object')return v;
 if(Array.isArray(v)){const a=v.map(clean).map(x=>x===undefined?null:x);return a.some(x=>x!==null)?a:undefined}
 const o=Object.fromEntries(Object.entries(v).map(([k,x])=>[k,clean(x)]).filter(([,x])=>x!==undefined&&x!==null));return Object.keys(o).length?o:undefined
}
const step=(pack,inputs)=>advance(clean(pack.state),inputs,clean(pack.secret),t+100);
const total=Object.values(BANK).reduce((sum,v)=>sum+v.length,0);
assert.equal(total,330);assert.equal(new Set(Object.values(BANK).flat().map(q=>q.id)).size,total);
assert.deepEqual(Object.fromEntries(Object.entries(BANK).map(([mode,cards])=>[mode,cards.length])),
 {who:56,impostor:66,author:56,blindrank:42,samebrain:54,price:56});
assert.equal((renderModeCards('who').match(/data-v2-mode=/g)||[]).length,6);
for(const [mode,bank] of Object.entries(BANK)){assert.ok(bank.length>=40);assert.ok(getBank(mode,'fun').every(q=>q.level==='fun'));assert.ok(getBank(mode,'piquant').length>0);if(mode==='blindrank')for(const q of bank){assert.equal(q.items.length,5);assert.equal(new Set(q.items).size,5)}}
let w=start('who');
let wi=send('who',{p1:{choice:'p2',guess:'p2'},p2:{choice:'p2',guess:'p3'},p3:{choice:'p3',guess:'p2'}});
assert.equal(confirmed(w.state,wi,w.secret),3);w=step(w,wi);assert.deepEqual(w.awards,{p1:1,p3:1});
assert.equal(w.state.result.details.winner,'p2');
let wt=step(start('who'),send('who',{p1:{choice:'p1',guess:'p1'},p2:{choice:'p2',guess:'p1'}}));assert.deepEqual(wt.awards,{});
let i=start('impostor');const imp=i.secret.impostor,word=i.secret.q.text;
assert.equal(Object.values(i.cards).filter(x=>x.role==='impostor').length,1);
assert.equal(i.cards[imp].word,undefined);assert.ok(!JSON.stringify(i.state).includes(word));
for(let k=0;k<p.length;k++){const uid=i.state.author;i=step(i,send('clue',{[uid]:{text:'indice '+k}}))}
assert.equal(i.state.kind,'suspect');assert.equal(i.state.clues.length,9);
const civ=p.filter(x=>x!==imp);
let caught=step(i,send('suspect',Object.fromEntries(civ.map(id=>[id,{choice:imp}]))));assert.equal(caught.state.result.details.caught,true);assert.equal(Object.keys(caught.awards).length,8);assert.equal(caught.awards[imp],undefined);
const escape=step(i,send('suspect',{[civ[0]]:{choice:civ[1]},[civ[2]]:{choice:civ[1]}}));assert.deepEqual(escape.awards,{[imp]:1});
let a=start('author');a=step(a,send('answer',{p1:{text:'Un chat invisible'},p2:{text:'Une valise bleue'},p3:{skip:true}}));
assert.equal(a.state.kind,'author_guess');assert.equal(a.secret.queue.length,2);assert.equal(a.state.author,undefined);assert.equal(a.state.queue,undefined);
const author=a.secret.queue[0].uid;const guesser=p.find(id=>id!==author);
a=step(a,send('author_guess',{[author]:{choice:author},[guesser]:{choice:author}}));assert.deepEqual(a.awards,{[guesser]:1});
assert.equal(a.state.result.next,'author_next');a=continueReview(clean(a.state),clean(a.secret),t+200);assert.equal(a.state.answerIndex,1);assert.equal(a.state.kind,'author_guess');
let b=start('blindrank');
for(let j=0;j<5;j++){
 assert.equal(b.state.itemIndex,j);
 assert.equal(b.cards.p1.placements.length,j);
 const valid=send('rank',{p1:{number:5-j},p2:{number:j+1}});
 assert.ok(validInput(b.state,'p1',valid.p1,b.secret));b=step(b,valid);
}
assert.equal(b.state.kind,'best_rank');assert.equal(Object.keys(b.state.boards).length,p.length);
for(const board of Object.values(b.state.boards))assert.deepEqual(board.placements.map(o=>o.rank),[1,2,3,4,5]);
const rb=b.cards.p1.ownBoard;
assert.equal(validInput(b.state,'p1',{kind:'best_rank',choice:rb},b.secret),false);
b=step(b,send('best_rank',{p2:{choice:rb},p3:{choice:rb},p1:{choice:rb}}));assert.deepEqual(b.awards,{p1:1});
let m=start('samebrain');m=step(m,send('match',{p1:{text:'  CAFÉ !'},p2:{text:'cafe'},p3:{text:'thé'}}));assert.deepEqual(m.awards,{p1:1,p2:1});assert.equal(normalize('  CAFÉ !'),'cafe');
let single=step(start('samebrain'),send('match',{p1:{text:'Pomme'},p2:{text:'Poire'}}));assert.deepEqual(single.awards,{});
let price=start('price');assert.equal(price.state.subject,'p1');price=step(price,send('offer',{p1:{number:0}}));assert.equal(price.secret.offer,0);assert.equal(price.state.offer,undefined);assert.equal(price.state.expected.p1,undefined);
price=step(price,send('estimate',{p2:{number:0},p3:{number:100}}));assert.deepEqual(price.awards,{p2:1});
let tiePrice=step(start('price'),send('offer',{p1:{number:50}}));tiePrice=step(tiePrice,send('estimate',{p2:{number:40},p3:{number:60}}));assert.deepEqual(tiePrice.awards,{p2:1,p3:1});
let skipped=step(start('price'),send('offer',{p1:{skip:true}}));assert.equal(skipped.state.phase,'extraResult');assert.deepEqual(skipped.awards,{});
const players=Object.fromEntries(p.map((id,j)=>[id,{name:id,avatar:'🎉',score:0,joined:j}]));
const old=start('who');const win=step(old,wi);let room={info:{host:'p1',capacity:9,open:false,count:9,created:t},players,state:old.state};
room=applyPack(room,win,old.state);assert.equal(room.players.p1.score,1);assert.equal(room.players.p3.score,1);assert.equal(applyPack(room,win,old.state),undefined);
const html=renderV2({room,uid:'p1'});assert.ok(html.includes('+1 point'));assert.ok(html.includes('0 · 0 %'));
assert.throws(()=>buildInput({kind:'offer'},blankDraft()));assert.deepEqual(buildInput({kind:'offer'},{number:'0'}),{kind:'offer',number:0});
const rules=JSON.parse(readFileSync(new URL('./database.rules.json',import.meta.url),'utf8')).rules;
assert.equal(rules['.read'],false);assert.equal(rules['.write'],false);
assert.ok(rules.rooms.$room.extraPrivate.$round.cards.$phase.$uid['.read'].includes('auth.uid == $uid'));
assert.ok(!JSON.stringify(rules).includes('numChildren'));
console.log('OK: 330 cartes, six jeux, secrets, votes, égalités, rotation, rangs, scores idempotents, JSON règles.');
// Mock Firebase with exact paths and transaction guards, no real networking.
const database={rooms:{MOCKROOM:{public:{info:{host:'p1',open:true,count:9,capacity:9,created:t},players,state:{phase:'lobby'}}}}};
const path=key=>key.split('/').filter(Boolean);
const read=key=>path(key).reduce((a,k)=>a?.[k],database)??null;
const write=(key,v)=>{const a=path(key),k=a.pop();const target=a.reduce((o,x)=>o[x]??={},database);if(v===null)delete target[k];else target[k]=clean(v)};
const r=key=>'rooms/MOCKROOM/'+key;
const get=async key=>({val:()=>read(key)});
const set=async(key,v)=>write(key,v);
const update=async(key,vs)=>{for(const [k,v] of Object.entries(vs))write(key+'/'+k,v)};
const runTransaction=async(key,fn)=>{const val=fn(read(key));if(val===undefined)return {committed:false};write(key,val);return {committed:true}};
let now=t,uid='p1';
const ctrl=createV2Controller({r,get,set,update,runTransaction,onValue:()=>()=>{},getRoom:()=>read(r('public')),getUid:()=>uid,now:()=>now});
await assert.rejects(ctrl.start('who',1,'piquant'),/accord/);
for(const id of p)write(r('extraConsent/'+id),true);
await ctrl.start('who',1,'fun');
const live=read(r('public')).state;
assert.ok(read(r('extraPrivate/'+live.roundId+'/steps/'+live.phaseId)));
for(const id of p){uid=id;await ctrl.submit({kind:'who',choice:'p2',guess:'p2'},null)}
uid='p1';await ctrl.tick();assert.equal(read(r('public')).state.phase,'extraResult');
assert.equal(read(r('public')).players.p1.score,1);await ctrl.tick();assert.equal(read(r('public')).players.p1.score,1);
await ctrl.next();assert.equal(read(r('public')).state.phase,'finished');
console.log('OK: bridge simulé, refus Piquant sans consentement, lancement, validation, résultat, classement.');

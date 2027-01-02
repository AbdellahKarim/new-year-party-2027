import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {prepareRound,advance,applyPack,confirmed} from './party-v2-engine.js';

const project='demo-new-year-party-2027';
const roomCode='EMUTEST1';
const ids=['host','player2','player3'];
const now=Date.now();
const rules=readFileSync(new URL('./database.rules.json',import.meta.url),'utf8');
const environment=await initializeTestEnvironment({
 projectId:project,
 database:{host:'127.0.0.1',port:9000,rules}
});

try{
 const contexts=Object.fromEntries([...ids,'outsider'].map(uid=>[uid,environment.authenticatedContext(uid)]));
 const db=Object.fromEntries(Object.entries(contexts).map(([uid,context])=>[uid,context.database()]));
 const players=Object.fromEntries(ids.map((id,index)=>[id,{name:id,avatar:'🎉',score:0,joined:now+index}]));
 const lobby={info:{host:ids[0],capacity:3,open:true,count:3,created:now},players,state:{phase:'lobby'}};

 await assertFails(db.host.ref('rooms/SHORT/public').set(lobby));
 await assertSucceeds(db.host.ref(`rooms/${roomCode}/public`).set(lobby));

 const pack=prepareRound({mode:'who',order:ids,total:1,roundId:'emulator-round',salt:'test-only-secret',now,random:()=>0});
 const privatePayload={
  ['steps/'+pack.state.phaseId]:pack.secret,
  ['cards/'+pack.state.phaseId]:Object.keys(pack.cards||{}).length?pack.cards:null
 };
 const privatePath=`rooms/${roomCode}/extraPrivate/${pack.state.roundId}`;
 await assertSucceeds(db.host.ref(privatePath).update(privatePayload));
 const storedCheckpoint=(await db.host.ref(privatePath).once('value')).val();
 assert.deepEqual(storedCheckpoint,{steps:{[pack.state.phaseId]:pack.secret}},
  'Firebase must preserve the checkpoint and omit the null card path');

 const publicPath=`rooms/${roomCode}/public`;
 const lobbySnapshot=await db.host.ref(publicPath).once('value');
 assert.equal(lobbySnapshot.val().state.phase,'lobby');
 const start=await db.host.ref(publicPath).transaction(
  current=>current?applyPack(current,pack,current.state):undefined,undefined,false);
 assert.equal(start.committed,true,'actual RTDB transaction must publish the initial phase');
 const live=(await db.host.ref(publicPath).once('value')).val();
 assert.equal(live.state.phaseId,pack.state.phaseId);
 assert.equal(live.state.phase,'extra');

 const inputs=Object.fromEntries(ids.slice(0,2).map(id=>[id,{kind:'who',choice:ids[1],guess:ids[1]}]));
 for(const [id,input] of Object.entries(inputs))
  await assertSucceeds(db[id].ref(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}/${id}`).set(input));
 const observed=(await db.host.ref(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}`).once('value')).val()||{};
 assert.equal(confirmed(pack.state,observed,pack.secret),2,'host must count exactly two valid private confirmations');
 assert.deepEqual(ids.filter(id=>!observed[id]),[ids[2]],'the missing player must be identifiable without exposing votes');
 await assertFails(db.player2.ref(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}/${ids[0]}`).once('value'));
 await assertFails(db.outsider.ref(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}/outsider`)
  .set({kind:'who',choice:ids[1],guess:ids[1]}));

 await assertSucceeds(db.player3.ref(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}/${ids[2]}`)
  .set({kind:'who',choice:ids[1],guess:ids[1]}));
 const allInputs=(await db.host.ref(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}`).once('value')).val()||{};
 assert.equal(confirmed(pack.state,allInputs,pack.secret),3);
 assert.deepEqual(Object.keys(allInputs).sort(),[...ids].sort());

 const results=advance(pack.state,allInputs,pack.secret,now+1000);
 const expected=JSON.parse(JSON.stringify(applyPack(live,results,pack.state)));
 const publication=await db.host.ref(publicPath).transaction(
  current=>current?applyPack(current,results,pack.state):undefined,undefined,false);
 assert.equal(publication.committed,true,'actual RTDB transaction must publish results');
 assert.deepEqual(publication.snapshot.val(),expected,
  'result object must survive the Firebase SDK serialization exactly');
 assert.equal(publication.snapshot.val().state.phase,'extraResult');
 assert.equal(publication.snapshot.val().state.result.details.total,3);
 assert.equal(publication.snapshot.val().players[ids[0]].score,1);
 console.log('OK: Firebase SDK transactions enforced database.rules.json for a three-player vote, private reads, rejected outsider, and exact result serialization.');
}finally{
 await environment.cleanup();
}

import assert from 'node:assert/strict';
import {prepareRound,advance,applyPack,confirmed} from './party-v2-engine.js';

const project='demo-new-year-party-2027';
const namespace=project;
const endpoint=process.env.FIREBASE_DATABASE_EMULATOR_URL||'http://127.0.0.1:9000';
const authEndpoint=process.env.FIREBASE_AUTH_EMULATOR_URL||'http://127.0.0.1:9099';
const roomCode='EMUTEST1';
const tokens=new Map();
const now=Date.now();

async function createUser(name){
 const response=await fetch(authEndpoint+'/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key',{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({displayName:name,returnSecureToken:true})
 });
 const value=await response.json();
 assert.equal(response.status,200,'Auth Emulator must issue a test ID token: '+JSON.stringify(value));
 tokens.set(value.localId,value.idToken);
 return value.localId;
}

const ids=await Promise.all(['host','player2','player3'].map(createUser));
const outsiderId=await createUser('outsider');

async function request(path,{uid,method='GET',body,headers={}}={}){
 const url=new URL('/'+path+'.json',endpoint);
 url.searchParams.set('ns',namespace);
 const response=await fetch(url,{method,headers:{...(uid?{Authorization:'Bearer '+tokens.get(uid)}:{}),
  ...(body===undefined?{}:{'Content-Type':'application/json'}),...headers},
  ...(body===undefined?{}:{body:JSON.stringify(body)})});
 const text=await response.text();
 let value=null;
 try{value=text?JSON.parse(text):null}catch{}
 return {response,value};
}

const loadedRules=await request('.settings/rules',{headers:{Authorization:'Bearer owner'}});
assert.equal(loadedRules.response.status,200,'the emulator must expose the loaded rules for the test namespace');
assert.ok(loadedRules.value?.rules?.rooms?.$room?.extraInputs?.$phase?.$uid?.['.write']?.includes('auth.uid == $uid'),
 'the emulator must enforce the repository rules for the test namespace');

async function transaction(path,uid,update){
 for(let attempt=0;attempt<5;attempt++){
  const read=await request(path,{uid,headers:{'X-Firebase-ETag':'true'}});
  assert.equal(read.response.status,200,'emulator transaction read must be allowed');
  const etag=read.response.headers.get('etag');
  assert.ok(etag,'Realtime Database must return an ETag for conditional writes');
  const current=read.value,next=update(current);
  const serialized=JSON.stringify(next);
  assert.equal(JSON.stringify(JSON.parse(serialized)),serialized,'transaction payload must survive exact JSON serialization');
  const write=await request(path,{uid,method:'PUT',body:next,headers:{'If-Match':etag}});
  if(write.response.status===412)continue;
  assert.equal(write.response.status,200,'Realtime Database must commit the conditional transaction: '+JSON.stringify(write.value));
  return next;
 }
 throw Error('Realtime Database transaction did not commit after retries.');
}

const players=Object.fromEntries(ids.map((id,index)=>[id,{name:id,avatar:'🎉',score:0,joined:now+index}]));
const lobby={info:{host:ids[0],capacity:3,open:true,count:3,created:now},players,state:{phase:'lobby'}};
await request('rooms/SHORT/public',{uid:ids[0],method:'PUT',body:lobby});
const invalidRoom=(await request('rooms/SHORT/public',{uid:ids[0]})).value;
assert.equal(invalidRoom,null,'configured room-code rules must reject invalid room paths');
const seed=await request(`rooms/${roomCode}/public`,{uid:ids[0],method:'PUT',body:lobby});
assert.equal(seed.response.status,200,'host must be allowed to create a valid three-player room: '+JSON.stringify(seed.value));

const pack=prepareRound({mode:'who',order:ids,total:1,roundId:'emulator-round',salt:'test-only-secret',now,random:()=>0});
const privatePayload={
 ['steps/'+pack.state.phaseId]:pack.secret,
 ['cards/'+pack.state.phaseId]:Object.keys(pack.cards||{}).length?pack.cards:null
};
assert.equal(JSON.stringify(JSON.parse(JSON.stringify(privatePayload))),JSON.stringify(privatePayload),
 'the exact multi-path checkpoint update must be valid JSON');
const checkpoint=await request(`rooms/${roomCode}/extraPrivate/${pack.state.roundId}`,{uid:ids[0],method:'PATCH',body:privatePayload});
assert.equal(checkpoint.response.status,200,'host checkpoint must pass the actual database rules');
assert.deepEqual(checkpoint.value,{
 steps:{[pack.state.phaseId]:pack.secret},
 cards:{[pack.state.phaseId]:null}
},'Firebase must decode the exact multi-path checkpoint update payload');
const storedCheckpoint=(await request(`rooms/${roomCode}/extraPrivate/${pack.state.roundId}`,{uid:ids[0]})).value;
assert.deepEqual(storedCheckpoint,{steps:{[pack.state.phaseId]:pack.secret}},
 'Firebase must store the checkpoint and omit the null card path');

await transaction(`rooms/${roomCode}/public`,ids[0],current=>applyPack(current,pack,current.state));
const live=(await request(`rooms/${roomCode}/public`,{uid:ids[0]})).value;
assert.equal(live.state.phaseId,pack.state.phaseId);
assert.equal(live.state.phase,'extra');

const inputs=Object.fromEntries(ids.slice(0,2).map(id=>[id,{kind:'who',choice:ids[1],guess:ids[1]}]));
for(const [id,input] of Object.entries(inputs)){
 const submitted=await request(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}/${id}`,{uid:id,method:'PUT',body:input});
 assert.equal(submitted.response.status,200,'eligible player confirmation must pass actual rules');
}
const observed=(await request(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}`,{uid:ids[0]})).value||{};
assert.equal(confirmed(pack.state,observed,pack.secret),2,'host must count exactly two valid private confirmations');
assert.deepEqual(ids.filter(id=>!observed[id]),[ids[2]],'third player must be reported missing without exposing vote values');
const outsider=await request(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}/${outsiderId}`,{
 uid:outsiderId,method:'PUT',body:{kind:'who',choice:ids[1],guess:ids[1]}
});
const outsiderRecord=await request(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}/${outsiderId}`,{uid:ids[0]});
assert.equal(outsiderRecord.value,null,'an authenticated non-member confirmation must be rejected by actual rules: '+JSON.stringify(outsider.value));

const finalVote=await request(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}/${ids[2]}`,{
 uid:ids[2],method:'PUT',body:{kind:'who',choice:ids[1],guess:ids[1]}
});
assert.equal(finalVote.response.status,200,'third eligible confirmation must pass actual rules');
const allInputs=(await request(`rooms/${roomCode}/extraInputs/${pack.state.phaseId}`,{uid:ids[0]})).value||{};
assert.equal(confirmed(pack.state,allInputs,pack.secret),3);
assert.deepEqual(Object.keys(allInputs).sort(),[...ids].sort());

const results=advance(pack.state,allInputs,pack.secret,now+1000);
const published=await transaction(`rooms/${roomCode}/public`,ids[0],current=>applyPack(current,results,pack.state));
const expected=JSON.parse(JSON.stringify(applyPack(live,results,pack.state)));
assert.deepEqual(published,expected,'published result object must preserve the exact engine payload after Firebase JSON serialization');
assert.equal(published.state.phase,'extraResult');
assert.equal(published.state.result.details.total,3);
assert.equal(published.players[ids[0]].score,1);
console.log('OK: Firebase Realtime Database Emulator enforced database.rules.json for a three-player vote, private reads, rejected outsider, and conditional result publication.');

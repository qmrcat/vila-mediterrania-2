import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,editWorld,validateWorld,addBridge,History,middleEntranceAccessible,businessSpaces} from '../js/model.js';
import {createVillageGeometry} from '../js/scene.js';
import {carrerDelMar} from '../js/carrer.js';
import {readVillage,classicSave,copyLibrary} from '../js/saves.js';
import {DESIGN_KEY,newDesign,catalogFile,loadDesigns} from '../js/designs.js';
import {PERSONAL_LANDMARKS,MOD_API_VERSION} from '../js/personal-content.js';
import {neighbourhood} from '../js/neighbourhood.js';
import {TerrainStroke} from '../js/terrain-stroke.js';
import {createEntranceSupport,createEntranceSteps} from '../js/entrance-access.js';
import {residentialEntrance,entranceLayout} from '../js/entrances.js';

const at=(w,x,z)=>w.tiles.find(p=>p.x===x&&p.z===z);
const empty=()=>createWorld('brava','empty');
test('plaça, graons curts, accés a la fleca i terrassa es conserven a les dues costes',()=>{
  const w=carrerDelMar(),before=JSON.stringify(w.tiles);
  assert.equal(w.version,66);assert.equal(MOD_API_VERSION,1);
  assert.equal(at(w,1,-3).kind,'plane');
  assert.equal(businessSpaces(w).get('-1,2').business.name,'Mar i Cel');
  const bakery=at(w,-1,-2);
  assert.equal(bakery.upperBusinesses[0].name,'El Forn');
  assert.ok(middleEntranceAccessible(w,bakery,1,1));
  assert.equal(middleEntranceAccessible(w,bakery,1,3),false);
  for(const z of [-1,0,1]){
    const house=at(w,-1,z),style=residentialEntrance(-1,z,1),u=style?entranceLayout(style).door:0;
    const steps=createEntranceSteps(w)(house,1,u,style?.door==='double'?.54:.46);
    assert.ok(steps?.parts.length>=1&&steps.parts.length<=5);
  }
  w.region='daurada';assert.equal(JSON.stringify(w.tiles),before);
  assert.deepEqual(readVillage(JSON.stringify(w)),w);
  assert.ok(!carrerDelMar('brava',true).tiles.some(t=>t.kind==='house'));
});
test('un tall, mar o una barana impedeixen un portal flotant',()=>{
  const w=empty();editWorld(w,0,0,'house');
  const house=at(w,0,0);
  assert.ok(!createEntranceSupport(w)(house,0));
  editWorld(w,0,1,'cobble');
  assert.ok(createEntranceSupport(w)(house,0));
  editWorld(w,0,1,'terrain-railing',{railingSides:[2]});
  assert.ok(!createEntranceSupport(w)(house,0));
  editWorld(w,0,1,'terrain-railing',{railingMaterial:'none'});
  house.elevation=3;
  assert.ok(!createEntranceSupport(w)(house,0));
  assert.equal(createEntranceSteps(w)(house,0),null);
  assert.ok(!editWorld(w,0,0,'business',{businessTerrace:false}).changed);
});
test('desfer, refer i reconstruir un pis conserva la coberta i la planta superior',()=>{
  const w=empty(),h=new History();
  for(let i=0;i<3;i++)editWorld(w,0,0,'house',{color:i,roof:'attic',roofDirection:3});
  h.push(w);editWorld(w,0,0,'erase',{level:1});
  assert.deepEqual(w.tiles[0].levels,[true,false,true]);
  const full=h.undo(w),gap=h.redo(full);
  assert.deepEqual(full.tiles[0].levels,[true,true,true]);
  assert.deepEqual(gap,w);
  editWorld(gap,0,0,'house',{level:1,color:1});
  assert.deepEqual(gap,full);
});
test('canvis de veïns, ponts i equipaments invaliden també l’altra riba i la planta sencera',()=>{
  const w=empty();for(const x of [0,6,12,13])editWorld(w,x,0,'land');
  const before=neighbourhood(w);
  assert.ok(addBridge(w,{x:0,z:0},{x:6,z:0}).changed);
  const a=neighbourhood(w,before);
  assert.ok(a.dirty.has('7,0')&&a.dirty.has('-1,0')&&!a.dirty.has('12,0'));
  assert.ok(editWorld(w,12,0,'market',{marketDirection:1}).changed);
  const b=neighbourhood(w,a);
  assert.ok(b.dirty.has('14,0')&&!b.dirty.has('0,0'));
  editWorld(w,3,0,'erase');editWorld(w,13,0,'erase');
  const c=neighbourhood(w,b);
  for(const id of ['0,1','6,1','12,0','13,0'])assert.ok(c.dirty.has(id));
});
test('el pinzell no muta en previsualitzar, es pot descartar i només ocupa un pas',()=>{
  const w=empty(),h=new History(),stroke=new TerrainStroke(w,'cobble',{},3);
  stroke.visit({x:0,z:0});stroke.visit({x:3,z:0});stroke.visit({x:0,z:0});
  assert.equal(stroke.changed.size,18);assert.equal(w.tiles.length,0);assert.equal(h.past.length,0);
  const next=stroke.commit(w,h);assert.equal(h.past.length,1);assert.deepEqual(h.undo(next),w);
  assert.deepEqual(h.redo(w),next);
});
test('l’obstacle és la segona cel·la, no canvia el model ni la geometria de les altres cases',()=>{
  const w=empty();editWorld(w,0,0,'land');editWorld(w,1,0,'pine');editWorld(w,6,0,'house');
  const original=structuredClone(w),result=editWorld(w,0,0,'market',{marketDirection:1});
  assert.equal(result.changed,false);assert.deepEqual(result.obstacle,{x:1,z:0});assert.deepEqual(w,original);
  const a=neighbourhood(w),cache=new Map();
  createVillageGeometry(w,{cache,dirty:a.dirty});const far=cache.get('6,0');
  editWorld(w,0,0,'plaza');const b=neighbourhood(w,a);
  const partial=createVillageGeometry(w,{cache,dirty:b.dirty}),all=createVillageGeometry(w);
  assert.equal(cache.get('6,0'),far);
  const matrices=g=>g.children.filter(m=>m.isInstancedMesh).map(m=>[m.instanceMatrix.array,m.instanceColor?.array]);
  assert.deepEqual(matrices(partial),matrices(all));
});
test('el format 65 importa dissenys, colors, negocis, orientacions i referències personals',()=>{
  const w=carrerDelMar();w.version=65;
  editWorld(w,-1,0,'paint-floor',{level:1,color:5});
  const mod=Object.entries(PERSONAL_LANDMARKS).find(([,m])=>m.sizes.includes(1));
  if(mod){editWorld(w,7,0,'land');assert.ok(editWorld(w,7,0,mod[0],{landmarkDirection:3}).changed);}
  editWorld(w,9,0,'land');assert.ok(editWorld(w,9,0,'custom',{customDesign:newDesign(),customDirection:2}).changed);
  const loaded=readVillage(JSON.stringify(w)),h=new History();
  h.push(loaded);editWorld(loaded,0,2,'dirt');
  const edited=h.redo(h.undo(loaded)),roundtrip=readVillage(JSON.stringify(edited));
  assert.equal(roundtrip.version,66);
  assert.deepEqual(roundtrip.customBuildings,w.customBuildings);assert.deepEqual(roundtrip.landmarks,w.landmarks);
  assert.equal(at(roundtrip,-1,0).floorColors[1],5);
  assert.deepEqual(at(roundtrip,-2,2).business,at(w,-2,2).business);
  assert.deepEqual(at(roundtrip,-1,-2).upperBusinesses,at(w,-1,-2).upperBusinesses);
  assert.deepEqual(validateWorld(roundtrip),roundtrip);
});
test('copiar la biblioteca no sobreescriu cap dada existent ni copia credencials',async()=>{
  const w=carrerDelMar(),d=newDesign();
  const data=new Map([['vila-mediterrania:v66',JSON.stringify(w)],['vila-mediterrania:designs:v4',JSON.stringify(catalogFile([d]))],['vila-mediterrania-ai-key-1','prova']]);
  const original=new Map(data);
  const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>{assert.ok(k.startsWith('vila-mediterrania-2:'));data.set(k,v);}};
  assert.deepEqual(readVillage(classicSave(store)),w);assert.equal(await copyLibrary(store),1);
  assert.deepEqual(loadDesigns(store),[d]);assert.ok(data.has(DESIGN_KEY));
  assert.equal(await copyLibrary(store),0);assert.equal(data.size,original.size+1);
  for(const [k,v] of original)assert.equal(data.get(k),v);
});
test('els tipus absents s’identifiquen i no es descarten en silenci',()=>{
  for(const item of [{kind:'arbreAbsent'},{kind:'house',business:{type:'negociAbsent'}}]){
    const w=empty();editWorld(w,0,0,'house');Object.assign(w.tiles[0],item);
    const raw=JSON.stringify(w);assert.throws(()=>readVillage(raw),/Absent/);assert.equal(JSON.stringify(w),raw);
  }
});

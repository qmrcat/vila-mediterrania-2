import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

test('el nucli arrenca i construeix amb els registres de l’API 1 buits',async()=>{
  // Dobles de mòdul només en aquest procés de proves. Cap canvi al disc.
  const hooks=registerHooks({
    load(url,context,next){
      if(url.endsWith('/mods-personals/catalog.js'))return {shortCircuit:true,format:'module',source:
        'export const REQUIRES_MOD_API=1,PERSONAL_LANDMARKS={},PERSONAL_TERRAINS={},PERSONAL_TREES=[],PERSONAL_BUSINESSES={};'};
      if(url.endsWith('/mods-personals/renderers.js'))return {shortCircuit:true,format:'module',source:
        'export const PERSONAL_LANDMARK_RENDERERS={},PERSONAL_TERRAIN_RENDERERS={},PERSONAL_TREE_RENDERERS={},PERSONAL_RETAIL_RENDERERS={};'};
      return next(url,context);
    }
  });
  try{
    const {PERSONAL_LANDMARKS}=await import('../js/personal-content.js');
    assert.deepEqual(Object.keys(PERSONAL_LANDMARKS),[]);
    const {carrerDelMar}=await import('../js/carrer.js');
    const {createVillageGeometry}=await import('../js/scene.js');
    const {editWorld,validateWorld}=await import('../js/model.js');
    const w=carrerDelMar();assert.ok(editWorld(w,6,0,'house').changed);
    assert.ok(createVillageGeometry(validateWorld(w)).children.some(m=>m.isInstancedMesh));
  }finally{hooks.deregister();}
});

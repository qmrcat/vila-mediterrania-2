import {validateWorld,LANDMARK_TYPES,isFirmGround,isTree,BUSINESS_TYPES} from './model.js';
import {loadDesigns,catalogFile,DESIGN_KEY} from './designs.js';

export function readVillage(text){
  const data=JSON.parse(text);
  try{return validateWorld(data);}
  catch(error){
    const missing=new Set();
    function check(id,valid){if(typeof id==='string'&&!valid)missing.add(id);}
    for(const l of Array.isArray(data?.landmarks)?data.landmarks:[])check(l?.type,Object.hasOwn(LANDMARK_TYPES,l?.type));
    const shop=b=>check(b?.type,BUSINESS_TYPES.includes(b?.type));
    for(const t of Array.isArray(data?.tiles)?data.tiles:[]){
      check(t?.kind,isFirmGround(t?.kind)||isTree(t?.kind)||['beach','house','stairs'].includes(t?.kind));
      check(t?.treeGround,isFirmGround(t?.treeGround));
      shop(t?.business);
      if(Array.isArray(t?.upperBusinesses))t.upperBusinesses.forEach(shop);
    }
    for(const b of Array.isArray(data?.customBuildings)?data.customBuildings:[])if(Array.isArray(b?.businesses))b.businesses.forEach(shop);
    if(missing.size)throw new Error('Falten mods o tipus desconeguts: '+[...missing].join(', ')+'. Recupera’ls abans d’obrir la vila.');
    throw error;
  }
}
export function classicSave(storage){
  for(let n=66;n>0;n--){
    const raw=storage.getItem('vila-mediterrania:v'+n);
    if(raw!==null)return raw;
  }
  return null;
}
const oldKey=key=>key.replace('vila-mediterrania-2:','vila-mediterrania:');
const classicDesigns=storage=>({getItem:key=>storage.getItem(oldKey(key))});
export function hasLibrary(storage){
  return [1,2,3,4].some(v=>storage.getItem('vila-mediterrania:designs:v'+v)!==null)||
    ['mods-2','blocks-1','shapes-1'].some(id=>storage.getItem('vila-mediterrania-'+id)!==null);
}
// Cada col·lecció només s’importa si la destinació és buida. No copiem claus d’API.
export async function copyLibrary(storage){
  const mods=await import('../editor-mods/format.js');
  const blocks=await import('../editor-mods/library.js');
  const shapes=await import('../editor-mods/personal-shapes.js');
  const pending=[];
  if(storage.getItem(DESIGN_KEY)===null){
    const designs=loadDesigns(classicDesigns(storage));
    if(designs.length)pending.push([DESIGN_KEY,catalogFile(designs)]);
  }
  for(const [key,validate] of [[mods.STORAGE_KEY,mods.validateMod],[blocks.LIBRARY_KEY,blocks.validateBlock],[shapes.SHAPES_KEY,shapes.validateDraft]]){
    const raw=storage.getItem(key.replace('vila-mediterrania-2:','vila-mediterrania-'));
    if(raw!==null&&storage.getItem(key)===null)pending.push([key,JSON.parse(raw).map(validate)]);
  }
  for(const [key,data] of pending)storage.setItem(key,JSON.stringify(data));
  return pending.length;
}

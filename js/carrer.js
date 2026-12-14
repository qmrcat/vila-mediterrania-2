import {createWorld,validateWorld,editWorld,MAX_FLOORS,MAX_TERRAIN_LEVEL} from './model.js';

// De dalt a baix, cada fila acaba a l’altura on comença la següent.
export function carrerDelMar(region='brava',bare=false,size){
  const world=createWorld(region,'empty',size);
  const shore=[[-3,2],[-4,3],[-5,4],[-5,5],[-5,5],[-5,4],[-5,3],[-4,2],[-4,1],[-3,0]];
  for(let row=0;row<shore.length;row++){
    const z=row-5,[left,right]=shore[row];
    for(let x=left;x<=right;x++){
      const high=Math.min(3,MAX_TERRAIN_LEVEL);
      const elevation=Math.min(high,Math.max(0,1-z));
      const sand=z>=3&&x>=-2||z>=1&&x>=2;
      const edge=x===left||x===right||row===0;
      const kind=sand?'beach':edge?'rocky':z<=-2?'plaza':x===0?'cobble':'land';
      world.tiles.push({x,z,elevation:sand?0:elevation,kind,levels:[],floors:0,color:0,roof:'tile',roofDirection:0,rotation:0,business:null,
        ...(x===0&&z>=2-high&&z<=1?{slopeDirection:2}:{})});
    }
  }
  if(bare){
    for(const t of world.tiles)if(['plaza','cobble'].includes(t.kind))t.kind='land';
    return validateWorld(world);
  }
  // Tres portes a la part alta de les rampes i una botiga a peu de plaça.
  for(const t of world.tiles)if(t.x===-1){
    if(t.z>=-1&&t.z<=1)t.elevation=Math.min(MAX_TERRAIN_LEVEL,t.elevation+1);
    if(t.z===-2&&MAX_TERRAIN_LEVEL>=3)t.elevation=1;
  }
  const put=(x,z,type,options={})=>editWorld(world,x,z,type,options);
  for(const [x,z] of [[-3,-4],[2,-4],[-4,-1],[4,-2],[-3,3]])put(x,z,'pine');
  put(1,-3,'plane');
  for(const [x,z,color,floors,roof='tile'] of [
    [-2,-4,0,2],[-1,-4,1,3],[0,-4,3,2,'flat'],[1,-4,0,2],
    [-2,-2,5,2],[-1,-2,0,3],[-1,-1,2,2],[-1,0,3,3,'flat'],[-1,1,1,2],
    [2,-2,1,2],[2,-1,0,2,'flat'],[2,0,5,1],[-2,2,0,2,'attic']
  ]){
    for(let i=0;i<Math.min(floors,MAX_FLOORS);i++)put(x,z,'house',{color,roof,roofDirection:z===-4?1:0});
  }
  if(MAX_FLOORS>=3&&MAX_TERRAIN_LEVEL>=3)put(-1,-2,'business',{businessFloor:1,businessDirection:1,businessType:'bakery',businessTerrace:false,businessName:'El Forn'});
  put(0,2,'cobble');put(-1,2,'plaza');
  put(-2,2,'business',{businessDirection:1,businessTerrace:true,businessType:'bar',businessName:'Mar i Cel'});
  for(let z=2;z<=5;z++)put(-3,z,'cobble');
  put(-2,5,'plaza');
  return validateWorld(world);
}

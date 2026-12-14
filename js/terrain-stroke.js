import {editWorld,worldLimit,key} from './model.js';

// Fill gaps between pointer samples, visiting each cell once for the whole drag.
function* lineCells(a,b){
  let {x,z}=a;
  const dx=Math.abs(b.x-x),dz=Math.abs(b.z-z),sx=Math.sign(b.x-x),sz=Math.sign(b.z-z);
  let error=dx-dz;
  for(;;){
    yield {x,z};if(x===b.x&&z===b.z)return;
    const twice=2*error;
    if(twice>-dz){error-=dz;x+=sx;}
    if(twice<dx){error+=dx;z+=sz;}
  }
}

export class TerrainStroke{
  constructor(world,kind,options,width=1){
    this.world=structuredClone(world);this.kind=kind;this.options=structuredClone(options);
    this.radius=[1,3,5].includes(width)?(width-1)/2:0;
    this.visited=new Set();this.changed=new Set();this.previous=null;
  }
  visit(point){
    const limit=worldLimit(this.world);
    if(!point){this.previous=null;return false;}
    const size=this.changed.size;
    for(const p of lineCells(this.previous??point,point)){
      for(let dx=-this.radius;dx<=this.radius;dx++)for(let dz=-this.radius;dz<=this.radius;dz++){
        const x=p.x+dx,z=p.z+dz,id=key(x,z);
        if(Math.abs(x)>limit||Math.abs(z)>limit||this.visited.has(id))continue;
        this.visited.add(id);
        const result=editWorld(this.world,x,z,this.kind,this.options);
        if(result.changed)this.changed.add(id);
        else if(result.message)this.message=result.message;
      }
    }
    this.previous={x:point.x,z:point.z};return size!==this.changed.size;
  }
  commit(original,history){
    if(!this.changed.size)return original;
    history.push(original);return this.world;
  }
}

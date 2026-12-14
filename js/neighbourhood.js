import {key,bridgeCells,marketCells,churchCells,townHallCells,landmarkCells,patioCell,businessSpaces} from './model.js';
import {customCells} from './designs.js';

export const footprints={markets:marketCells,churches:churchCells,townHalls:townHallCells,
  bridges:bridgeCells,landmarks:landmarkCells,customBuildings:customCells};
export const cellId=p=>key(p.x,p.z);

// Instantània de valors, també quan el model s’edita in situ. Una ocupació forma
// part de la signatura de totes les seves cel·les, incloent-hi les dues ribes.
export function neighbourhood(world,previous){
  const cells=new Map(),edges=[],sets=[],shore=[];
  for(const t of world.tiles){
    const id=cellId(t);
    cells.set(id,JSON.stringify(t));
    shore.push(id+(t.kind==='beach'?'s':''));
    if(t.patio)sets.push([t,patioCell(t)]);
  }
  for(const [name,getCells] of Object.entries(footprints)){
    for(const obj of world[name]??[]){
      const points=getCells(obj),value=name+JSON.stringify(obj);
      sets.push(points);
      for(const p of points)cells.set(cellId(p),(cells.get(cellId(p))??'')+value);
    }
  }
  for(const [id,t] of businessSpaces(world)){
    cells.set(id,(cells.get(id)??'')+JSON.stringify(t.business)+cellId(t));
    edges.push([id,cellId(t)]);
  }
  for(const points of sets)edges.push(points.map(cellId));
  const style=[world.region,world.gridSize,world.diada].join('/');
  const coastline=world.region+world.gridSize+':'+shore.join(';');
  const changed=new Set();
  for(const [id,value] of cells)if(previous?.style!==style||previous.cells.get(id)!==value)changed.add(id);
  for(const id of previous?.cells.keys()??[])if(!cells.has(id))changed.add(id);
  const links=[...edges,...previous?.edges??[]];
  const dirty=new Set();
  function expand(id){
    const [x,z]=id.split(',').map(Number);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)dirty.add(key(x+i,z+j));
  }
  for(const id of changed)expand(id);
  for(const group of links)if(group.some(id=>dirty.has(id)))for(const id of group)expand(id);
  return {cells,style,coastline,edges,changed,dirty};
}

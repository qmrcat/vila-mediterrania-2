const key='vila-mediterrania-2:cataleg';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const byId=id=>document.getElementById(id);
export function initCatalogue(groups,selectTool){
  const dialog=byId('catalogue'),filter=byId('catalogue-query'),list=byId('catalogue-list'),mode=byId('catalogue-mode');
  const sections=[['terrain-type','Terreny','land'],['tree-species','Arbres','pine'],['monument-type','Monuments'],['business-type','Negocis','house'],['custom-design','Dissenys','custom']];
  let favourites=new Set(),recent=[];
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved?.stars))favourites=new Set(saved.stars);
    if(Array.isArray(saved?.recent))recent=saved.recent;
  }catch{}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify({stars:[...favourites],recent}));}catch{}};
  function remember(id){
    recent=[id,...recent.filter(x=>x!==id)].slice(0,16);save();
  }
  function draw(){
    const items=[];
    for(const group of groups)for(const [id,title] of group.entries){
      items.push({id:'building-type/'+id,title,category:group.name,choose:()=>selectTool(id)});
    }
    for(const [name,category,tool] of sections){
      const select=byId(name);
      for(const option of select.options){
        const value=option.value;
        if(!value)continue;
        items.push({id:name+'/'+value,title:option.text,category,choose(){
          if(tool==='house')byId('house-action').value='business';
          select.value=value;
          select.dispatchEvent(new Event('change',{bubbles:true}));
          if(tool)selectTool(tool);
        }});
      }
    }
    list.replaceChildren();
    if(mode.value==='recent')items.sort((a,b)=>recent.indexOf(a.id)-recent.indexOf(b.id));
    for(const item of items){
      const {id,title,category}=item;
      if(mode.value==='stars'&&!favourites.has(id)||mode.value==='recent'&&!recent.includes(id))continue;
      if(!fold(title+' '+category).includes(fold(filter.value.trim())))continue;
      const row=document.createElement('div'),pick=document.createElement('button'),star=document.createElement('button'),label=document.createElement('small');
      label.textContent=category;pick.append(title,label);
      pick.onclick=()=>{dialog.close();item.choose();remember(id);};
      const sync=()=>{
        star.textContent=favourites.has(id)?'★':'☆';star.setAttribute('aria-pressed',String(favourites.has(id)));
        star.setAttribute('aria-label','Preferit · '+title);
      };
      star.onclick=()=>{
        favourites.has(id)?favourites.delete(id):favourites.add(id);save();sync();
        if(mode.value==='stars')draw();
      };
      sync();row.append(pick,star);list.append(row);
    }
    if(!list.children.length)list.textContent=mode.value==='stars'?'Marca una estrella a Tots per afegir-hi preferits.':'No hi ha cap coincidència.';
  }
  for(const name of ['building-type',...sections.map(entry=>entry[0])]){
    byId(name).addEventListener('change',e=>remember(name+'/'+e.target.value));
  }
  filter.oninput=mode.onchange=draw;
  byId('find-item').onclick=()=>{filter.value='';draw();dialog.showModal();filter.focus();};
}

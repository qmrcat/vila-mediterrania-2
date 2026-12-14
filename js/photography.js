export function setupView(scene,download,toast,closeMenu){
  const $=id=>document.getElementById(id);
  const quality=$('quality'),key='vila-mediterrania-2:quality';
  try{quality.value=localStorage.getItem(key)==='light'?'light':'full';}catch{}
  function apply(){
    const light=quality.value==='light';
    scene.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,light?1:2));
    scene.renderer.shadowMap.enabled=!light;scene.renderer.shadowMap.needsUpdate=true;scene.resize();
  }
  apply();quality.onchange=()=>{apply();try{localStorage.setItem(key,quality.value);}catch{}};
  const controls=$('photo-controls');
  let layers=[];
  function leave(){
    scene.photoMode=false;$('game').classList.remove('photo-mode');controls.hidden=true;
    for(const [layer,visible] of layers)layer.visible=visible;
    $('world').focus();
  }
  $('photo').onclick=()=>{
    closeMenu();scene.endTerrainStroke();scene.clearGhost();
    layers=[scene.cursor,scene.grid,scene.clonePreview,scene.bridgePreview].filter(Boolean).map(layer=>[layer,layer.visible]);
    for(const [layer] of layers)layer.visible=false;
    scene.photoMode=true;$('game').classList.add('photo-mode');controls.hidden=false;$('photo-save').focus();
  };
  $('photo-leave').onclick=leave;
  $('photo-save').onclick=async()=>{
    try{download(await scene.photograph(),'vila-mediterrania-2.png');}
    catch(error){leave();toast(error.message);}
  };
  document.addEventListener('keydown',e=>{
    if(!scene.photoMode)return;
    if(e.key==='Escape')leave();
    if(e.key==='+'||e.key==='=')scene.zoom(.87);
    if(e.key==='-')scene.zoom(1.15);
    if(e.key.startsWith('Arrow')){
      scene.theta+=e.key==='ArrowRight'?.12:e.key==='ArrowLeft'?-.12:0;
      scene.phi=Math.min(1.35,Math.max(.32,scene.phi+(e.key==='ArrowUp'?.08:e.key==='ArrowDown'?-.08:0)));
      scene.updateCamera();
    }
  });
}

import * as THREE from '../vendor/three.module.min.js';

// Distància a la riba en cel·les, amb marge exterior per a l’aigua fonda.
export function coastTexture(world){
  const size=world.gridSize+16,mid=(size-1)/2;
  const pixels=new Uint8Array(size*size);
  for(const {x,z} of world.tiles)pixels[(z+mid)*size+x+mid]=255;
  // Dues passades de distància (cost ortogonal i diagonal).
  for(const sign of [1,-1]){
    for(let i=0;i<pixels.length;i++){
      const n=sign===1?i:pixels.length-1-i;
      pixels[n]=Math.max(pixels[n],(pixels[n-sign]||0)-32,(pixels[n-size*sign]||0)-32,
        (pixels[n-size*sign-1]||0)-45,(pixels[n-size*sign+1]||0)-45);
    }
  }
  const map=new THREE.DataTexture(pixels,size,size,THREE.RedFormat);
  map.minFilter=map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
  return map;
}

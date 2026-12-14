// Comprova dues coses de les formes personals que genera el taller:
//  1. que el codi exportat produeix exactament la mateixa geometria que la
//     previsualització de l'editor,
//  2. que el validador del joc (createPersonalGeometries) l'accepta.
//
// Ús:  node editor-mods/check-formes.mjs
import * as THREE from '../vendor/three.module.min.js';
import { createPersonalGeometries } from '../js/personal-geometries.js';
import { TEMPLATES, defaultParams, geometriesFile, recognizeShape } from './personal-shapes.js';
import { writeFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const cases = [
  { id: 'cubForadat', template: 'resta', params: defaultParams('resta') },
  { id: 'tubPrim', template: 'tub', params: { cares: 24, gruix: .12 } },
  { id: 'tubGruixut', template: 'tub', params: { cares: 8, gruix: .4 } },
  { id: 'migCilindre', template: 'tall', params: defaultParams('tall') },
  { id: 'cubTallatDalt', template: 'tall', params: { forma: 0, costat: 0, queda: .3 } },
  { id: 'migCon', template: 'tall', params: { forma: 1, costat: 5, queda: .5, cares: 8, dalt: 0 } },
  { id: 'cupulaEsfera', template: 'tall', params: { forma: 2, costat: 0, queda: .5, cares: 10 } },
  { id: 'migTub', template: 'tall', params: { forma: 3, costat: 3, queda: .5, cares: 24, gruix: .1 } },
  { id: 'prismaHexagonal', template: 'prisma', params: defaultParams('prisma') },
  { id: 'piramideOctogonal', template: 'prisma', params: { cares: 8, dalt: 0 } },
  { id: 'escalaCurta', template: 'escala', params: { graons: 3 } },
  { id: 'escalaLlarga', template: 'escala', params: { graons: 12 } },
  { id: 'teulaRomana', template: 'teula', params: defaultParams('teula') },
  { id: 'teulaGruixuda', template: 'teula', params: { cares: 6, gruix: .18, estret: 1 } },
];

// El fitxer es prova des d'aquesta carpeta, que és a la mateixa fondària que
// mods-personals: així els imports '../solid-geometry.js' de Resta i Tall
// troben el joc igual que quan el fitxer és al seu lloc.
const file = fileURLToPath(new URL(`.formes-prova-${Date.now()}.mjs`, import.meta.url));
writeFileSync(file, geometriesFile(cases));
let PERSONAL_GEOMETRIES;
try { ({ PERSONAL_GEOMETRIES } = await import(pathToFileURL(file).href)); }
finally { unlinkSync(file); }

let worst = 0;
for (const item of cases) {
  const mine = TEMPLATES[item.template].build(THREE, item.params);
  const theirs = PERSONAL_GEOMETRIES[item.id](THREE);
  const a = mine.getAttribute('position'), b = theirs.getAttribute('position');
  if (a.count !== b.count) throw new Error(`${item.id}: ${a.count} vèrtexs contra ${b.count}`);
  for (let i = 0; i < a.count; i++)
    worst = Math.max(worst,
      Math.abs(a.getX(i) - b.getX(i)), Math.abs(a.getY(i) - b.getY(i)), Math.abs(a.getZ(i) - b.getZ(i)));
  mine.computeBoundingBox();
  const box = mine.boundingBox;
  console.log(`${item.id.padEnd(18)} ${String(a.count).padStart(5)} vèrtexs · `
    + `x ${box.min.x.toFixed(3)}…${box.max.x.toFixed(3)} · `
    + `y ${box.min.y.toFixed(3)}…${box.max.y.toFixed(3)} · `
    + `z ${box.min.z.toFixed(3)}…${box.max.z.toFixed(3)}`);
}
console.log(`\nDiferència màxima entre la previsualització i el codi exportat: ${worst}`);

// El validador del joc, amb les formes oficials com a referència de col·lisions.
const core = { box: new THREE.BoxGeometry(1, 1, 1), sphere: new THREE.SphereGeometry(.5, 10, 6) };
const built = createPersonalGeometries(THREE, core, PERSONAL_GEOMETRIES);
console.log(`createPersonalGeometries n'accepta ${Object.keys(built).length} de ${cases.length}.`);

// El taller ha de poder tornar a obrir el que ha escrit: la marca de dins de
// cada funció instal·lada ha de donar la mateixa plantilla i els mateixos valors.
let lost = 0;
for (const item of cases) {
  const [found] = recognizeShape(PERSONAL_GEOMETRIES[item.id].toString());
  const wanted = JSON.stringify(TEMPLATES[item.template].clean(item.params));
  if (found?.template !== item.template || JSON.stringify(found.params) !== wanted) {
    lost++;
    console.log(`${item.id}: el taller no la reconeix (${JSON.stringify(found)})`);
  }
}
console.log(`Reconegudes per tornar-les al taller: ${cases.length - lost} de ${cases.length}.`);
if (lost) process.exitCode = 1;

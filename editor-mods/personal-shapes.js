// Formes personals (API 1, des de la v91). El joc registra geometries noves a
// mods-personals/geometries.js: funcions síncrones que reben THREE i tornen una
// BufferGeometry nova.
//
// Aquí hi ha unes quantes plantilles paramètriques. Cada plantilla té dues
// cares que han de coincidir sempre: build(), que la construeix perquè la vegis
// a l'editor, i code(), que escriu la funció que enganxaràs al joc. Hi ha una
// prova a check-formes.mjs que compara vèrtex a vèrtex que fan el mateix.
import { num } from './format.js';
import { booleanGeometry } from '../js/solid-geometry.js';

export const SHAPES_KEY = 'vila-mediterrania-2:shapes-1';
export const SHAPE_ID_PATTERN = /^[a-z][A-Za-z0-9]{1,39}$/;

/** Un camp de llista: es desa com el número de l'opció triada. */
const clampPick = (value, count, fallback) => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n >= 0 && n < count ? n : fallback;
};

const clampInt = (value, min, max, fallback) =>
  Math.min(Math.max(Math.round(num(value, fallback)), min), max);
const clampNum = (value, min, max, fallback) =>
  Math.min(Math.max(num(value, fallback), min), max);

// El cos de la teula, escrit dues vegades a posta: una com a text, que és el
// que s'enganxa a geometries.js, i una com a funció, que és la que dibuixa la
// previsualització. check-formes.mjs compara vèrtex a vèrtex que coincideixen.
const TILE_BODY = `    const ends=[[-.5,1],[.5,estret]];
    const point=(end,i,inner)=>{
      const a=Math.PI*i/seg,r=(inner?.5-gruix:.5)*ends[end][1];
      return [Math.cos(a)*r,Math.sin(a)*r,ends[end][0]];
    };
    const quad=(a,b,c,d)=>{pos.push(...a,...b,...c,...a,...c,...d);};
    for(let i=0;i<seg;i++){
      // cara exterior i cara interior
      quad(point(0,i,0),point(0,i+1,0),point(1,i+1,0),point(1,i,0));
      quad(point(0,i,1),point(1,i,1),point(1,i+1,1),point(0,i+1,1));
      // les dues testes
      quad(point(0,i,0),point(0,i,1),point(0,i+1,1),point(0,i+1,0));
      quad(point(1,i,0),point(1,i+1,0),point(1,i+1,1),point(1,i,1));
    }
    // els dos cantells de sota
    quad(point(0,0,0),point(1,0,0),point(1,0,1),point(0,0,1));
    quad(point(0,seg,0),point(0,seg,1),point(1,seg,1),point(1,seg,0));
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geometry.computeVertexNormals();
    return geometry;
`;

function tileGeometry(THREE, seg, gruix, estret) {
  const pos = [];
  const ends = [[-.5, 1], [.5, estret]];
  const point = (end, i, inner) => {
    const a = Math.PI * i / seg, r = (inner ? .5 - gruix : .5) * ends[end][1];
    return [Math.cos(a) * r, Math.sin(a) * r, ends[end][0]];
  };
  const quad = (a, b, c, d) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); };
  for (let i = 0; i < seg; i++) {
    quad(point(0, i, 0), point(0, i + 1, 0), point(1, i + 1, 0), point(1, i, 0));
    quad(point(0, i, 1), point(1, i, 1), point(1, i + 1, 1), point(0, i + 1, 1));
    quad(point(0, i, 0), point(0, i, 1), point(0, i + 1, 1), point(0, i + 1, 0));
    quad(point(1, i, 0), point(1, i + 1, 0), point(1, i + 1, 1), point(1, i, 1));
  }
  quad(point(0, 0, 0), point(1, 0, 0), point(1, 0, 1), point(0, 0, 1));
  quad(point(0, seg, 0), point(0, seg, 1), point(1, seg, 1), point(1, seg, 0));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// El tub, escrit dues vegades com la teula. Té exactament les cares que diu i
// les normals llises, com el cilindre del joc: un cilindre i un tub de les
// mateixes cares, l'un al costat de l'altre, es veuen igual de rodons.
const TUBE_BODY = `    const r=.5-gruix,pos=[],nor=[];
    const at=(i,radius,y)=>{const a=2*Math.PI*i/seg;return [Math.sin(a)*radius,y,Math.cos(a)*radius];};
    const out=(i,sign)=>{const a=2*Math.PI*i/seg;return [Math.sin(a)*sign,0,Math.cos(a)*sign];};
    const quad=(a,b,c,d,na,nb,nc,nd)=>{pos.push(...a,...b,...c,...a,...c,...d);nor.push(...na,...nb,...nc,...na,...nc,...nd);};
    const up=[0,1,0],down=[0,-1,0];
    for(let i=0;i<seg;i++){
      const j=i+1;
      // paret de fora i paret de dins
      quad(at(i,.5,-.5),at(j,.5,-.5),at(j,.5,.5),at(i,.5,.5),out(i,1),out(j,1),out(j,1),out(i,1));
      quad(at(i,r,-.5),at(i,r,.5),at(j,r,.5),at(j,r,-.5),out(i,-1),out(i,-1),out(j,-1),out(j,-1));
      // les dues vores
      quad(at(i,.5,.5),at(j,.5,.5),at(j,r,.5),at(i,r,.5),up,up,up,up);
      quad(at(i,.5,-.5),at(i,r,-.5),at(j,r,-.5),at(j,.5,-.5),down,down,down,down);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
    return geometry;
`;

function tubeGeometry(THREE, seg, gruix) {
  const r = .5 - gruix, pos = [], nor = [];
  const at = (i, radius, y) => { const a = 2 * Math.PI * i / seg; return [Math.sin(a) * radius, y, Math.cos(a) * radius]; };
  const out = (i, sign) => { const a = 2 * Math.PI * i / seg; return [Math.sin(a) * sign, 0, Math.cos(a) * sign]; };
  const quad = (a, b, c, d, na, nb, nc, nd) => {
    pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    nor.push(...na, ...nb, ...nc, ...na, ...nc, ...nd);
  };
  const up = [0, 1, 0], down = [0, -1, 0];
  for (let i = 0; i < seg; i++) {
    const j = i + 1;
    quad(at(i, .5, -.5), at(j, .5, -.5), at(j, .5, .5), at(i, .5, .5), out(i, 1), out(j, 1), out(j, 1), out(i, 1));
    quad(at(i, r, -.5), at(i, r, .5), at(j, r, .5), at(j, r, -.5), out(i, -1), out(i, -1), out(j, -1), out(j, -1));
    quad(at(i, .5, .5), at(j, .5, .5), at(j, r, .5), at(i, r, .5), up, up, up, up);
    quad(at(i, .5, -.5), at(i, r, -.5), at(j, r, -.5), at(j, .5, -.5), down, down, down, down);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return geometry;
}

// El tallador sempre és llarg: així travessa de banda a banda i no deixa cares
// enganxades, que és el que fa petar les restes booleanes.
const CUT_AXES = [
  { label: 'fondària · Z', rotation: [Math.PI / 2, 0, 0], scale: (w, h) => [w, 1, h], at: (x, y) => [x, y, 0] },
  { label: 'amplada · X', rotation: [0, 0, Math.PI / 2], scale: (w, h) => [h, 1, w], at: (x, y) => [0, y, x] },
  { label: 'vertical · Y', rotation: [0, 0, 0], scale: (w, h) => [w, 1, h], at: x => [x, .5, 0] },
];

// Les formes que es poden tallar: el taller les sap escriure com a codi. La
// funció build fa la geometria aquí; code l'escriu per a geometries.js.
const CUT_BASES = [
  {
    label: 'cub',
    build: THREE => new THREE.BoxGeometry(1, 1, 1),
    code: () => 'new THREE.BoxGeometry(1,1,1)',
  },
  {
    label: 'cilindre o prisma',
    build: (THREE, p) => new THREE.CylinderGeometry(.5 * p.dalt, .5, 1, p.cares),
    code: p => `new THREE.CylinderGeometry(${.5 * p.dalt},.5,1,${p.cares})`,
  },
  {
    label: 'esfera',
    build: (THREE, p) => new THREE.SphereGeometry(.5, p.cares, sphereRings(p.cares)),
    code: p => `new THREE.SphereGeometry(.5,${p.cares},${sphereRings(p.cares)})`,
  },
  {
    label: 'tub',
    build: (THREE, p) => tubeGeometry(THREE, p.cares, p.gruix),
    code: p => `(()=>{\n    const seg=${p.cares},gruix=${p.gruix};\n${TUBE_BODY}    })()`,
  },
];
// La del joc és de 10 × 6: les anelles surten de les cares en la mateixa proporció.
const sphereRings = faces => Math.max(2, Math.round(faces * .6));
// L'esfera té moltes més cares que un cilindre: més enllà de 48 el tall passa
// del límit de triangles de les operacions booleanes.
const SPHERE_FACES = 48;

/** Cap on mira la part que es queda: [eix, signe]. Les mateixes direccions de la vista. */
export const CUT_SIDES = [
  { label: 'dalt', axis: 1, sign: 1 },
  { label: 'baix', axis: 1, sign: -1 },
  { label: 'est', axis: 0, sign: 1 },
  { label: 'oest', axis: 0, sign: -1 },
  { label: 'sud', axis: 2, sign: 1 },
  { label: 'nord', axis: 2, sign: -1 },
];

/** On va la caixa que es queda amb un tros de la forma (2 × 2 × 2, prou per tapar-la tota). */
function keeperAt(side, keep) {
  const { axis, sign } = CUT_SIDES[side];
  const plane = sign > 0 ? .5 - keep : keep - .5;
  const position = [0, 0, 0];
  position[axis] = Math.round((plane + sign) * 1e5) / 1e5;
  return position;
}

export const TEMPLATES = {
  resta: {
    name: 'Resta · forat en una forma',
    note: 'Cub o cilindre d’1 × 1 × 1 amb la base a Y=0, foradat de banda a banda. Necessita el joc v97.',
    imports: ["import {booleanGeometry} from '../solid-geometry.js';"],
    fields: [
      { key: 'base', label: 'Forma de base', choices: ['cub', 'cilindre'], value: 0 },
      { key: 'forat', label: 'Forma del forat', choices: ['cub', 'cilindre'], value: 1 },
      { key: 'eix', label: 'Per on travessa', choices: CUT_AXES.map(axis => axis.label), value: 0 },
      { key: 'amplada', label: 'Amplada del forat', min: .05, max: .95, step: .01, value: .5 },
      { key: 'alcada', label: 'Alçada del forat', min: .05, max: .95, step: .01, value: .5 },
      { key: 'centre', label: 'Alçada del centre', min: .05, max: .95, step: .01, value: .5 },
      { key: 'desplacament', label: 'Desplaçament lateral', min: -.45, max: .45, step: .01, value: 0 },
      { key: 'cares', label: 'Cares de les formes rodones', min: 6, max: 64, step: 1, value: 24 },
    ],
    clean: params => ({
      base: clampPick(params.base, 2, 0),
      forat: clampPick(params.forat, 2, 1),
      eix: clampPick(params.eix, CUT_AXES.length, 0),
      amplada: clampNum(params.amplada, .05, .95, .5),
      alcada: clampNum(params.alcada, .05, .95, .5),
      centre: clampNum(params.centre, .05, .95, .5),
      desplacament: clampNum(params.desplacament, -.45, .45, 0),
      cares: clampInt(params.cares, 6, 64, 24),
    }),
    build(THREE, params) {
      const p = this.clean(params);
      const axis = CUT_AXES[p.eix];
      const base = p.base
        ? new THREE.CylinderGeometry(.5, .5, 1, p.cares).translate(0, .5, 0)
        : new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
      const cutter = p.forat
        ? new THREE.CylinderGeometry(.5, .5, 2, p.cares)
        : new THREE.BoxGeometry(1, 2, 1);
      try {
        return booleanGeometry(THREE, 'subtract', base, {
          geometry: cutter,
          rotation: axis.rotation,
          scale: axis.scale(p.amplada, p.alcada),
          position: axis.at(p.desplacament, p.centre),
        });
      } finally { base.dispose(); cutter.dispose(); }
    },
    code(id, params) {
      const p = this.clean(params), axis = CUT_AXES[p.eix];
      const list = values => `[${values.map(value => Math.round(value * 1e5) / 1e5).join(',')}]`;
      const solid = (long, faces) => (long
        ? (p.forat ? `new THREE.CylinderGeometry(.5,.5,2,${faces})` : 'new THREE.BoxGeometry(1,2,1)')
        : (p.base ? `new THREE.CylinderGeometry(.5,.5,1,${faces}).translate(0,.5,0)` : 'new THREE.BoxGeometry(1,1,1).translate(0,.5,0)'));
      return `  // ${p.base ? 'Cilindre' : 'Cub'} d'1 × 1 × 1 amb la base a Y=0, foradat en ${axis.label}.\n` +
        `  // El tallador fa 2 de llarg perquè travessi sense deixar cares enganxades.\n` +
        `  ${id}(THREE){\n` +
        `    const base=${solid(false, p.cares)};\n` +
        `    const forat=${solid(true, p.cares)};\n` +
        `    try{\n` +
        `      return booleanGeometry(THREE,'subtract',base,{geometry:forat,\n` +
        `        rotation:${list(axis.rotation)},scale:${list(axis.scale(p.amplada, p.alcada))},position:${list(axis.at(p.desplacament, p.centre))}});\n` +
        `    }finally{base.dispose();forat.dispose();}\n` +
        `  },`;
    },
  },

  tall: {
    name: 'Tall · un tros d’una forma',
    note: 'Es queda amb una part d’un cub, un cilindre, un con, una esfera o un tub, sense moure-la: '
      + 'la meitat est d’un cilindre continua just on era. Els camps que no són de la forma triada no fan res. Necessita el joc v97.',
    imports: ["import {booleanGeometry} from '../solid-geometry.js';"],
    fields: [
      { key: 'forma', label: 'Forma', choices: CUT_BASES.map(base => base.label), value: 1 },
      { key: 'costat', label: 'Es queda la part de', choices: CUT_SIDES.map(side => side.label), value: 2 },
      { key: 'queda', label: 'Quant en queda (de 0,05 a 0,95)', min: .05, max: .95, step: .05, value: .5 },
      { key: 'cares', label: 'Cares (formes rodones)', min: 3, max: 256, step: 1, value: 32 },
      { key: 'dalt', label: 'Radi superior (cilindre 1, con 0)', min: 0, max: 1, step: .05, value: 1 },
      { key: 'gruix', label: 'Gruix de paret (tub)', min: .02, max: .45, step: .005, value: .12 },
    ],
    clean(params) {
      const forma = clampPick(params.forma, CUT_BASES.length, 1);
      return {
        forma,
        costat: clampPick(params.costat, CUT_SIDES.length, 2),
        queda: Math.round(clampNum(params.queda, .05, .95, .5) * 1000) / 1000,
        cares: clampInt(params.cares, 3, forma === 2 ? SPHERE_FACES : 256, 32),
        dalt: clampNum(params.dalt, 0, 1, 1),
        gruix: clampNum(params.gruix, .02, .45, .12),
      };
    },
    build(THREE, params) {
      const p = this.clean(params);
      const base = CUT_BASES[p.forma].build(THREE, p), keeper = new THREE.BoxGeometry(2, 2, 2);
      try {
        return booleanGeometry(THREE, 'intersect', base, { geometry: keeper, position: keeperAt(p.costat, p.queda) });
      } finally { base.dispose(); keeper.dispose(); }
    },
    code(id, params) {
      const p = this.clean(params);
      return `  // ${CUT_BASES[p.forma].label[0].toUpperCase()}${CUT_BASES[p.forma].label.slice(1)} d'1 × 1 × 1, centrat: `
        + `se'n queda ${Math.round(p.queda * 100)} % per la banda ${CUT_SIDES[p.costat].label}, al mateix lloc.\n` +
        `  ${id}(THREE){\n` +
        `    const base=${CUT_BASES[p.forma].code(p)};\n` +
        `    const queda=new THREE.BoxGeometry(2,2,2);\n` +
        `    try{\n` +
        `      return booleanGeometry(THREE,'intersect',base,{geometry:queda,position:[${keeperAt(p.costat, p.queda).join(',')}]});\n` +
        `    }finally{base.dispose();queda.dispose();}\n` +
        `  },`;
    },
  },

  tub: {
    name: 'Tub · cilindre buit',
    note: 'Diàmetre exterior 1, alçada 1 i centrat, com el cilindre del joc: si canvies una peça cylinder per aquest tub, no es mou. '
      + 'El gruix es compta sobre el diàmetre 1 i creix amb sx i sz; a la peça seleccionada, el camp Paret el posa en mides reals.',
    fields: [
      { key: 'cares', label: 'Cares', min: 6, max: 256, step: 1, value: 32 },
      { key: 'gruix', label: 'Gruix de paret', min: .02, max: .45, step: .005, value: .12 },
    ],
    clean: params => ({
      cares: clampInt(params.cares, 6, 256, 32),
      gruix: clampNum(params.gruix, .02, .45, .12),
    }),
    build(THREE, params) {
      const { cares, gruix } = this.clean(params);
      return tubeGeometry(THREE, cares, gruix);
    },
    code(id, params) {
      const { cares, gruix } = this.clean(params);
      return `  // Tub de ${cares} cares, paret de ${gruix}. Diàmetre 1, alçada 1, centrat.\n` +
        `  ${id}(THREE){\n` +
        `    const seg=${cares},gruix=${gruix};\n` +
        `${TUBE_BODY}` +
        `  },`;
    },
  },

  prisma: {
    name: 'Prisma · piràmide de N cares',
    note: 'Amb el radi superior a 0 surt una piràmide; a 1, un prisma recte.',
    fields: [
      { key: 'cares', label: 'Cares', min: 3, max: 256, step: 1, value: 6 },
      { key: 'dalt', label: 'Radi superior', min: 0, max: 1, step: .05, value: 1 },
    ],
    clean: params => ({
      cares: clampInt(params.cares, 3, 256, 6),
      dalt: clampNum(params.dalt, 0, 1, 1),
    }),
    build(THREE, params) {
      const { cares, dalt } = this.clean(params);
      return new THREE.CylinderGeometry(.5 * dalt, .5, 1, cares, 1, false);
    },
    code(id, params) {
      const { cares, dalt } = this.clean(params);
      return `  // Prisma de ${cares} cares amb el radi superior al ${Math.round(dalt * 100)} %.\n` +
        `  ${id}(THREE){\n` +
        `    return new THREE.CylinderGeometry(${.5 * dalt},.5,1,${cares},1,false);\n` +
        `  },`;
    },
  },

  teula: {
    name: 'Teula romana · corba',
    note: 'Amplada 1 en X, llargada 1 en Z, alçada 0,5 en Y i base a Y=0. L’extrem estret mira a +Z.',
    fields: [
      { key: 'cares', label: 'Cares de l’arc', min: 4, max: 24, step: 1, value: 10 },
      { key: 'gruix', label: 'Gruix', min: .04, max: .2, step: .01, value: .1 },
      { key: 'estret', label: 'Estretiment', min: .6, max: 1, step: .02, value: .84 },
    ],
    clean: params => ({
      cares: clampInt(params.cares, 4, 24, 10),
      gruix: clampNum(params.gruix, .04, .2, .1),
      estret: clampNum(params.estret, .6, 1, .84),
    }),
    build(THREE, params) {
      const { cares, gruix, estret } = this.clean(params);
      return tileGeometry(THREE, cares, gruix, estret);
    },
    code(id, params) {
      const { cares, gruix, estret } = this.clean(params);
      return `  // Teula romana de ${cares} cares, gruix ${gruix}, extrem estret al ${Math.round(estret * 100)} %.\n` +
        `  // Amplada 1 en X, llargada 1 en Z, alçada .5 en Y, base a Y=0.\n` +
        `  ${id}(THREE){\n` +
        `    const seg=${cares},gruix=${gruix},estret=${estret},pos=[];\n` +
        `${TILE_BODY}` +
        `  },`;
    },
  },

  escala: {
    name: 'Escala · graons',
    note: 'Puja cap a +X dins d’un cub d’1 × 1 × 1. L’amplada va per sz.',
    fields: [{ key: 'graons', label: 'Graons', min: 2, max: 24, step: 1, value: 4 }],
    clean: params => ({ graons: clampInt(params.graons, 2, 24, 4) }),
    build(THREE, params) {
      const { graons } = this.clean(params);
      const shape = new THREE.Shape();
      shape.moveTo(-.5, -.5);
      for (let i = 1; i <= graons; i++) {
        const y = -.5 + i / graons;
        shape.lineTo(-.5 + (i - 1) / graons, y);
        shape.lineTo(-.5 + i / graons, y);
      }
      shape.lineTo(.5, -.5);
      shape.closePath();
      return new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5);
    },
    code(id, params) {
      const { graons } = this.clean(params);
      return `  // Escala de ${graons} graons dins d'un cub unitat, pujant cap a +X.\n` +
        `  ${id}(THREE){\n` +
        `    const steps=${graons},shape=new THREE.Shape();\n` +
        `    shape.moveTo(-.5,-.5);\n` +
        `    for(let i=1;i<=steps;i++){\n` +
        `      const y=-.5+i/steps;\n` +
        `      shape.lineTo(-.5+(i-1)/steps,y);\n` +
        `      shape.lineTo(-.5+i/steps,y);\n` +
        `    }\n` +
        `    shape.lineTo(.5,-.5);shape.closePath();\n` +
        `    return new THREE.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}).translate(0,0,-.5);\n` +
        `  },`;
    },
  },
};

export const defaultParams = template =>
  Object.fromEntries(TEMPLATES[template].fields.map(field => [field.key, field.value]));

/** Si no tens cap forma pròpia, el taller arrenca amb la teula. */
export const starterDrafts = () => [
  { id: 'teulaRomana', template: 'teula', params: defaultParams('teula') },
].map(validateDraft);

export function validateDraft(input) {
  if (!input || typeof input !== 'object') throw new Error('Això no és una forma personal.');
  const id = String(input.id ?? '');
  if (!SHAPE_ID_PATTERN.test(id)) throw new Error('El nom de la forma ha de començar per minúscula, tenir entre 2 i 40 caràcters i només lletres i xifres.');
  if (!Object.hasOwn(TEMPLATES, input.template)) throw new Error(`La plantilla «${input.template}» no existeix.`);
  const draft = { id, template: input.template, params: TEMPLATES[input.template].clean(input.params ?? {}) };
  // edits: és una forma que ja és al joc i que ara es retoca al taller.
  if (input.edits === true) draft.edits = true;
  return draft;
}

export function loadDrafts(storage) {
  try {
    const raw = storage.getItem(SHAPES_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.map(validateDraft) : [];
  } catch { return []; }
}

export const saveDrafts = (storage, drafts) =>
  storage.setItem(SHAPES_KEY, JSON.stringify(drafts.map(validateDraft)));

// Cada bloc porta dins de la funció una marca amb la plantilla i els valors.
// Ha d'anar a dins, i no al comentari de sobre, perquè el taller la llegeix
// amb toString() de la funció instal·lada: així pot tornar a obrir la forma
// encara que la tinguis en un altre fitxer.
const MARK = '// taller: ';

/** El bloc d'una forma, a punt per enganxar dins de PERSONAL_GEOMETRIES. */
export function shapeCode(draft) {
  const template = TEMPLATES[draft.template], params = template.clean(draft.params);
  const header = `  ${draft.id}(THREE){\n`;
  return template.code(draft.id, params)
    .replace(header, `${header}    ${MARK}${draft.template} ${JSON.stringify(params)}\n`);
}

/** Els imports que necessita el bloc: Resta i Tall fan servir les booleanes del joc. */
export const shapeImports = draft => TEMPLATES[draft.template].imports ?? [];

const decimal = value => Math.round(Number(value) * 1e6) / 1e6;

// Com es reconeix una forma instal·lada. Primer la marca; després, el codi que
// escrivien les versions anteriors del taller, que no en duien. Cada candidat
// s'ha de verificar dibuixant-lo, perquè el codi es pot haver retocat a mà.
const RECOGNIZERS = [
  source => {
    const found = source.match(/\/\/ taller: ([a-z]+) (\{[^\n]*\})/);
    if (!found || !Object.hasOwn(TEMPLATES, found[1])) return null;
    try { return { template: found[1], params: JSON.parse(found[2]) }; } catch { return null; }
  },
  source => {
    const found = source.match(/const seg=(\d+),gruix=([\d.]+),estret=([\d.]+),pos=\[\]/);
    return found && { template: 'teula', params: { cares: +found[1], gruix: +found[2], estret: +found[3] } };
  },
  source => {
    const found = source.match(/const steps=(\d+),shape=new THREE\.Shape\(\)/);
    return found && { template: 'escala', params: { graons: +found[1] } };
  },
  source => {
    const found = source.match(/return new THREE\.CylinderGeometry\(([\d.]+),\.5,1,(\d+),1,false\)/);
    return found && { template: 'prisma', params: { cares: +found[2], dalt: decimal(found[1] / .5) } };
  },
  source => {
    if (source.includes('booleanGeometry')) return null;
    const found = source.match(/const seg=(\d+),gruix=([\d.]+);/);
    return found && { template: 'tub', params: { cares: +found[1], gruix: +found[2] } };
  },
  // El tub d'abans de la v100 era una extrusió: amb curveSegments N feia 2N cares.
  source => {
    const found = source.match(/hole\.absarc\(0,0,([\d.]+),0,Math\.PI\*2,true\)[\s\S]*curveSegments:(\d+)/);
    return found && { template: 'tub', params: { cares: 2 * found[2], gruix: decimal(.5 - found[1]) } };
  },
];

/** Les plantilles que podrien haver escrit aquest codi, de la més fiable a la menys. */
export function recognizeShape(source) {
  return RECOGNIZERS.map(recognize => recognize(String(source)))
    .filter(Boolean)
    .map(found => ({ template: found.template, params: TEMPLATES[found.template].clean(found.params) }));
}

/** El fitxer mods-personals/geometries.js sencer. */
export function geometriesFile(drafts) {
  const body = drafts.map(shapeCode).join('\n');
  // Les plantilles que criden ajudants del joc s'emporten el seu import.
  const imports = [...new Set(drafts.flatMap(shapeImports))];
  return `/**\n * Formes personals: id: (THREE) => BufferGeometry.\n` +
    ` * Es creen una sola vegada i es comparteixen entre totes les instàncies.\n` +
    ` * No cridis dispose() ni modifiquis la geometria des dels renderitzadors.\n */\n` +
    (imports.length ? `${imports.join('\n')}\n\n` : '') +
    `export const PERSONAL_GEOMETRIES={\n${body}\n};\n`;
}

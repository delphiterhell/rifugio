// Rifugio Mulaz - test ambientale v0.5: distribuzione geologica delle rocce.
// Classi: affioramenti tabulari (2-5 m) lungo le testate degli strati, massi caduti (0,5-2 m) fermati dove il pendio si addolcisce,
// massi al piede dei ghiaioni (selezione per gravita'), pietre (10-50 cm) vicino a massi, affioramenti e sentiero.
// Ghiaia e pietrisco restano nel materiale del terreno (maschere), non in geometria.
// Nessun asset nuovo: rocce generate qui, colorate con la stessa texture di roccia del terreno (proiezione triplanare).
// Coordinate: metri, origine nel rifugio; x = est, y = alto, z = sud.
import * as THREE from 'three';

// Tracciati calcolati sul terreno LiDAR con una ricerca a pendenza limitata (pendenza media 25-28%,
// 95% del percorso sotto il 40% su tratti di 4 m), poi addolciti e resi irregolari.
// A: dalla valle a sud-est fino al fronte del rifugio; raccordo ai gradini; CB: dal fronte verso le falde a nord-ovest.
const SENTIERI = [
  [[60,140],[61.8,139.2],[63,137.7],[61.4,136.5],[59.6,135.6],[57.6,135.1],[55.7,134.3],[54.1,133.2],[52.4,132.1],[50.8,130.9],[51,129.1],[52.7,128.2],[54.4,127.2],[56.1,126],[57.8,125],[59.6,124.1],[61,122.8],[60.2,121.6],[58.7,120.2],[59.6,118.6],[61.2,117.5],[63,116.5],[64.8,115.6],[65.3,113.5],[63.3,112.7],[62.7,110.9],[62.6,109.5],[60.8,108.6],[58.9,108.3],[57,108.2],[55.2,107.2],[53.4,106.3],[51.9,105.2],[50.9,103.5],[50.1,101.6],[48.9,100],[48.5,97.9],[50.3,96.6],[52.2,96.1],[54.2,95.9],[56.2,95.7],[58.2,95.3],[60,94.5],[61.7,93.3],[63.3,92.1],[64.7,90.7],[65.5,88.9],[66.4,87],[67.8,85.6],[69.1,84],[70,82.3],[70.8,80.4],[71.6,78.5],[70.3,76.7],[68.5,75.9],[68,74],[69.1,72.5],[68.1,71.1],[66.4,69.8],[66.9,67.7],[68.2,66.2],[69.7,64.7],[70.1,62.7],[70.1,60.7],[69.6,58.7],[68.7,56.9],[69.3,55],[71,54],[71.9,52.5],[70.8,50.9],[69.9,49.1],[69.4,47.2],[68,45.6],[66.1,44.8],[64.2,44.1],[62.4,43.2],[60.7,42.2],[59.1,40.9],[58.1,39.1],[57.5,37.1],[56.8,35.3],[55.6,33.6],[54.7,32],[55.8,30.4],[54.8,28.5],[53.1,27.3],[51.6,26.1],[49.9,25],[48.4,23.6],[48.9,21.5],[49.5,19.7],[49.2,17.6],[47.8,16],[46.1,14.9],[44.6,13.7],[43.3,12.2],[42.1,10.6],[41.6,8.9],[40,9.1],[38.1,9.4],[37.8,7.4],[37.7,5.4],[37.1,3.4],[35.2,2.5],[34,2.9],[34,0.9],[32.6,1.3],[31.5,0.9],[29.6,1.9],[28,0.9],[26.7,2.3],[25.7,4],[24.3,5.3],[23.3,3.8],[22.5,2],[21.5,0.6],[19.7,1.4],[18.7,-0.4],[17.3,-0.3],[16.6,1.6],[15.5,3.3],[14.3,4.8],[13.2,6.5],[11.9,8],[10.4,9.3],[8.6,9.7],[6.7,10.1],[4.9,10.9],[3,11.6],[2,12]],
  // breve raccordo dal sentiero ai gradini della terrazza (angolo anteriore sinistro, ~(-1, 2, 5))
  [[-3.6,12.2],[-3.3,10.8],[-2.9,9.4],[-2.6,7.8]],
  [[2,12],[0,12.2],[-2,12.3],[-4,11.9],[-5.9,11.4],[-7.8,10.8],[-9.3,9.5],[-10.4,7.9],[-11.6,6.4],[-12.5,4.5],[-12.7,2.5],[-12.5,0.5],[-12.4,-1.5],[-12.1,-3.5],[-12.9,-4.5],[-14.7,-5.4],[-16.5,-6.2],[-18.5,-6.7],[-20.2,-7.8],[-21.8,-8.9],[-23.6,-9.8],[-25.4,-10.7],[-27.1,-11.8],[-28.8,-12.9],[-30.7,-13.5],[-32.6,-14.1],[-34.4,-15.1],[-36,-16.4],[-37.3,-17.9],[-38.4,-19.5],[-39.7,-21],[-41.4,-22.1],[-43,-23.2],[-44.4,-24.6],[-45.7,-26.2],[-47.3,-27.4],[-49,-28.5],[-50.4,-30],[-51.6,-31.5],[-53.1,-32.9],[-54.6,-34.3],[-55.7,-35.9],[-56.9,-37.5],[-58.5,-38.8],[-60,-40.1],[-61.4,-41.6],[-62.9,-42.9],[-64.7,-43.8],[-66.4,-44.8],[-67.8,-46.3],[-68.9,-47.9],[-69.9,-49.7],[-70.6,-51.6],[-71.2,-53.5],[-72.3,-55.2],[-73.5,-56.8],[-74.1,-58.8],[-74.5,-60.7],[-75.5,-62.4],[-76.5,-64.1],[-77.1,-66.1],[-77.6,-68],[-77.9,-69.9],[-78,-71.9],[-78.6,-73.9],[-79.5,-75.7],[-80.2,-77.6],[-80.3,-79.6],[-80.1,-81.6],[-79.4,-83.5],[-78.7,-85.3],[-78,-87.2],[-79.9,-87.5],[-81.5,-86.8],[-81.9,-88.4],[-81.9,-90.4],[-83,-91.5],[-84.8,-90.4],[-86.4,-91.5],[-86.2,-93.5],[-86,-95.5],[-86.2,-97.4],[-88.1,-97],[-90.1,-96.3],[-91.5,-95.1],[-92.9,-95.8],[-93.6,-97.6],[-93.2,-99.6],[-92.5,-101.5],[-91.8,-103.4],[-90.7,-105.1],[-89.8,-107],[-91.6,-107.4],[-93.4,-106.6],[-94.7,-107.8],[-96.7,-107],[-98.1,-107.2],[-98.3,-109],[-99.5,-108.4],[-100.1,-110.1],[-100.3,-112.1],[-100.8,-113.3],[-102.8,-112.9],[-104.6,-112.1],[-106.3,-111],[-108.1,-110.1],[-109.9,-109.3],[-111.4,-107.9],[-112.4,-106.2],[-113.4,-104.6],[-114.6,-102.9],[-115.5,-101.1],[-117,-102],[-117.6,-103.9],[-118.4,-105.8],[-119.6,-107.4],[-120.7,-109.1],[-121.5,-111],[-122.1,-112.9],[-121.9,-115],[-120.9,-116.8],[-119.7,-118.4],[-118.7,-120.1],[-117.9,-122],[-116.9,-123.7],[-116.2,-125.8],[-118.3,-126.1],[-119.7,-127],[-118.8,-128.9],[-117.5,-130.5],[-116.3,-132.1],[-114.9,-133.5],[-113.4,-134.9],[-112.3,-136.6],[-111.4,-138.4],[-110.1,-139.9],[-110,-140]],
];
// area di dettaglio (sentiero, pietre, maschera fine) e area estesa (affioramenti, massi, ghiaioni): il settore visto dalla homepage
const ZONA = { x0: -150, x1: 48, z0: -150, z1: 34 };
const ZONA_EST = { x0: -280, x1: 60, z0: -290, z1: 40 };
const MASCHERA = { x0: -152, z0: -152, lx: 224, lz: 304 };              // maschera fine (sentiero compreso)
const MASCHERA_EST = { x0: -284, z0: -294, lx: 356, lz: 446 };          // maschera estesa, 1 px per metro
const RIFUGIO = { x: 16, z: 14 };                                        // semi-ingombro del rifugio piu' margine

// ---------- utilita' ----------
function rng(seme) { return () => { seme |= 0; seme = (seme + 0x6D2B79F5) | 0; let t = Math.imul(seme ^ (seme >>> 15), 1 | seme); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function rumore2(seme) {
  const r = rng(seme), P = new Float32Array(512);
  for (let i = 0; i < 512; i++) P[i] = r();
  const hs = (i, j) => P[((i * 73856093) ^ (j * 19349663)) & 511];
  const f = t => t * t * (3 - 2 * t);
  return (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = f(x - i), v = f(z - j);
    return (hs(i, j) * (1 - u) + hs(i + 1, j) * u) * (1 - v) + (hs(i, j + 1) * (1 - u) + hs(i + 1, j + 1) * u) * v; };
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// griglia regolare di quote (vertici di un terreno esportato da Blender a passo costante)
function griglia(mesh) {
  const p = mesh.geometry.attributes.position;
  mesh.geometry.computeBoundingBox();
  const b = mesh.geometry.boundingBox;
  let passo = Infinity;                                                   // passo: minima distanza tra x diverse
  const xs = new Set(); for (let i = 0; i < Math.min(p.count, 4000); i++) xs.add(Math.round(p.getX(i) * 10));
  const ord = [...xs].sort((a, b) => a - b); for (let i = 1; i < ord.length; i++) passo = Math.min(passo, (ord[i] - ord[i - 1]) / 10);
  passo = Math.round(passo);
  const nx = Math.round((b.max.x - b.min.x) / passo) + 1, nz = Math.round((b.max.z - b.min.z) / passo) + 1;
  const H = new Float32Array(nx * nz).fill(NaN);
  for (let i = 0; i < p.count; i++) H[Math.round((p.getZ(i) - b.min.z) / passo) * nx + Math.round((p.getX(i) - b.min.x) / passo)] = p.getY(i);
  return { H, nx, nz, x0: b.min.x, z0: b.min.z, passo };
}
function bilineare(g, x, z) {
  const fx = (x - g.x0) / g.passo, fz = (z - g.z0) / g.passo;
  const i = Math.min(g.nx - 2, Math.max(0, Math.floor(fx))), j = Math.min(g.nz - 2, Math.max(0, Math.floor(fz)));
  const u = Math.min(1, Math.max(0, fx - i)), v = Math.min(1, Math.max(0, fz - j)), k = j * g.nx + i, H = g.H;
  return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + g.nx] * (1 - u) + H[k + g.nx + 1] * u) * v;
}
// quota: terreno vicino (2 m) entro +-151 m, poi terreno lontano (8 m)
function campoAltezze(vicino, lontano) {
  const gv = griglia(vicino), gl = lontano ? griglia(lontano) : null;
  const h = (x, z) => {
    if (!gl || (Math.abs(x) <= 151 && Math.abs(z) <= 151)) return bilineare(gv, x, z);
    const y = bilineare(gl, x, z); return Number.isNaN(y) ? bilineare(gv, x, z) : y;
  };
  const normale = (x, z, out = new THREE.Vector3()) => {
    const e = Math.abs(x) <= 150 && Math.abs(z) <= 150 ? 1 : 4;
    return out.set(h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)).normalize();
  };
  const _n = new THREE.Vector3();
  const pendenza = (x, z) => Math.acos(normale(x, z, _n).y) * 180 / Math.PI;
  // rilievo locale: quanto il punto sporge rispetto alla media a 8 m (positivo = dosso, spigolo, testata di strato)
  const rilievo = (x, z) => { let s = 0; for (let a = 0; a < 8; a++) { const t = a * 0.785; s += h(x + 8 * Math.cos(t), z + 8 * Math.sin(t)); } return h(x, z) - s / 8; };
  return { h, normale, pendenza, rilievo };
}

function chaikin(p) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } q.push(p[p.length - 1]); return q; }
function distanzaSentiero(segmenti, x, z) {
  let d = Infinity;
  for (const [ax, az, bx, bz] of segmenti) {
    if (Math.abs(ax - x) > 40 && Math.abs(bx - x) > 40) continue;
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const ex = ax + dx * t - x, ez = az + dz * t - z, e = ex * ex + ez * ez;
    if (e < d) d = e;
  }
  return Math.sqrt(d);
}

// ---------- geometrie delle rocce: icosaedro deformato e spaccato da piani ----------
// tabulare: tetto piano e fianchi quasi verticali (banchi di dolomia); spigoloso: blocco di frana a facce irregolari
function geometriaRoccia(r, { dettaglio, tagli, tabulare }) {
  const g = new THREE.IcosahedronGeometry(1, dettaglio);
  g.deleteAttribute('uv');                                              // colore in proiezione triplanare: niente UV
  const p = g.attributes.position, v = new THREE.Vector3();
  const onde = Array.from({ length: 4 }, () => [new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(1.5 + r() * 2.5), r() * 6.28]);
  const piani = [];
  if (tabulare) {
    piani.push([new THREE.Vector3((r() - 0.5) * 0.15, 1, (r() - 0.5) * 0.15).normalize(), 0.38 + r() * 0.12]);   // tetto
    for (let k = 0; k < tagli; k++) { const a = (k / tagli) * 6.283 + (r() - 0.5) * 0.9; piani.push([new THREE.Vector3(Math.cos(a), (r() - 0.5) * 0.25, Math.sin(a)).normalize(), 0.62 + r() * 0.25]); }
  } else {
    for (let k = 0; k < tagli; k++) piani.push([new THREE.Vector3(r() - 0.5, (r() - 0.5) * 1.4, r() - 0.5).normalize(), 0.5 + r() * 0.32]);
  }
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let s = 1; for (const [k, f] of onde) s += Math.sin(v.dot(k) + f) * (tabulare ? 0.05 : 0.07);
    v.multiplyScalar(s);
    for (const [n, d] of piani) { const e = v.dot(n); if (e > d) v.addScaledVector(n, d - e); }
    if (v.y < -0.45) v.y = -0.45 + (v.y + 0.45) * 0.25;                // base appiattita
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();                                             // vertici non condivisi: facce piatte
  g.computeBoundingSphere();
  return g;
}

// materiale delle rocce: stessa texture e tinta del terreno, in proiezione triplanare (scala del mondo, non dell'oggetto),
// striature verticali sui fianchi, tetti appena piu' chiari, base sporcata dal colore del ghiaione, rugosita' variabile
// cengia = true: geometria in coordinate del mondo con l'attributo aBase (1 al piede, 0 sul ciglio) al posto della quota locale
function materialeRoccia(mt, media, cengia = false) {
  const m = new THREE.MeshStandardMaterial({ name: cengia ? 'roccia_cenge' : 'roccia_ambiente', color: cengia ? 0xc8c8c4 : 0xffffff, roughness: 0.9, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uRMap = { value: mt.map }; sh.uniforms.uRMedia = { value: media }; sh.uniforms.uRTinta = { value: mt.color };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRW; varying vec3 vRN; varying float vRY;' + (cengia ? '\nattribute float aBase;' : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
vec4 rw = vec4(transformed, 1.0);
#ifdef USE_BATCHING
  rw = batchingMatrix * rw;
#endif
#ifdef USE_INSTANCING
  rw = instanceMatrix * rw;
#endif
vRW = (modelMatrix * rw).xyz; vRN = normalize(inverseTransformDirection(transformedNormal, viewMatrix));
${cengia ? 'vRY = mix(0.5, -0.45, aBase);' : 'vRY = position.y;'}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRW; varying vec3 vRN; varying float vRY;\nuniform sampler2D uRMap; uniform float uRMedia; uniform vec3 uRTinta;\nfloat rLum = 1.0;')
      .replace('#include <map_fragment>', `
{
  vec3 n = normalize(vRN), bl = pow(abs(n), vec3(4.0)); bl /= dot(bl, vec3(1.0));
  const float S = 1.0 / 20.0;                                          // come il terreno: una ripetizione ogni 20 m
  vec3 t = texture2D(uRMap, vRW.zy * S).rgb * bl.x + texture2D(uRMap, vRW.xz * S).rgb * bl.y + texture2D(uRMap, vRW.xy * S).rgb * bl.z;
  rLum = dot(t, vec3(0.3333)) / uRMedia;
  float strie = dot(texture2D(uRMap, vec2((vRW.x + vRW.z) * 0.11, vRW.y * 0.012)).rgb, vec3(0.3333)) / uRMedia;
  vec3 c = t * uRTinta;
  c *= mix(1.0, mix(0.8, 1.1, clamp(strie * 0.5, 0.0, 1.0)), (1.0 - bl.y) * 0.7);   // striature sui fianchi
  c *= mix(1.0, 1.07, smoothstep(0.65, 0.95, n.y));                                // tetti dilavati, un po' piu' chiari
  float base = 1.0 - smoothstep(-0.45, -0.05, vRY);
  c = mix(c, vec3(dot(c, vec3(0.3333))) * vec3(1.05, 1.03, 0.99) * 1.18, base * 0.45);   // base sporcata dal ghiaione
  diffuseColor.rgb *= c;
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(0.97 - 0.12 * rLum, 0.78, 0.97);');
  };
  m.customProgramCacheKey = () => cengia ? 'roccia_cenge_v05' : 'roccia_ambiente_v05';
  return m;
}

// ---------- funzione principale ----------
export function creaAmbiente({ scene, terreno, terrenoLontano, mobile, vedute: punti = [] }) {
  const t0 = performance.now(), tempi = {};
  const segna = nome => { tempi[nome] = Math.round(performance.now() - t0); };
  const vedute = punti.map(({ p, t, campo }) => { const dx = t.x - p.x, dz = t.z - p.z, l = Math.sqrt(dx * dx + dz * dz); return { p, dx: dx / l, dz: dz / l, mezzoCampo: campo / 2 + 4 }; });
  const { h, normale, pendenza, rilievo } = campoAltezze(terreno, terrenoLontano);
  const r = rng(20261110);
  const ammasso = rumore2(11), ammasso2 = rumore2(29), ondulazione = rumore2(5), gruppiAff = rumore2(47);
  segna('quote');

  const sentieri = SENTIERI.map(chaikin);
  const segmenti = [];
  for (const p of sentieri) for (let i = 0; i < p.length - 1; i++) segmenti.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]]);
  const nellaZona = (x, z) => x > ZONA.x0 && x < ZONA.x1 && z > ZONA.z0 && z < ZONA.z1;
  const nelRifugio = (x, z, m = 0) => Math.abs(x) < RIFUGIO.x + m && Math.abs(z) < RIFUGIO.z + m;

  // ---------- analisi su griglia di 4 m nell'area estesa ----------
  const Z = ZONA_EST, passo = 4, nx = Math.round((Z.x1 - Z.x0) / passo), nz = Math.round((Z.z1 - Z.z0) / passo), est = 9;
  const PX = nx + 2 * est, PZ = nz + 2 * est, PEND = new Float32Array(PX * PZ), QUOTA = new Float32Array(PX * PZ);
  for (let j = 0; j < PZ; j++) for (let i = 0; i < PX; i++) {
    const x = Z.x0 + (i - est + 0.5) * passo, z = Z.z0 + (j - est + 0.5) * passo;
    PEND[j * PX + i] = pendenza(x, z); QUOTA[j * PX + i] = h(x, z);
  }
  // vicinanza di pareti a monte: ogni cella ripida irradia verso le celle piu' basse entro 36 m
  const parete = new Float32Array(nx * nz), pareti = [];
  const offI = [], offJ = [], offP = [];
  for (let dj = -est; dj <= est; dj++) for (let di = -est; di <= est; di++) { const d = Math.sqrt(di * di + dj * dj); if (d <= est) { offI.push(di); offJ.push(dj); offP.push(1 - d / est); } }
  for (let cj = 0; cj < PZ; cj++) for (let ci = 0; ci < PX; ci++) {
    const kc = cj * PX + ci; if (PEND[kc] <= 41) continue;
    pareti.push([Z.x0 + (ci - est + 0.5) * passo, Z.z0 + (cj - est + 0.5) * passo]);
    const qc = QUOTA[kc] - 4;
    for (let o = 0; o < offI.length; o++) {
      const i = ci + offI[o] - est, j = cj + offJ[o] - est;
      if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
      const kz = j * nx + i;
      if (qc > QUOTA[(j + est) * PX + i + est] && offP[o] > parete[kz]) parete[kz] = offP[o];
    }
  }
  segna('pareti');
  // visibilita' dalla homepage e dalla vista di esplorazione (linea di vista sul terreno; celle di 8 m, campioni ogni 4 m)
  const visto = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j += 2) for (let i = 0; i < nx; i += 2) {
    const x = Z.x0 + (i + 1) * passo, z = Z.z0 + (j + 1) * passo, y = h(x, z) + 1;
    for (const v of vedute) {
      const dx = x - v.p.x, dz = z - v.p.z, L = Math.sqrt(dx * dx + dz * dz);
      if (Math.abs(Math.atan2(dx * v.dz - dz * v.dx, dx * v.dx + dz * v.dz)) * 57.3 > v.mezzoCampo) continue;
      const n = Math.ceil(L / 4); let libero = true;
      for (let s = 1; s < n && libero; s++) { const k = s / n; if (h(v.p.x + dx * k, v.p.z + dz * k) > v.p.y + (y - v.p.y) * k + 0.2) libero = false; }
      if (libero) { for (let b = 0; b < 4; b++) { const ii = i + (b & 1), jj = j + (b >> 1); if (ii < nx && jj < nz) visto[jj * nx + ii] = 1; } break; }
    }
  }
  segna('visibilita');
  const cella = (x, z) => { const i = Math.floor((x - Z.x0) / passo), j = Math.floor((z - Z.z0) / passo); return (i >= 0 && j >= 0 && i < nx && j < nz) ? j * nx + i : -1; };
  const vista = (x, z) => { const k = cella(x, z); return k >= 0 && visto[k] ? 1 : 0; };
  const pareteA = (x, z) => { const k = cella(x, z); return k >= 0 ? parete[k] : 0; };
  const falda = (x, z) => { const s = pendenza(x, z); return smooth(22, 29, s) * (1 - smooth(40, 46, s)) * pareteA(x, z); };

  // ---------- posizionamento ----------
  const occupati = [];                                                  // rocce gia' piazzate (per evitare compenetrazioni)
  const libero = (x, z, raggio, fattore = 0.85) => { for (const o of occupati) { const dx = o.x - x, dz = o.z - z, m = (o.r + raggio) * fattore; if (dx * dx + dz * dz < m * m) return false; } return true; };
  const dentroEst = (x, z) => x > Z.x0 && x < Z.x1 && z > Z.z0 && z < Z.z1;
  const _g = new THREE.Vector3();
  const discesa = (x, z) => { normale(x, z, _g); const l = Math.hypot(_g.x, _g.z) || 1; return [_g.x / l, _g.z / l]; };
  const vicinoRifugio = (x, z) => x * x + z * z < 3600;                 // entro 60 m: rocce basse (orbita della camera)

  // 1a. cenge: testate di strato che affiorano lungo le curve di livello sui dossi e sugli spigoli (rilievo positivo).
  //     Ogni cengia e' un gradino continuo e irregolare (6-26 m): il ciglio sporge, la parete scende verso valle, il tetto si
  //     raccorda al pendio a monte. Tutte le cenge sono un'unica geometria (una chiamata di disegno).
  const cenge = [];
  const MAX_CENGE = mobile ? 26 : 42;
  for (let tentativo = 0; tentativo < 30000 && cenge.length < MAX_CENGE; tentativo++) {
    const x = Z.x0 + r() * (Z.x1 - Z.x0), z = Z.z0 + r() * (Z.z1 - Z.z0);
    if (x * x + z * z < 1600) continue;                                  // niente cenge a ridosso del rifugio (entro 40 m)
    const s = pendenza(x, z); if (s < 10 || s > 42) continue;
    const p = smooth(0.15, 1.1, rilievo(x, z)) * smooth(0.3, 0.7, gruppiAff(x / 45, z / 45)) * (vista(x, z) ? 1 : 0.15);
    if (r() > p) continue;
    const Lt = 6 + 20 * Math.pow(r(), 1.5), hmax = (x * x + z * z < 3600 ? 0.5 + r() * 0.3 : 0.7 + 1.6 * Math.pow(r(), 1.3));
    // percorso lungo la curva di livello in entrambe le direzioni dal seme, con una leggera deriva
    const punti = [[x, z]];
    for (const dir of [1, -1]) {
      let px = x, pz = z, deriva = 0, lung = 0;
      while (lung < Lt / 2) {
        const [gx, gz] = discesa(px, pz); deriva += (r() - 0.5) * 0.18; deriva *= 0.9;
        const tx = -gz * Math.cos(deriva) + gx * Math.sin(deriva), tz = gx * Math.cos(deriva) + gz * Math.sin(deriva);
        px += tx * 1.5 * dir; pz += tz * 1.5 * dir; lung += 1.5;
        const sl = pendenza(px, pz);
        if (!dentroEst(px, pz) || px * px + pz * pz < 1600 || sl > 46 || sl < 6 || distanzaSentiero(segmenti, px, pz) < 2.2) break;
        if (dir > 0) punti.push([px, pz]); else punti.unshift([px, pz]);
      }
    }
    if (punti.length < 4) continue;
    if (!punti.every(([px, pz]) => libero(px, pz, 1.2, 1))) continue;
    for (const [px, pz] of punti) occupati.push({ x: px, z: pz, r: 1.2 });
    cenge.push({ punti, hmax, fase: r() * 100 });
  }
  // 1b. affioramenti isolati (2-5 m): pochi dossi di roccia piu' sepolti, inclinati con il pendio
  const affioramenti = [];
  const MAX_AFF = mobile ? 18 : 30;
  for (let tentativo = 0; tentativo < 20000 && affioramenti.length < MAX_AFF; tentativo++) {
    const x = Z.x0 + r() * (Z.x1 - Z.x0), z = Z.z0 + r() * (Z.z1 - Z.z0);
    if (nelRifugio(x, z, 2)) continue;
    const s = pendenza(x, z); if (s < 4 || s > 38) continue;
    const p = smooth(0.3, 1.5, rilievo(x, z)) * smooth(0.35, 0.75, gruppiAff(x / 45 + 7, z / 45)) * (vista(x, z) ? 1 : 0.15);
    if (r() > p) continue;
    const L = 2 + 3 * Math.pow(r(), 1.3), W = L * (0.5 + r() * 0.35);
    let H = L * (0.3 + r() * 0.25); if (vicinoRifugio(x, z)) H = Math.min(H, 0.9);
    if (distanzaSentiero(segmenti, x, z) < L * 0.5 + 1.2 || !libero(x, z, L * 0.5)) continue;
    const [gx, gz] = discesa(x, z);
    affioramenti.push({ x, z, sx: L / 2, sy: H / 0.9, sz: W / 2, yaw: Math.atan2(-gz, gx) + (r() - 0.5) * 0.6, inclina: 0.6, affonda: 0.45 * H });
    occupati.push({ x, z, r: L * 0.5 });
  }
  segna('affioramenti');

  // 2. massi caduti: partono dalle pareti, rotolano lungo la massima pendenza e si fermano dove il pendio si addolcisce
  //    (i piu' grandi arrivano piu' lontano); poi massi sui coni di detrito, piu' grandi verso il piede (selezione per gravita')
  const massi = [];
  const MAX_FRANA = mobile ? 52 : 86, MAX_CONO = mobile ? 26 : 44;
  for (let tentativo = 0; tentativo < 9000 && massi.length < MAX_FRANA && pareti.length; tentativo++) {
    const [cx, cz] = pareti[Math.floor(r() * pareti.length)];
    let x = cx + (r() - 0.5) * 4, z = cz + (r() - 0.5) * 4;
    const raggio = 0.25 + 0.75 * Math.pow(r(), 1.8);
    const arresto = 31 - raggio * 11 + (r() - 0.5) * 6;
    let percorso = 0, fermo = false, deriva = (r() - 0.5) * 0.6;
    for (let s = 0; s < 80; s++) {
      const [dx, dz] = discesa(x, z), c = Math.cos(deriva), si = Math.sin(deriva);
      x += (dx * c - dz * si) * 2; z += (dx * si + dz * c) * 2; percorso += 2; deriva += (r() - 0.5) * 0.25;
      if (percorso > 10 && pendenza(x, z) < arresto) { fermo = true; break; }
    }
    if (!fermo || !dentroEst(x, z) || nelRifugio(x, z) || r() > (vista(x, z) ? 1 : 0.25)) continue;
    const rr = vicinoRifugio(x, z) ? Math.min(raggio, 0.5) : raggio;
    if (rr < 0.45 && x * x + z * z > 22500) continue;                     // oltre 150 m i massi piccoli sarebbero solo puntini
    if (distanzaSentiero(segmenti, x, z) < rr + 1.0 || !libero(x, z, rr)) continue;
    massi.push({ x, z, r: rr }); occupati.push({ x, z, r: rr });
  }
  for (let tentativo = 0; tentativo < 20000 && massi.length < MAX_FRANA + MAX_CONO; tentativo++) {
    const x = Z.x0 + r() * (Z.x1 - Z.x0), z = Z.z0 + r() * (Z.z1 - Z.z0);
    const f = falda(x, z); if (f < 0.15 || nelRifugio(x, z)) continue;
    if (r() > f * smooth(0.4, 0.75, ammasso(x / 20, z / 20)) * (vista(x, z) ? 1 : 0.25)) continue;
    let rr = 0.25 + 0.6 * (1 - pareteA(x, z)) * (0.4 + 0.6 * r());   // piccoli in alto sul cono, grandi al piede
    if (vicinoRifugio(x, z)) rr = Math.min(rr, 0.5);
    if (rr < 0.45 && x * x + z * z > 22500) continue;
    if (distanzaSentiero(segmenti, x, z) < rr + 1.0 || !libero(x, z, rr)) continue;
    massi.push({ x, z, r: rr }); occupati.push({ x, z, r: rr });
  }
  segna('massi');

  // 3. pietre 10-50 cm: ai piedi di affioramenti e massi (a valle), lungo i bordi del sentiero; solo entro ~130 m (oltre non si vedono)
  const MAX_PIETRE = mobile ? 520 : 1150;
  const pietre = [];
  const pietra = (x, z, s) => {
    if (pietre.length >= MAX_PIETRE || x * x + z * z > 17000 || nelRifugio(x, z, -2) || !dentroEst(x, z)) return;
    if (distanzaSentiero(segmenti, x, z) < 0.5) return;
    for (const o of occupati) { const dx = o.x - x, dz = o.z - z; if (dx * dx + dz * dz < o.r * o.r * 0.7) return; }
    pietre.push({ x, z, r: s });
  };
  const cornice = (x, z, raggio, quante) => {
    const [gx, gz] = discesa(x, z), b = Math.atan2(gz, gx);
    for (let i = 0; i < quante; i++) { const a = r() < 0.75 ? b + (r() - 0.5) * 2.2 : r() * 6.283, d = raggio * (1.0 + r() * 1.3); pietra(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.05 + Math.pow(r(), 1.6) * 0.2); }
  };
  for (const a of affioramenti) cornice(a.x, a.z, a.sx, 3 + Math.round(r() * 6));
  for (const c of cenge) for (const [px, pz] of c.punti) if (r() < 0.3) { const [gx, gz] = discesa(px, pz); cornice(px + gx * 1.3, pz + gz * 1.3, 0.5, 2 + Math.floor(r() * 3)); }
  for (const m of massi) cornice(m.x, m.z, m.r, 1 + Math.round(m.r * 6 * r()));
  for (const p of sentieri) for (let i = 1; i < p.length; i++) {
    const [x, z] = p[i], vicino = x * x + z * z < 3600;
    if (r() > (vicino ? 0.6 : 0.3)) continue;
    const [ax, az] = p[i - 1], l = Math.hypot(x - ax, z - az) || 1;
    for (let k = 0, q = 1 + Math.floor(r() * (vicino ? 3 : 2)); k < q; k++) {
      const lato = r() < 0.5 ? -1 : 1, o = 0.65 + r() * 0.6;
      pietra(x - (z - az) / l * o * lato + (r() - 0.5) * 0.6, z + (x - ax) / l * o * lato + (r() - 0.5) * 0.6, 0.05 + Math.pow(r(), 1.5) * 0.17);
    }
  }
  segna('pietre');

  // ---------- geometria: un BatchedMesh per affioramenti e massi (una chiamata di disegno), InstancedMesh per le pietre ----------
  const mt = terreno.material;
  let media = 0.2;                                                       // luminanza media della texture, per normalizzare
  try {
    const c2 = document.createElement('canvas'); c2.width = c2.height = 32; const x2 = c2.getContext('2d');
    x2.drawImage(mt.map.image, 0, 0, 32, 32); const d = x2.getImageData(0, 0, 32, 32).data; let s = 0;
    const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    for (let i = 0; i < d.length; i += 4) s += (lin(d[i]) + lin(d[i + 1]) + lin(d[i + 2])) / 3;
    media = s / (d.length / 4);
  } catch { /* resta il valore indicativo */ }
  const matRoccia = materialeRoccia(mt, media);
  const rg = rng(4242);
  const geoAff = [0, 1, 2].map(i => geometriaRoccia(rg, { dettaglio: 2, tagli: 5 + i, tabulare: true }));
  const geoMassi = [0, 1, 2].map(i => geometriaRoccia(rg, { dettaglio: 1, tagli: 5 + i, tabulare: false }));
  const geoPietre = [0, 1].map(i => geometriaRoccia(rg, { dettaglio: 0, tagli: 3 + i, tabulare: false }));
  const gruppo = new THREE.Group(); gruppo.name = 'ambiente_test';
  const su = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), qy = new THREE.Quaternion(), M = new THREE.Matrix4(), S = new THREE.Vector3(), P = new THREE.Vector3(), N = new THREE.Vector3(), col = new THREE.Color();
  const trasforma = (e, inclina, yaw) => {
    normale(e.x, e.z, N); N.lerp(su, 1 - inclina).normalize();
    q.setFromUnitVectors(su, N).multiply(qy.setFromAxisAngle(su, yaw));
    P.set(e.x, h(e.x, e.z) - e.affonda + 0.45 * S.y, e.z);
    return M.compose(P, q, S);
  };
  // tono per istanza, un po' piu' scuro del terreno: le rocce si integrano invece di risaltare
  const tono = () => { const l = 0.6 + r() * 0.16; return col.setRGB(l * (0.98 + r() * 0.05), l, l * (0.96 + r() * 0.05)); };

  const totVert = [...geoAff, ...geoMassi].reduce((a, g) => a + g.attributes.position.count, 0);
  const lotto = new THREE.BatchedMesh(affioramenti.length + massi.length, totVert, totVert, matRoccia);
  lotto.name = 'rocce_lotto';
  const idAff = geoAff.map(g => lotto.addGeometry(g)), idMassi = geoMassi.map(g => lotto.addGeometry(g));
  let triAggiunti = 0;
  for (const a of affioramenti) {
    const v = Math.floor(r() * 3), id = lotto.addInstance(idAff[v]);
    S.set(a.sx, a.sy, a.sz);
    lotto.setMatrixAt(id, trasforma(a, a.inclina, a.yaw)); lotto.setColorAt(id, tono());
    triAggiunti += geoAff[v].attributes.position.count / 3;
  }
  for (const m of massi) {
    const v = Math.floor(r() * 3), id = lotto.addInstance(idMassi[v]);
    S.set(m.r * (0.85 + r() * 0.4), m.r * (0.7 + r() * 0.4), m.r * (0.8 + r() * 0.4));
    m.affonda = 0.22 * S.y;
    lotto.setMatrixAt(id, trasforma(m, 0.5, r() * 6.283)); lotto.setColorAt(id, tono());
    triAggiunti += geoMassi[v].attributes.position.count / 3;
  }
  lotto.castShadow = true; lotto.receiveShadow = true;
  lotto.perObjectFrustumCulled = true; lotto.sortObjects = false;
  gruppo.add(lotto);

  // cenge: sezioni trasversali lungo la curva di livello (a monte nel pendio, ciglio, parete spezzata, piede a valle)
  const piedi = [];                                                      // piede di ogni sezione, per le maschere
  if (cenge.length) {
    const pos = [], base = [];
    const tri = (a, b, c, ba, bb, bc, ox, oy, oz) => {                   // orienta il triangolo verso l'esterno indicato
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      if ((uy * vz - uz * vy) * ox + (uz * vx - ux * vz) * oy + (ux * vy - uy * vx) * oz < 0) { [b, c] = [c, b]; [bb, bc] = [bc, bb]; }
      pos.push(...a, ...b, ...c); base.push(ba, bb, bc);
    };
    for (const c of cenge) {
      const n = c.punti.length, sez = [];
      for (let i = 0; i < n; i++) {
        const [x, z] = c.punti[i], [gx, gz] = discesa(x, z), u = i / (n - 1);
        // ciglio frastagliato: altezza variabile sezione per sezione, ogni tanto quasi a filo del pendio (interruzioni naturali)
        let alt = c.hmax * Math.pow(Math.sin(Math.PI * u), 0.5) * (0.45 + 0.55 * ondulazione(i * 0.55 + c.fase, 2.2)) * (0.6 + 0.8 * r());
        if (r() < 0.15) alt *= 0.2;
        const j1 = r(), j2 = r(), y0 = h(x, z);
        const dC = 0.9 + j2 * 0.7, dB2 = 0.3 + j2 * 0.4, dB = (r() - 0.3) * 0.7;
        sez.push({
          A: [x - gx * 1.0, h(x - gx * 1.0, z - gz * 1.0) - 0.08, z - gz * 1.0],
          B: [x + gx * dB, y0 + alt, z + gz * dB],
          B2: [x + gx * dB2, Math.max(h(x + gx * dB2, z + gz * dB2), y0 + alt * (0.3 + j1 * 0.3)), z + gz * dB2],
          C: [x + gx * dC, h(x + gx * dC, z + gz * dC) - 0.12, z + gz * dC], gx, gz, alt,
        });
      }
      for (let i = 0; i < n - 1; i++) {
        const s = sez[i], t = sez[i + 1], ox = (s.gx + t.gx) / 2, oz = (s.gz + t.gz) / 2;
        tri(s.A, t.A, s.B, 0.6, 0.6, 0, 0, 1, 0); tri(s.B, t.A, t.B, 0, 0.6, 0, 0, 1, 0);
        tri(s.B, t.B, s.B2, 0, 0, 0.35, ox, 0.2, oz); tri(s.B2, t.B, t.B2, 0.35, 0, 0.35, ox, 0.2, oz);
        tri(s.B2, t.B2, s.C, 0.35, 0.35, 1, ox, 0.1, oz); tri(s.C, t.B2, t.C, 1, 0.35, 1, ox, 0.1, oz);
      }
      for (const s of sez) piedi.push({ x: s.C[0], z: s.C[2], alt: s.alt });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aBase', new THREE.Float32BufferAttribute(base, 1));
    g.computeVertexNormals(); g.computeBoundingSphere();
    const mc = new THREE.Mesh(g, materialeRoccia(mt, media, true)); mc.name = 'cenge';
    mc.castShadow = true; mc.receiveShadow = true;
    gruppo.add(mc);
    triAggiunti += pos.length / 9;
  }
  const perVariante = geoPietre.map(() => []);
  pietre.forEach((e, i) => perVariante[i % geoPietre.length].push(e));
  geoPietre.forEach((g, vi) => {
    const lista = perVariante[vi]; if (!lista.length) return;
    const im = new THREE.InstancedMesh(g, matRoccia, lista.length); im.name = 'pietre_' + vi;
    lista.forEach((e, i) => {
      S.set(e.r * (0.8 + r() * 0.45), e.r * (0.6 + r() * 0.4), e.r * (0.8 + r() * 0.4)); e.affonda = 0.3 * S.y;
      im.setMatrixAt(i, trasforma(e, 0.85, r() * 6.283)); im.setColorAt(i, tono());
    });
    triAggiunti += lista.length * g.attributes.position.count / 3;
    im.castShadow = false; im.receiveShadow = true; im.computeBoundingSphere();
    gruppo.add(im);
  });
  scene.add(gruppo);
  segna('mesh');

  // ---------- maschere del terreno ----------
  // fine (6 px/m, 3 su smartphone): R sentiero, G ghiaione, B pietrisco (al centro dei massi anche ombra di contatto)
  // estesa (1 px/m): R ombra di contatto delle rocce grandi, G coni detritici, B pietrisco attorno alle rocce
  function tela(est, pxm, disegna) {
    const W = Math.round(est.lx * pxm), H = Math.round(est.lz * pxm);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighten';
    const px = (x, z) => [(x - est.x0) * pxm, (z - est.z0) * pxm];
    const colore = (c, v) => c === 0 ? `rgb(${v},0,0)` : c === 1 ? `rgb(0,${v},0)` : `rgb(0,0,${v})`;
    const macchia = (c, x, z, raggio, forza) => {
      const [a, b] = px(x, z), R = Math.max(1, raggio * pxm), v = Math.round(255 * Math.min(1, forza));
      const gr = ctx.createRadialGradient(a, b, 0, a, b, R); gr.addColorStop(0, colore(c, v)); gr.addColorStop(1, '#000');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(a, b, R, 0, 6.283); ctx.fill();
    };
    disegna({ ctx, px, colore, macchia, pxm });
    const dati = new Uint8Array(ctx.getImageData(0, 0, W, H).data.buffer);
    cv.width = cv.height = 1;
    const t = new THREE.DataTexture(dati, W, H, THREE.RGBAFormat);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return { t, W, H };
  }
  const fine = tela(MASCHERA, mobile ? 3 : 6, ({ ctx, px, colore, macchia, pxm }) => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const p of sentieri) {
      const lung = []; for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dz = p[i][1] - p[i - 1][1]; lung.push(Math.sqrt(dx * dx + dz * dz)); }
      const L = lung.reduce((a, b) => a + b, 0); let s = 0;
      for (let i = 1; i < p.length; i++) {
        s += lung[i - 1];
        const fade = p === sentieri[0] ? Math.min(1, s / 12) : p === sentieri[1] ? 1 : Math.min(1, (L - s) / 12);
        // intensita' variabile: dove scende, nello shader affiora la roccia (traccia discontinua)
        const w = 0.7 + 0.55 * ondulazione(s / 9, 0.5), v = Math.round(255 * Math.max(0.15, fade) * (0.5 + 0.5 * smooth(0.2, 0.7, ondulazione(s / 3.2, 3.5))));
        ctx.strokeStyle = colore(0, v); ctx.lineWidth = w * pxm;
        ctx.beginPath(); ctx.moveTo(...px(...p[i - 1])); ctx.lineTo(...px(...p[i])); ctx.stroke();
      }
    }
    for (const m of massi) if (nellaZona(m.x, m.z)) macchia(2, m.x, m.z, m.r * 2.6 + 0.6, 1.0);
    for (const a of affioramenti) if (nellaZona(a.x, a.z)) macchia(2, a.x, a.z, a.sx * 1.5 + 0.8, 0.7);
    for (const p of piedi) if (nellaZona(p.x, p.z)) macchia(2, p.x, p.z, 1.6, 0.55);
  });
  const estesa = tela(MASCHERA_EST, 1, ({ macchia }) => {
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {         // coni detritici sotto le pareti, a lingue separate
      const x = Z.x0 + (i + 0.5) * passo, z = Z.z0 + (j + 0.5) * passo;
      const f = smooth(0.12, 0.5, falda(x, z)) * smooth(0.42, 0.78, ammasso2(x / 14 + 3, z / 18));
      if (f > 0.05) macchia(1, x, z, 4 + 4 * f, f * 0.9);
    }
    for (const a of affioramenti) { macchia(2, a.x, a.z, a.sx * 1.9 + 1.5, 0.75); macchia(0, a.x, a.z, a.sx * 0.95 + 0.6, 0.9); }
    for (const p of piedi) { macchia(2, p.x, p.z, 2.4, 0.6); macchia(0, p.x, p.z, 1.2 + p.alt * 0.5, Math.min(0.8, 0.25 + p.alt * 0.35)); }
    for (const m of massi) { macchia(2, m.x, m.z, m.r * 2.4 + 1.0, 0.6); if (m.r > 0.45) macchia(0, m.x, m.z, m.r * 1.4 + 0.4, 0.75); }
  });
  segna('maschere');

  // ---------- variazioni del materiale del terreno ----------
  const uniformi = {
    uAmbMaschera: { value: fine.t }, uAmbMin: { value: new THREE.Vector2(MASCHERA.x0, MASCHERA.z0) }, uAmbDim: { value: new THREE.Vector2(MASCHERA.lx, MASCHERA.lz) },
    uAmbMascheraE: { value: estesa.t }, uAmbEMin: { value: new THREE.Vector2(MASCHERA_EST.x0, MASCHERA_EST.z0) }, uAmbEDim: { value: new THREE.Vector2(MASCHERA_EST.lx, MASCHERA_EST.lz) },
    uAmbMedia: { value: media }, uAmbForza: { value: 1 },
  };
  mt.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniformi);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAmbPos;\nvarying vec3 vAmbNorm;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvAmbPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvAmbNorm = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vAmbPos; varying vec3 vAmbNorm;
uniform sampler2D uAmbMaschera; uniform vec2 uAmbMin; uniform vec2 uAmbDim; uniform sampler2D uAmbMascheraE; uniform vec2 uAmbEMin; uniform vec2 uAmbEDim;
uniform float uAmbMedia; uniform float uAmbForza;
float ambSent = 0.0; float ambGhia = 0.0; float ambPar = 0.0;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec2 mUV = (vAmbPos.xz - uAmbMin) / uAmbDim, eUV = (vAmbPos.xz - uAmbEMin) / uAmbEDim;
  bool dentro = mUV.x > 0.0 && mUV.x < 1.0 && mUV.y > 0.0 && mUV.y < 1.0;
  bool dentroE = eUV.x > 0.0 && eUV.x < 1.0 && eUV.y > 0.0 && eUV.y < 1.0;
  vec4 mk = dentro ? texture2D(uAmbMaschera, mUV) : vec4(0.0);
  vec4 me = dentroE ? texture2D(uAmbMascheraE, eUV) : vec4(0.0);
  vec2 bd = min(mUV, 1.0 - mUV) * uAmbDim, be = min(eUV, 1.0 - eUV) * uAmbEDim;
  float zona = dentro ? smoothstep(0.0, 15.0, min(bd.x, bd.y)) : 0.0;       // area di dettaglio
  float zonaE = dentroE ? smoothstep(0.0, 25.0, min(be.x, be.y)) : 0.0;     // area estesa
  float pend = 1.0 - clamp(normalize(vAmbNorm).y, 0.0, 1.0);
  float macro = dot(texture2D(map, vAmbPos.xz * 0.011 + 0.37).rgb, vec3(0.3333)) / uAmbMedia;
  float macro2 = dot(texture2D(map, vAmbPos.xz * 0.0043 + 0.71).rgb, vec3(0.3333)) / uAmbMedia;
  float fine = clamp(dot(texture2D(map, vAmbPos.xz * 0.83).rgb, vec3(0.3333)) / uAmbMedia, 0.0, 2.0);
  float fine2 = clamp(dot(texture2D(map, vAmbPos.xz * 2.3 + 0.13).rgb, vec3(0.3333)) / uAmbMedia, 0.0, 2.0);
  vec3 base = diffuseColor.rgb, c = base;
  float lum = dot(base, vec3(0.3333));
  float ripido = smoothstep(0.2, 0.36, pend);
  // ---- tre superfici su tutto il terreno (v0.6): pareti, ghiaioni, ripiani; confini mossi da rumore a grande scala ----
  vec3 nW = normalize(vAmbNorm);
  float soglia = (macro - 1.0) * 0.06 + (macro2 - 1.0) * 0.05;
  float wPar = smoothstep(0.26 + soglia, 0.40 + soglia, pend);                       // pareti: oltre ~45-50 gradi
  float wGhi = smoothstep(0.09 + soglia, 0.15 + soglia, pend) * (1.0 - wPar);        // ghiaioni: 25-45 gradi
  wGhi *= mix(0.45, 1.0, smoothstep(0.85, 1.15, macro + (macro2 - 1.0) * 0.5));      // a lingue, non ovunque
  vec3 tinta = mix(vec3(0.975, 0.99, 1.025), vec3(1.025, 1.0, 0.965), smoothstep(0.7, 1.3, macro2));   // variazione cromatica ampia
  // pareti: proiezione triplanare (niente stiramento), dolomia chiara e poco satura, strati orizzontali ondulati, fratture verticali
  // derivate calcolate fuori dai rami: le letture dentro i rami usano textureGrad (niente artefatti di mipmap ai bordi)
  vec3 dpx = dFdx(vAmbPos), dpy = dFdy(vAmbPos);
  vec3 parete = base, ghi = base;
  if (wPar > 0.002) {
    // sulle pareti bastano le due proiezioni verticali (la componente dall'alto e' trascurabile), lette a risoluzione un po' ridotta
    vec2 bl = pow(abs(nW.xz), vec2(4.0)); bl /= max(bl.x + bl.y, 1e-4);
    const float S = 0.05, G = 1.6;
    vec3 tTri = textureGrad(map, vAmbPos.zy * S, dpx.zy * S * G, dpy.zy * S * G).rgb * bl.x
              + textureGrad(map, vAmbPos.xy * S, dpx.xy * S * G, dpy.xy * S * G).rgb * bl.y;
    // strati e fratture: letture da un livello di mipmap gia' sfocato (economiche e morbide per natura)
    float deriva = (macro - 1.0) * 6.0 + (macro2 - 1.0) * 10.0;
    float strati = dot(textureLod(map, vec2(0.17, (vAmbPos.y + deriva) / 38.0), 4.0).rgb, vec3(0.3333)) / uAmbMedia;
    float strati2 = dot(textureLod(map, vec2(0.61, (vAmbPos.y + deriva * 0.5) / 9.0), 3.0).rgb, vec3(0.3333)) / uAmbMedia;
    float fratt = dot(textureLod(map, vec2((vAmbPos.x + vAmbPos.z) * 0.15, vAmbPos.y * 0.006), 3.0).rgb, vec3(0.3333)) / uAmbMedia;
    float fratt2 = dot(textureLod(map, vec2((vAmbPos.x - vAmbPos.z) * 0.05 + 0.4, vAmbPos.y * 0.003), 4.0).rgb, vec3(0.3333)) / uAmbMedia;
    tTri = mix(vec3(dot(tTri, vec3(0.3333))), tTri, 0.7);                        // macchie meno marcate: la struttura viene da strati e fratture
    tTri = mix(vec3(uAmbMedia), tTri, 0.6);
    parete = tTri * diffuse;
    parete *= mix(0.84, 1.1, smoothstep(0.7, 1.3, strati)) * mix(0.94, 1.06, clamp(strati2 * 0.5, 0.0, 1.0));
    parete *= mix(0.74, 1.08, smoothstep(0.6, 1.3, fratt)) * mix(0.88, 1.05, smoothstep(0.6, 1.3, fratt2));   // colate e fratture verticali
    parete = mix(parete, vec3(dot(parete, vec3(0.3333))) * vec3(1.04, 1.02, 0.98), 0.25) * 1.1;
  }
  // ghiaioni: piu' chiari e granulosi (due scale di grana)
  if (wGhi > 0.002) {
    float grana = clamp(dot(textureGrad(map, vAmbPos.xz * 1.7 + 0.3, dpx.xz * 1.7, dpy.xz * 1.7).rgb, vec3(0.3333)) / uAmbMedia, 0.0, 2.0);
    ghi = vec3(lum) * vec3(1.03, 1.02, 1.0) * 1.15 * mix(0.8, 1.2, clamp(grana * 0.5, 0.0, 1.0)) * mix(0.92, 1.08, clamp(fine2 * 0.5, 0.0, 1.0));
  }
  // ripiani: la superficie attuale con variazioni ampie di luminosita'
  c = base * mix(0.92, 1.08, smoothstep(0.6, 1.4, macro));
  c = mix(c, ghi, wGhi * 0.75);
  c = mix(c, parete, wPar) * tinta;
  ambPar = wPar; ambGhia = wGhi * 0.4;
  // ghiaione chiaro e a grana fine, come nei coni ai piedi delle pareti delle Pale; mai sulle pareti
  float ghiaione = clamp(max(mk.g * zona, me.g * zonaE) + smoothstep(0.1, 0.17, pend) * (1.0 - ripido) * 0.15 * zona, 0.0, 1.0) * (1.0 - ripido * 0.8);
  vec3 ghiaia = vec3(lum) * vec3(1.04, 1.03, 1.0) * mix(0.82, 1.22, clamp(fine * 0.5, 0.0, 1.0)) * 1.25;
  c = mix(c, ghiaia, ghiaione * 0.7);
  ambGhia = max(ambGhia, ghiaione);                                                    // anche piu' liscio (grana fine): vedi il rilievo sotto
  // pietrisco attorno a massi e affioramenti
  float pietr = max(min(mk.b, 0.7) * zona, me.b * zonaE);
  c *= mix(1.0, mix(0.72, 1.1, clamp(fine2 * 0.5, 0.0, 1.0)), pietr);
  // ombra di contatto: le rocce non sembrano appoggiate
  float cont = max(smoothstep(0.5, 0.92, mk.b) * zona, me.r * zonaE);
  c *= 1.0 - cont * 0.42;
  // sentiero
  ambSent = smoothstep(0.34, 0.66, mk.r + (fine - 1.0) * 0.26 + (fine2 - 1.0) * 0.22 + (macro - 1.0) * 0.08) * (1.0 - ripido * 0.6) * zona;
  c *= 1.0 - smoothstep(0.06, 0.3, mk.r) * (1.0 - ambSent) * 0.2 * zona;
  vec3 terra = vec3(lum) * vec3(1.1, 1.02, 0.9) * 1.75 * mix(0.72, 1.14, clamp(fine2 * 0.5, 0.0, 1.0));
  c = mix(c, terra, ambSent * 0.85);
  diffuseColor.rgb = uAmbForza > 1.5 ? mix(base, vec3(me.r + mk.r, max(me.g, mk.g), max(me.b, mk.b)), 0.6) : mix(base, c, uAmbForza);   // 2 = diagnostica
}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
// sulle pareti la normal map (proiettata dall'alto) risulterebbe stirata: la si attenua, il dettaglio viene dal colore triplanare
normal = normalize(mix(normal, nonPerturbedNormal, max(max(ambSent * 0.7, ambGhia * 0.55), ambPar * 0.35) * min(uAmbForza, 1.0)));`);
  };
  mt.customProgramCacheKey = () => 'terreno_ambiente_v06';
  mt.needsUpdate = true;
  segna('totale');

  const info = {
    cenge: cenge.length, affioramenti: affioramenti.length, massi: massi.length, pietre: pietre.length,
    triangoli: Math.round(triAggiunti), maschere: `${fine.W}x${fine.H} + ${estesa.W}x${estesa.H}`, ms: tempi.totale, tempi,
  };
  return {
    info, dati: { cenge, affioramenti, massi, pietre, sentieri },
    mostra(si) { gruppo.visible = !!si; uniformi.uAmbForza.value = si === 2 ? 2 : si ? 1 : 0; },
  };
}

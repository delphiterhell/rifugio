// Rifugio delle Cime (rifugio immaginario) - homepage cinematografica + esplorazione 3D (Three.js, architettura A; luce in tempo reale per ora).
// Coordinate: metri, origine nel rifugio; x = est, y = alto, z = sud (asset esportati da Blender con Y in alto).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { creaAmbiente } from './ambiente.js';
import { progressoTour, FINE_CAMERA } from './tour.js';

const MOBILE = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
const RIDUCI_MOTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('scena');
// dimensioni reali del canvas (= contenitore sticky del tour): renderer, camera e hotspot usano queste, non la finestra
const larg = () => canvas.clientWidth || innerWidth;
const alt = () => canvas.clientHeight || innerHeight;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- atmosfere (valori di riferimento dalle scene Unreal approvate) ----------
const ATMOSFERE = {
  giorno: {
    sole: { az: 210, el: 50, int: 3.0, col: '#fff2e2' },
    cielo: { alto: '#2f63ab', orizzonte: '#bfd4ec', basso: '#8d9cb0', alone: '#fff6e0', aloneForza: 0.25 },
    ambiente: { cielo: '#cfe0ff', suolo: '#7a7264', int: 1.15 },
    nebbia: { col: '#b6c7da', vicino: 350, lontano: 2800 },
    esposizione: 1.0, finestre: 0.0, portico: 0.0, bagliore: 0.0, stelle: 0,
  },
  tramonto: {
    sole: { az: 245, el: 4, int: 2.6, col: '#ffad72' },
    cielo: { alto: '#2b4a82', orizzonte: '#efa878', basso: '#615f72', alone: '#ffb27a', aloneForza: 0.55 },
    ambiente: { cielo: '#8fa5d6', suolo: '#574843', int: 0.65 },
    nebbia: { col: '#b9978e', vicino: 260, lontano: 2300 },
    esposizione: 1.15, finestre: 0.35, portico: 0.0, bagliore: 0.12, stelle: 0,
  },
  orablu: {
    sole: { az: 252, el: -3.5, int: 0.0, col: '#9db4ff' },
    cielo: { alto: '#0b1733', orizzonte: '#3f5d92', basso: '#1a2133', alone: '#6a7fb8', aloneForza: 0.2 },
    ambiente: { cielo: '#7493d6', suolo: '#1c2130', int: 0.62 },
    nebbia: { col: '#2b3f66', vicino: 160, lontano: 1700 },
    esposizione: 1.55, finestre: 1.0, portico: 1.0, bagliore: 0.5, stelle: 1,
  },
};
const DURATA_TRANSIZIONE = 1.8;

// ---------- hotspot (logica e contenuti invariati; cambia solo la presentazione) ----------
const HOTSPOT = {
  hotspot_terrazza: { n: 1, titolo: 'Terrazza e portico', foto: 'foto/terrazza.webp', alt: 'La terrazza in legno con i tavoli, affacciata sulle pareti delle Dolomiti', testo: 'Tavoli all’aperto sotto il portico in legno, con vista sulle pareti delle Pale. Una piccola lampada si accende all’ora blu.' },
  hotspot_ingresso: { n: 2, titolo: 'Ingresso', foto: 'foto/ingresso.webp', alt: 'La porta d’ingresso in legno nel muro di pietra, con una panca e i bastoncini da trekking', testo: 'L’ingresso principale si apre sotto il portico, al riparo dal vento.' },
  hotspot_stube: { n: 3, titolo: 'Stube', foto: 'foto/stube.webp', alt: 'La stube in legno con la stufa e la finestra sulle montagne', testo: 'La sala in legno al piano terra, il cuore caldo del rifugio la sera.' },
  hotspot_camere: { n: 4, titolo: 'Camere al primo piano', foto: 'foto/cameradaletto.webp', alt: 'Una camera con travi a vista, letto matrimoniale e finestre sulle cime', testo: 'Camere da due a quattro posti, affacciate sulla valle.' },
  hotspot_sottotetto: { n: 5, titolo: 'Camerata nel sottotetto', foto: 'foto/camerata.webp', alt: 'La camerata con letti a castello sotto le travi del tetto e due finestre sulle cime', testo: 'Una camerata sotto le travi del tetto, con la piccola finestra del timpano.' },
  hotspot_solarium: { n: 6, titolo: 'Solarium', foto: 'foto/solarium.webp', alt: 'Due sdraio sulla pedana in legno, al sole davanti alle cime', testo: 'La pedana in legno sul lato est, al sole del mattino.' },
};

// ---------- inquadrature (dallo studio di composizione) ----------
const TARGET_BASE = V(1.7, 3.7, 1.9);           // portico
const VISTA_30M = V(18.9, 7.0, 26.5);            // come Camera_Closeup_30m, appena piu' alta (inclinazione ~83 gradi, dentro i limiti dell'orbita)
const verticale = () => larg() < alt();
// schermo verticale: stessa direzione ma piu' vicino (~19 m), cosi' il rifugio e gli hotspot non risultano minuscoli
const vistaEsplorazione = () => verticale() ? VISTA_30M.clone().sub(TARGET_BASE).multiplyScalar(0.62).add(TARGET_BASE) : VISTA_30M.clone();
function inquadraturaHome() {
  // camera lontana (~80 m) e bassa: la torre del Pradidali entra intera contro il cielo, il rifugio resta piccolo ma
  // riconoscibile nel terzo inferiore destro (orizzontale) o al centro in basso (verticale); spazio libero per il titolo.
  // Il movimento e' di pochi metri in oltre un minuto: quasi impercettibile.
  if (verticale()) return { p0: V(32.4, 3.2, 79.5), t0: V(-5.4, 29.6, -10.6), p1: V(30, 3, 74), t1: V(-6, 30, -12), fov: 64 };
  const a = larg() / alt();
  const fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(38.5)) / a)), 40, 64);
  return { p0: V(32.4, 2.3, 79.5), t0: V(-37.2, 36.6, -20.4), p1: V(30, 2.5, 74), t1: V(-38, 37, -22), fov };
}
function fovEsplorazione() {
  const a = larg() / alt(), hfov = THREE.MathUtils.degToRad(58);
  return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hfov / 2) / a)), 40, 80);
}
const DISTANZA_MIN = 12;                         // distanza minima della camera dal punto osservato in esplorazione (m)

// ---------- renderer, scena, camera ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !MOBILE, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.5 : 2));
renderer.setSize(larg(), alt(), false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.AgXToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.info.autoReset = false;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x2b3f66, 160, 1700);
const camera = new THREE.PerspectiveCamera(40, larg() / alt(), 0.3, 6000);

const controls = new OrbitControls(camera, canvas);
controls.target.copy(TARGET_BASE);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = DISTANZA_MIN;
controls.maxDistance = 60;
controls.minPolarAngle = THREE.MathUtils.degToRad(25);
controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
controls.minAzimuthAngle = THREE.MathUtils.degToRad(-55);
controls.maxAzimuthAngle = THREE.MathUtils.degToRad(120);
controls.rotateSpeed = MOBILE ? 0.6 : 0.5;
// la rotella resta allo scorrimento della pagina: niente zoom con la rotella o con due dita (zoom solo dai pulsanti dedicati)
controls.enableZoom = false;
controls.enabled = false;
// dita: lo scorrimento verticale resta alla pagina, il trascinamento orizzontale ruota intorno al rifugio
// (OrbitControls imposta 'none' alla creazione; qui e' l'unico punto che decide il touch-action del canvas)
canvas.style.touchAction = 'pan-y';

// ---------- cielo a gradiente (anche sorgente dei riflessi) ----------
const cieloMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: {
    alto: { value: new THREE.Color() }, orizzonte: { value: new THREE.Color() }, basso: { value: new THREE.Color() },
    alone: { value: new THREE.Color() }, aloneForza: { value: 0 }, dirSole: { value: new THREE.Vector3(0, 1, 0) },
    stelle: { value: 0 },
  },
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  // Stelle procedurali dentro il cielo: dipendono solo dalla direzione di vista (la sfera segue la camera), quindi stanno
  // sulla volta celeste senza parallasse e compaiono solo dove il cielo e' visibile (montagne e rifugio lo coprono).
  // Griglia sulle sei facce di un cubo: in ogni cella al massimo una stella, posizione e luminosita' pseudo-casuali;
  // due strati (molte stelle deboli, poche piu' luminose), densita' modulata a grande scala, lieve colore per stella.
  // Raggio mai sotto la dimensione di un pixel, con energia conservata: nessuno sfarfallio ("glitter") muovendo la camera.
  fragmentShader: `uniform vec3 alto, orizzonte, basso, alone; uniform float aloneForza; uniform vec3 dirSole; uniform float stelle; varying vec3 vDir;
    vec3 hash32(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
    vec3 strato(vec3 d, float celle, float probabilita, float minimo, float massimo, float pixel){
      vec3 a = abs(d); vec2 uv; float faccia;
      if (a.x >= a.y && a.x >= a.z) { uv = d.zy / a.x; faccia = d.x > 0.0 ? 1.0 : 2.0; }
      else if (a.y >= a.z) { uv = d.xz / a.y; faccia = d.y > 0.0 ? 3.0 : 4.0; }
      else { uv = d.xy / a.z; faccia = d.z > 0.0 ? 5.0 : 6.0; }
      vec2 p = (uv * 0.5 + 0.5) * celle, cella = floor(p);
      vec3 h = hash32(cella + faccia * 1013.0);
      if (h.x > probabilita) return vec3(0.0);
      vec3 k = hash32(cella * 1.37 + faccia * 517.0 + 11.0);
      vec2 centro = cella + 0.25 + 0.5 * k.xy;                  // la stella resta tutta dentro la sua cella
      // ogni stella e' un punto grande circa un pixel: la "grandezza" percepita viene solo dalla luminosita'
      float r = pixel * 1.1;
      float dist = length(p - centro);
      float luce = mix(minimo, massimo, pow(h.y, 6.0)) * smoothstep(r, 0.0, dist);
      vec3 tinta = mix(vec3(0.82, 0.88, 1.0), vec3(1.0, 0.92, 0.80), h.z);   // da bianco-azzurro a bianco caldo
      return tinta * luce;
    }
    void main(){
      float h = vDir.y;
      vec3 c = h > 0.0 ? mix(orizzonte, alto, pow(smoothstep(0.0, 0.55, h), 0.8)) : mix(orizzonte, basso, smoothstep(0.0, -0.25, h));
      float s = max(dot(normalize(vDir), normalize(dirSole)), 0.0);
      c += alone * aloneForza * (pow(s, 8.0) * 0.6 + pow(s, 64.0)) * smoothstep(-0.15, 0.05, h);
      if (stelle > 0.001 && h > 0.0) {
        vec3 d = normalize(vDir);
        // visibilita': nulla vicino all'orizzonte (foschia) e dove il cielo e' ancora chiaro
        float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float vis = stelle * smoothstep(0.03, 0.2, h) * (1.0 - smoothstep(0.03, 0.16, lum));
        // densita' non uniforme: variazione lenta sulla volta, senza bande regolari
        float zona = 0.6 + 0.4 * sin(d.x * 4.1 + sin(d.z * 3.3) * 1.7) * cos(d.y * 3.7 - d.z * 2.3);
        zona *= 0.75 + 0.25 * sin(d.x * 11.0 + d.y * 7.0) * sin(d.z * 9.0 - d.y * 5.0);
        float pixel = length(fwidth(d));
        // molte stelle appena percettibili, poche piu' brillanti (nessuna abbagliante: niente bagliore del bloom)
        vec3 luce = strato(d, 260.0, 0.32 * zona, 0.03, 0.3, pixel * 130.0)
                  + strato(d, 70.0, 0.16 * zona * zona, 0.3, 1.2, pixel * 35.0);
        c += luce * vis;
      }
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
const cielo = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 24), cieloMat);
cielo.renderOrder = -1;
scene.add(cielo);
const cieloScena = new THREE.Scene();
cieloScena.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), cieloMat));
const pmrem = new THREE.PMREMGenerator(renderer);
let envRT = null;
function aggiornaRiflessi() {
  const vecchio = envRT;
  // i riflessi usano il cielo senza stelle (punti minuscoli: nei riflessi sfocati sarebbero solo rumore)
  const stelleOra = cieloMat.uniforms.stelle.value;
  cieloMat.uniforms.stelle.value = 0;
  envRT = pmrem.fromScene(cieloScena, 0.02, 1, 1000);
  cieloMat.uniforms.stelle.value = stelleOra;
  scene.environment = envRT.texture;
  if (vecchio) vecchio.dispose();
}

// ---------- luci ----------
const ambiente = new THREE.HemisphereLight(0xffffff, 0x222222, 1);
scene.add(ambiente);
const sole = new THREE.DirectionalLight(0xffffff, 1);
sole.castShadow = true;
sole.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
Object.assign(sole.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 600 });
sole.shadow.bias = -0.0004;
sole.shadow.normalBias = 0.04;
sole.target.position.set(0, 2, 0);
scene.add(sole, sole.target);
const portico = new THREE.SpotLight(0xffb36b, 0, 9, THREE.MathUtils.degToRad(62), 0.6, 2);
portico.castShadow = !MOBILE;
portico.shadow.mapSize.set(512, 512);
scene.add(portico, portico.target);

// ---------- post-processing: bagliore leggero per finestre e lampada ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(larg(), alt()), 0.0, 0.5, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- atmosfera: stato e transizioni ----------
function dirSole(az, el) {
  const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize();
}
function statoDa(cfg) {
  return {
    dir: dirSole(cfg.sole.az, cfg.sole.el), soleInt: cfg.sole.el > 0 ? cfg.sole.int : 0, soleCol: new THREE.Color(cfg.sole.col),
    alto: new THREE.Color(cfg.cielo.alto), orizzonte: new THREE.Color(cfg.cielo.orizzonte), basso: new THREE.Color(cfg.cielo.basso),
    alone: new THREE.Color(cfg.cielo.alone), aloneForza: cfg.cielo.aloneForza,
    ambCielo: new THREE.Color(cfg.ambiente.cielo), ambSuolo: new THREE.Color(cfg.ambiente.suolo), ambInt: cfg.ambiente.int,
    nebbiaCol: new THREE.Color(cfg.nebbia.col), nebbiaVic: cfg.nebbia.vicino, nebbiaLon: cfg.nebbia.lontano,
    esposizione: cfg.esposizione, finestre: cfg.finestre, portico: cfg.portico, bagliore: cfg.bagliore, stelle: cfg.stelle ?? 0,
  };
}
function interpola(a, b, t) {
  const L = THREE.MathUtils.lerp;
  return {
    dir: a.dir.clone().lerp(b.dir, t).normalize(), soleInt: L(a.soleInt, b.soleInt, t), soleCol: a.soleCol.clone().lerp(b.soleCol, t),
    alto: a.alto.clone().lerp(b.alto, t), orizzonte: a.orizzonte.clone().lerp(b.orizzonte, t), basso: a.basso.clone().lerp(b.basso, t),
    alone: a.alone.clone().lerp(b.alone, t), aloneForza: L(a.aloneForza, b.aloneForza, t),
    ambCielo: a.ambCielo.clone().lerp(b.ambCielo, t), ambSuolo: a.ambSuolo.clone().lerp(b.ambSuolo, t), ambInt: L(a.ambInt, b.ambInt, t),
    nebbiaCol: a.nebbiaCol.clone().lerp(b.nebbiaCol, t), nebbiaVic: L(a.nebbiaVic, b.nebbiaVic, t), nebbiaLon: L(a.nebbiaLon, b.nebbiaLon, t),
    esposizione: L(a.esposizione, b.esposizione, t), finestre: L(a.finestre, b.finestre, t), portico: L(a.portico, b.portico, t), bagliore: L(a.bagliore, b.bagliore, t),
    // le stelle compaiono tardi (quando il cielo e' gia' scuro) e spariscono presto (appena schiarisce)
    stelle: L(a.stelle, b.stelle, b.stelle > a.stelle ? t * t * t : 1 - Math.pow(1 - t, 3)),
  };
}
const materialiFinestre = [];
function applica(s) {
  sole.position.copy(sole.target.position).addScaledVector(s.dir, 300);
  sole.intensity = s.soleInt * Math.max(0, Math.min(1, s.dir.y * 12));
  sole.color.copy(s.soleCol);
  cieloMat.uniforms.alto.value.copy(s.alto); cieloMat.uniforms.orizzonte.value.copy(s.orizzonte); cieloMat.uniforms.basso.value.copy(s.basso);
  cieloMat.uniforms.alone.value.copy(s.alone); cieloMat.uniforms.aloneForza.value = s.aloneForza; cieloMat.uniforms.dirSole.value.copy(s.dir);
  cieloMat.uniforms.stelle.value = s.stelle;
  ambiente.color.copy(s.ambCielo); ambiente.groundColor.copy(s.ambSuolo); ambiente.intensity = s.ambInt;
  scene.fog.color.copy(s.nebbiaCol); scene.fog.near = s.nebbiaVic; scene.fog.far = s.nebbiaLon;
  renderer.toneMappingExposure = s.esposizione;
  for (const f of materialiFinestre) f.mat.emissiveIntensity = f.base * s.finestre * 4.0;
  portico.intensity = s.portico * 6.0;
  bloom.strength = s.bagliore;
}
let stato = statoDa(ATMOSFERE.tramonto);
let transizione = null;
function scegliAtmosfera(nome, immediata = false) {
  const a = statoDa(ATMOSFERE[nome]);
  document.querySelectorAll('[data-atmosfera]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.atmosfera === nome)));
  if (immediata) { stato = a; applica(stato); aggiornaRiflessi(); transizione = null; return; }
  transizione = { da: stato, a, t0: performance.now() };
}
document.querySelectorAll('[data-atmosfera]').forEach(b => b.addEventListener('click', () => scegliAtmosfera(b.dataset.atmosfera)));

// ---------- modalita': home -> volo -> esplora ----------
const easing = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const morbido = t => t * t * t * (t * (6 * t - 15) + 10);          // smootherstep: velocita' e accelerazione nulle agli estremi
const sinusoide = t => 0.5 - 0.5 * Math.cos(Math.PI * t);
// modo della camera, ricavato SOLO dal progresso dello scorrimento (aggiornaFase, a ogni fotogramma):
//   'tour'    avvicinamento: la camera e' una funzione pura del progresso (p < FINE_CAMERA);
//   'esplora' arrivo: hotspot attivi, rotazione con trascinamento (p >= FINE_CAMERA, anche mentre la scena esce
//             dallo schermo e mentre si leggono le sezioni sotto). Nessun clic necessario per entrare o uscire.
// `volo` e' solo un'animazione temporanea della camera (hotspot, vista ravvicinata, zoom) dentro l'esplorazione.
let modo = 'carica';            // 'carica' | 'tour' | 'esplora'
let volo = null;
const _m = new THREE.Matrix4(), _su = new THREE.Vector3(0, 1, 0);
function orientamento(da, verso) { return new THREE.Quaternion().setFromRotationMatrix(_m.lookAt(da, verso, _su)); }
// volo della camera: posizione con smootherstep e orientamento interpolato (slerp), cosi' la rotazione resta uniforme
// anche quando il punto guardato cambia molto (nessuna sterzata brusca)
function vola(posizione, target, durata, fov, fine) {
  const p0 = camera.position.clone(), p1 = posizione.clone();
  // il percorso non deve mai scendere sotto il terreno: arrivo alzato se serve e, lungo il tragitto, un arco morbido
  // (sinusoide) invece delle correzioni improvvise del vincolo
  const g1 = quotaTerreno(p1.x, p1.z);
  if (g1 !== null && p1.y < g1 + 1.8) p1.y = g1 + 1.8;
  let arco = 0;
  for (let i = 1; i < 24; i++) {
    const k = i / 24, x = THREE.MathUtils.lerp(p0.x, p1.x, k), z = THREE.MathUtils.lerp(p0.z, p1.z, k);
    const g = quotaTerreno(x, z), y = THREE.MathUtils.lerp(p0.y, p1.y, k);
    if (g !== null) arco = Math.max(arco, (g + 2.0 - y) / Math.sin(Math.PI * k));
  }
  volo = { p0, p1, arco: Math.max(0, arco), q0: camera.quaternion.clone(), q1: orientamento(p1, target),
    t1p: target.clone(), f0: camera.fov, f1: fov ?? camera.fov, t0: performance.now(), durata: RIDUCI_MOTO ? 0.35 : durata, fine };
  controls.enabled = false;
}
// riattiva i controlli alla fine di un volo, solo se nel frattempo non si e' tornati all'avvicinamento
const riattiva = () => { if (modo === 'esplora') controls.enabled = true; };

// ---------- fasi: avvicinamento -> esplorazione, decise solo dal progresso (nessun clic, nessun listener proprio) ----------
let rientro = null;             // raccordo breve dalla posa esplorata al percorso, quando si risale sopra l'arrivo
function aggiornaFase() {
  if (modo === 'carica') return;
  // l'esplorazione parte quando lo scorrimento e' all'arrivo E la camera ci e' davvero arrivata (niente salti di posa)
  const arrivato = progressoTour() >= FINE_CAMERA - 1e-4 && (pCam === null || pCam >= FINE_CAMERA - 0.002);
  if (arrivato && modo === 'tour') entraEsplorazione();
  else if (!arrivato && modo === 'esplora') esciEsplorazione();
}
function entraEsplorazione() {
  modo = 'esplora';
  document.body.classList.add('esplora');
  if (rientro) {
    // si torna giu' mentre la camera stava ancora rientrando sul percorso: breve volo alla vista ravvicinata, senza salti
    rientro = null;
    const s = posaTour(1);
    vola(s.pos, s.tgt, 0.7, s.fov, riattiva);
  } else {
    pCam = Math.max(pCam ?? FINE_CAMERA, FINE_CAMERA); velCam = 0;
    cameraTour();                 // la camera e' gia' sulla posa d'arrivo: i controlli partono da qui
    controls.enabled = true;
  }
}
function esciEsplorazione() {
  chiudiPannello();
  volo = null;
  controls.enabled = false;
  modo = 'tour';
  document.body.classList.remove('esplora');
  // la camera puo' essere stata ruotata: rientra sul percorso con un raccordo morbido invece di saltare
  // durata proporzionale a quanto la vista si era allontanata dal percorso (angolo intorno al rifugio e distanza)
  const s = posaTour(pCam ?? progressoTour());
  const angolo = camera.position.clone().sub(controls.target).angleTo(s.pos.clone().sub(s.tgt));
  const durata = THREE.MathUtils.clamp(0.6 + angolo / Math.PI * 2 + camera.position.distanceTo(s.pos) / 60, 0.6, 1.6);
  rientro = { pos: camera.position.clone(), tgt: controls.target.clone(), fov: camera.fov, t0: performance.now(), durata };
}
// vista ravvicinata = la posa d'arrivo del tour (la stessa in cui comincia l'esplorazione)
function vistaRavvicinata(subito) {
  if (modo !== 'esplora') return;
  chiudiPannello();
  const s = posaTour(1);
  if (subito) {
    volo = null;
    camera.position.copy(s.pos); controls.target.copy(s.tgt); camera.fov = s.fov; camera.updateProjectionMatrix();
    camera.lookAt(s.tgt); controls.enabled = true; controls.update();
  } else {
    vola(s.pos, s.tgt, 1.6, s.fov, riattiva);
  }
}
// zoom solo da comando dedicato: avvicina o allontana lungo la direzione di vista, entro i limiti dell'orbita
function zoom(fattore) {
  if (modo !== 'esplora' || volo) return;
  const off = camera.position.clone().sub(controls.target);
  const r = THREE.MathUtils.clamp(off.length() * fattore, controls.minDistance, controls.maxDistance);
  vola(controls.target.clone().add(off.setLength(r)), controls.target.clone(), 0.6, undefined, riattiva);
}
document.getElementById('btn-vista').addEventListener('click', () => vistaRavvicinata(false));
document.getElementById('zoom-piu').addEventListener('click', () => zoom(0.75));
document.getElementById('zoom-meno').addEventListener('click', () => zoom(1 / 0.75));

// raccordo: interpolazione sferica intorno al punto guardato, cosi' la camera gira intorno al rifugio e non lo attraversa
const _sa = new THREE.Spherical(), _sb = new THREE.Spherical();
function mescolaPose(a, b, k) {
  const tgt = a.tgt.clone().lerp(b.tgt, k);
  _sa.setFromVector3(a.pos.clone().sub(a.tgt)); _sb.setFromVector3(b.pos.clone().sub(b.tgt));
  const dth = Math.atan2(Math.sin(_sb.theta - _sa.theta), Math.cos(_sb.theta - _sa.theta));
  const s = new THREE.Spherical(THREE.MathUtils.lerp(_sa.radius, _sb.radius, k), THREE.MathUtils.lerp(_sa.phi, _sb.phi, k), _sa.theta + dth * k);
  return { pos: new THREE.Vector3().setFromSpherical(s).add(tgt), tgt };
}

// ---------- tour: avvicinamento guidato dallo scorrimento della pagina ----------
// Lo scorrimento (tour.js, unica sorgente) definisce il progresso OBIETTIVO; la camera lo insegue con uno smorzamento
// critico indipendente dal frame rate (aggiornaProgressoCamera), mai oltre l'obiettivo: niente rimbalzi ne' oscillazioni.
// La posa e' poi una funzione pura del progresso della camera (posaTour): fermando lo scorrimento la camera rallenta e si
// ferma, tornando indietro ripercorre lo stesso tragitto. Salti espliciti della pagina (pulsanti) riallineano subito.
const CENTRO_RIFUGIO = V(0, 3, 2);
const CAMPIONI_PERCORSO = 256;
let curveTour = null, chiaveTour = '';
function curve() {
  const chiave = `${verticale() ? 'v' : 'o'}${Math.round(larg() / alt() * 20)}`;
  if (curveTour && chiave === chiaveTour) return curveTour;
  // arrivo: in orizzontale la vista di esplorazione; in verticale un po' piu' lontano (~27 m) e con lo sguardo abbassato,
  // cosi' il rifugio resta intero nella meta' alta e l'invito finale trova posto sotto
  const q = inquadraturaHome(), a = q.p1;
  const b = verticale() ? VISTA_30M.clone().sub(TARGET_BASE).multiplyScalar(0.9).add(TARGET_BASE) : vistaEsplorazione();
  const fineSguardo = verticale() ? TARGET_BASE.clone().add(V(0, -6.5, 0)) : TARGET_BASE.clone();
  // posizione: curva morbida dal punto lontano alla vista ravvicinata, sempre alta sopra il versante, con un leggero arco
  // laterale verso est (lato in cui il terreno scende) per non ridursi a uno zoom in linea retta.
  // Punti di controllo equidistanti (1/3, 2/3) su entrambe le curve: nessun tratto compresso.
  const dir = b.clone().sub(a); const lato = V(dir.z, 0, -dir.x).normalize();
  const m1 = a.clone().lerp(b, 1 / 3).add(V(0, 4, 0)).addScaledVector(lato, 4);
  const m2 = a.clone().lerp(b, 2 / 3).add(V(0, 3, 0)).addScaledVector(lato, 2.5);
  // sguardo: dalla torre (rifugio nel terzo inferiore) al portico; nei punti intermedi lo sguardo e' gia' piu' vicino al
  // rifugio (0,48 e 0,82 del tragitto) per tenerlo in quadro durante l'avvicinamento
  const g1 = q.t1.clone().lerp(fineSguardo, 0.48), g2 = q.t1.clone().lerp(fineSguardo, 0.82);
  const pos = new THREE.CatmullRomCurve3([a.clone(), m1, m2, b], false, 'centripetal');
  const tgt = new THREE.CatmullRomCurve3([q.t1.clone(), g1, g2, fineSguardo], false, 'centripetal');
  pos.arcLengthDivisions = tgt.arcLengthDivisions = 400;
  // tabella (calcolata una volta per formato di schermo): distanza dal rifugio lungo il percorso, parametrizzato per
  // lunghezza d'arco (velocita' uniforme tra un segmento e l'altro); resa monotona per poterla invertire
  const distanze = new Float32Array(CAMPIONI_PERCORSO + 1), tmp = new THREE.Vector3();
  for (let i = 0; i <= CAMPIONI_PERCORSO; i++) {
    const d = pos.getPointAt(i / CAMPIONI_PERCORSO, tmp).distanceTo(CENTRO_RIFUGIO);
    distanze[i] = i ? Math.min(d, distanze[i - 1]) : d;
  }
  curveTour = { pos, tgt, distanze, f0: q.fov, d0: distanze[0], d1: distanze[CAMPIONI_PERCORSO] };
  chiaveTour = chiave;
  return curveTour;
}
// punto del percorso (0-1, per lunghezza d'arco) alla distanza d dal rifugio: ricerca binaria nella tabella
function puntoAllaDistanza(c, d) {
  const t = c.distanze; let lo = 0, hi = CAMPIONI_PERCORSO;
  if (d >= t[0]) return 0;
  if (d <= t[hi]) return 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (t[mid] >= d) lo = mid; else hi = mid; }
  const f = t[lo] === t[hi] ? 0 : (t[lo] - d) / (t[lo] - t[hi]);
  return (lo + f) / CAMPIONI_PERCORSO;
}
// andamento lungo il tour: partenza gia' in movimento (0,75), velocita' massima a meta', frenata progressiva all'arrivo
// (0,3 della velocita' media: si rallenta senza fermarsi del tutto, quindi nessun tratto di scroll "a vuoto")
const andamento = t => ((-0.95 * t + 1.2) * t + 0.75) * t;
function posaTour(p, out) {
  const c = curve();
  // la camera completa il percorso a FINE_CAMERA dello scorrimento; l'ultimo tratto e' la sosta all'arrivo
  const e = andamento(THREE.MathUtils.clamp(p / FINE_CAMERA, 0, 1));
  // distanza dal rifugio in progressione geometrica: a metri costanti il rifugio "esploderebbe" alla fine, in 1/distanza
  // i metri si concentrerebbero all'inizio; la via di mezzo da' un avvicinamento regolare da drone
  const u = puntoAllaDistanza(c, c.d0 * Math.pow(c.d1 / c.d0, e));
  out ??= { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), fov: 0 };
  c.pos.getPointAt(u, out.pos); c.tgt.getPointAt(u, out.tgt);
  out.fov = THREE.MathUtils.lerp(c.f0, fovEsplorazione(), e);
  return out;
}
// smorzamento critico (stessa formula di SmoothDamp), indipendente dal frame rate e senza superare mai l'obiettivo
const TEMPO_SMORZAMENTO = 0.55;     // s: tempo indicativo per raggiungere l'obiettivo dopo uno scatto della rotella
// se la PAGINA si sposta di oltre il 30% del tour in un solo fotogramma e' un salto esplicito (Salta il tour, menu,
// Torna a esplorare): la camera si riallinea subito invece di sorvolare tutto il percorso. Uno scroll veloce, anche
// rapidissimo, avanza di pochi punti percentuali per fotogramma e resta smorzato.
const SALTO_ESPLICITO = 0.3;
let pCam = null, velCam = 0, pPrecedente = null;
function aggiornaProgressoCamera(dt) {
  const p = progressoTour();
  const salto = pPrecedente !== null && Math.abs(p - pPrecedente) > SALTO_ESPLICITO;
  pPrecedente = p;
  if (pCam === null || RIDUCI_MOTO || salto) { pCam = p; velCam = 0; return; }
  dt = Math.min(dt, 0.1);            // un fotogramma lento non deve diventare un balzo
  if (!(dt > 0)) return;
  const omega = 2 / TEMPO_SMORZAMENTO, x = omega * dt;
  const esp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const scarto = pCam - p, temp = (velCam + omega * scarto) * dt;
  velCam = (velCam - omega * temp) * esp;
  let nuovo = p + (scarto + temp) * esp;
  if ((p - pCam > 0) === (nuovo > p)) { nuovo = p; velCam = 0; }
  if (Math.abs(nuovo - p) < 1e-5 && Math.abs(velCam) < 1e-4) { nuovo = p; velCam = 0; }
  pCam = nuovo;
}
const _posa = { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), fov: 0 };
function cameraTour() {
  let s = posaTour(pCam ?? progressoTour(), _posa);
  if (rientro) {
    const k = morbido(Math.min(1, (performance.now() - rientro.t0) / (RIDUCI_MOTO ? 300 : rientro.durata * 1000)));
    s = { ...mescolaPose(rientro, s, k), fov: THREE.MathUtils.lerp(rientro.fov, s.fov, k) };
    if (k >= 1) rientro = null;
  }
  camera.position.copy(s.pos);
  controls.target.copy(s.tgt);
  if (Math.abs(camera.fov - s.fov) > 0.01) { camera.fov = s.fov; camera.updateProjectionMatrix(); }
  camera.lookAt(controls.target);
}

// ---------- caricamento ----------
const manager = new THREE.LoadingManager();
const barra = document.getElementById('caricamento-barra');
manager.onProgress = (_u, caricati, totali) => { barra.style.width = `${Math.round(100 * caricati / Math.max(totali, 1))}%`; };
const draco = new DRACOLoader(manager);
draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/');
const loader = new GLTFLoader(manager);
loader.setDRACOLoader(draco);

let terrenoVicino = null, terrenoLontano = null, rifugio = null, testAmbiente = null;
const punti = {};
function prepara(gltf) {
  gltf.scene.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true;
      const m = o.material;
      if (m && m.name === 'terreno') {
        m.color.setRGB(0.62, 0.64, 0.66);
        m.roughness = 0.92; m.metalness = 0;
        if (m.normalMap) m.normalScale.set(0.55, -0.55);
        for (const t of [m.map, m.normalMap]) if (t) { t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.repeat.set(0.6, 0.6); }
        if (o.name.includes('vicino')) terrenoVicino = o;
        if (o.name.includes('lontano')) { o.castShadow = false; terrenoLontano = o; }
      }
      if (m && m.name.startsWith('finestra_')) {
        if (!materialiFinestre.find(f => f.mat === m)) materialiFinestre.push({ mat: m, base: m.emissiveIntensity || 1 });
        o.castShadow = false;
      }
      if (m && m.name === 'vetro_veranda') { m.transparent = true; m.depthWrite = false; m.envMapIntensity = 1.0; o.castShadow = false; o.renderOrder = 2; }
      if (o.name === 'rifugio') rifugio = o;
    } else if (o.name && (o.name.startsWith('hotspot_') || o.name === 'luce_portico')) {
      punti[o.name] = o.getWorldPosition(new THREE.Vector3());
      // solo presentazione: gli indicatori stanno accanto a finestre e porta, non sopra
      const scarto = { hotspot_stube: [0.9, 0, 0], hotspot_camere: [0.9, 0, 0], hotspot_sottotetto: [0.85, 0, 0], hotspot_ingresso: [-1.3, 0.2, 0] }[o.name];
      if (scarto) punti[o.name].add(V(...scarto));
    }
  });
  scene.add(gltf.scene);
}

const q0 = posaTour(progressoTour());
camera.position.copy(q0.pos); controls.target.copy(q0.tgt); camera.fov = q0.fov; camera.updateProjectionMatrix(); camera.lookAt(q0.tgt);

Promise.all([loader.loadAsync('asset/terreno_web.glb'), loader.loadAsync('asset/rifugio_web.glb')]).then(([ter, rif]) => {
  prepara(ter); prepara(rif);
  // test ambientale v0.4: sentiero, massi e detriti nell'area visibile dalla homepage (?senza-ambiente per il confronto)
  if (terrenoVicino && !new URLSearchParams(location.search).has('senza-ambiente')) testAmbiente = creaAmbiente({ scene, terreno: terrenoVicino, terrenoLontano, mobile: MOBILE, vedute: [
    { p: inquadraturaHome().p1, t: inquadraturaHome().t1, campo: 52 }, { p: VISTA_30M, t: TARGET_BASE, campo: 62 }] });
  if (punti.luce_portico) {
    portico.position.copy(punti.luce_portico);
    portico.target.position.copy(punti.luce_portico).add(V(0, -2.0, 1.0));
  }
  creaHotspot();
  scegliAtmosfera('tramonto', true);
  modo = 'tour';                                  // la camera segue subito lo scorrimento attuale (anche a meta' tour)
  aggiornaFase();                                 // caricando gia' all'arrivo (o con movimento ridotto) l'esplorazione e' subito attiva
  document.getElementById('caricamento').classList.add('finito');
  setTimeout(() => document.body.classList.add('pronto'), RIDUCI_MOTO ? 0 : 700);   // il titolo compare con dissolvenza
}).catch(err => {
  document.getElementById('caricamento-testo').textContent = 'Impossibile caricare la scena: ' + err.message;
  console.error(err);
});

// ---------- hotspot HTML ----------
const contHot = document.getElementById('hotspot');
const elementiHot = [];
function creaHotspot() {
  for (const [chiave, info] of Object.entries(HOTSPOT)) {
    const p = punti[chiave];
    if (!p) continue;
    const b = document.createElement('button');
    b.className = 'hotspot'; b.type = 'button';
    b.innerHTML = `<i></i><span>${info.titolo}</span>`;
    b.setAttribute('aria-label', info.titolo);
    b.addEventListener('click', () => apriHotspot(chiave));
    contHot.appendChild(b);
    elementiHot.push({ chiave, el: b, pos: p, visibile: true });
  }
}
const pannello = document.getElementById('pannello');
// Sequenza: 1) selezione, 2) la camera parte verso l'ambiente, 3) a meta' volo il foglio si posa e la fotografia si apre,
// 4) etichetta, titolo e testo (tempi in CSS, con le durate condivise). Un pannello gia' aperto si chiude subito
// (transizione breve) e lascia il posto al nuovo: si puo' sempre scegliere un altro ambiente o proseguire.
const RITARDO_PANNELLO = 850;         // ms: la camera e' gia' in movimento verso l'ambiente quando il foglio compare
const DURATA_CHIUSURA = 450;          // ms: = --m-breve
let attesaPannello = 0, attesaChiusura = 0;
function apriHotspot(chiave) {
  if (modo !== 'esplora') return;
  chiudiPannello();
  const p = punti[chiave];
  const dir = camera.position.clone().sub(controls.target).normalize();
  const dest = p.clone().addScaledVector(dir, DISTANZA_MIN + 0.5);
  dest.y = Math.max(dest.y, p.y + 1.5);
  // schermo verticale: il pannello occupa la meta' bassa, quindi il punto va inquadrato nella parte alta
  const mira = verticale() ? p.clone().add(V(0, -3.2, 0)) : p;
  if (verticale()) dest.y += -3.2;
  vola(dest, mira, 2.6, undefined, riattiva);
  attesaPannello = setTimeout(() => {
    if (modo !== 'esplora') return;
    riempiPannello(chiave);
    clearTimeout(attesaChiusura);
    pannello.hidden = false;
    pannello.getBoundingClientRect();          // stato iniziale applicato prima della transizione d'apertura
    pannello.classList.add('aperto');
  }, RIDUCI_MOTO ? 0 : RITARDO_PANNELLO);
}
function riempiPannello(chiave) {
  const info = HOTSPOT[chiave];
  document.getElementById('p-titolo').textContent = info.titolo;
  document.getElementById('p-testo').textContent = info.testo;
  const etichetta = document.getElementById('p-etichetta');
  if (etichetta) etichetta.textContent = `Ambiente ${String(info.n).padStart(2, '0')} di ${String(Object.keys(HOTSPOT).length).padStart(2, '0')}`;
  // fotografia dell'ambiente, caricata solo all'apertura del pannello (nessun peso in piu' all'avvio);
  // versione da 800 px o da 1600 px secondo lo schermo
  const foto = document.getElementById('p-foto');
  foto.replaceChildren();
  foto.classList.toggle('con-foto', !!info.foto);
  if (info.foto) {
    const img = new Image(), base = info.foto.replace(/\.webp$/, '');
    img.alt = info.alt || info.titolo; img.decoding = 'async';
    img.onload = () => img.classList.add('caricata');
    img.sizes = '(max-aspect-ratio: 1/1) 100vw, 440px';
    img.srcset = `${base}-800.webp 800w, ${base}.webp 1606w`;
    img.src = info.foto;
    foto.append(img);
  } else {
    foto.textContent = 'Fotografie in preparazione';
  }
}
// chiusura coerente con l'apertura: il foglio si ritira (breve, simmetrico) e solo dopo esce dal layout;
// `subito` quando la scena esce dallo schermo
function chiudiPannello(subito = false) {
  clearTimeout(attesaPannello);
  if (pannello.hidden) return;
  pannello.classList.remove('aperto');
  clearTimeout(attesaChiusura);
  if (subito || RIDUCI_MOTO) { pannello.hidden = true; return; }
  attesaChiusura = setTimeout(() => { if (!pannello.classList.contains('aperto')) pannello.hidden = true; }, DURATA_CHIUSURA);
}
document.getElementById('chiudi').addEventListener('click', () => chiudiPannello());
addEventListener('keydown', e => { if (e.key === 'Escape') chiudiPannello(); });

const proj = new THREE.Vector3();
const ray = new THREE.Raycaster();
let fotogramma = 0;
function aggiornaHotspot() {
  // utilizzabili solo in esplorazione; posizionati gia' nell'ultimo tratto dell'avvicinamento, dove compaiono
  // gradualmente (opacita' legata a --p nel CSS)
  const attivi = modo === 'esplora';
  const visibili = attivi || (modo === 'tour' && progressoTour() >= FINE_CAMERA - 0.1);
  // gli indicatori stanno nel contenitore sticky della scena: coordinate del canvas, e scorrono via con la scena
  const w = larg(), h = alt();
  const controllaOcclusione = rifugio && fotogramma % 12 === 0;
  for (const hs of elementiHot) {
    hs.el.tabIndex = -1;
    if (!visibili) continue;
    proj.copy(hs.pos).project(camera);
    const dietro = proj.z > 1;
    hs.el.hidden = dietro;
    if (dietro) continue;
    hs.sx = (proj.x * 0.5 + 0.5) * w; hs.sy = (-proj.y * 0.5 + 0.5) * h;
    if (controllaOcclusione) {
      const d = camera.position.distanceTo(hs.pos);
      ray.set(camera.position, hs.pos.clone().sub(camera.position).normalize());
      ray.far = d - 0.6;
      hs.visibile = ray.intersectObject(rifugio, false).length === 0;
      hs.el.classList.toggle('nascosto', !hs.visibile);
    }
    hs.el.tabIndex = attivi && hs.visibile ? 0 : -1;
  }
  if (!visibili) return;
  // solo presentazione: se due indicatori sullo schermo sono troppo vicini li allontana un poco,
  // cosi' le aree di tocco (44 px) non si sovrappongono
  const vis = elementiHot.filter(hs => !hs.el.hidden && hs.visibile);
  const MIN = 40;
  for (let passo = 0; passo < 3; passo++) {
    for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
      const a = vis[i], b = vis[j];
      let dx = b.sx - a.sx, dy = b.sy - a.sy; const d = Math.hypot(dx, dy);
      if (d >= MIN) continue;
      if (d < 0.01) { dx = 1; dy = 0; } else { dx /= d; dy /= d; }
      const s = (MIN - d) / 2;
      a.sx -= dx * s; a.sy -= dy * s; b.sx += dx * s; b.sy += dy * s;
    }
  }
  for (const hs of elementiHot) {
    if (hs.el.hidden || hs.sx === undefined) continue;
    hs.el.style.transform = `translate(${hs.sx}px, ${hs.sy}px) translate(-50%, -50%)`;
  }
}

// ---------- vincolo: la camera resta sopra il terreno ----------
const giu = new THREE.Raycaster();
// quota del suolo (terreno vicino e basamento del rifugio) sotto un punto: usata solo quando si calcola un volo
function quotaTerreno(x, z) {
  const ogg = [terrenoVicino, rifugio].filter(Boolean);
  if (!ogg.length) return null;
  giu.set(V(x, 500, z), V(0, -1, 0));
  const hit = giu.intersectObjects(ogg, false)[0];
  return hit ? hit.point.y : null;
}
function tieniSopraTerreno() {
  if (!terrenoVicino) return;
  giu.set(V(camera.position.x, 500, camera.position.z), V(0, -1, 0));
  const hit = giu.intersectObject(terrenoVicino, false)[0];
  if (hit && camera.position.y < hit.point.y + 1.6) camera.position.y = hit.point.y + 1.6;
}

// ---------- ciclo di disegno ----------
const diag = document.getElementById('diagnostica');
diag.hidden = !new URLSearchParams(location.search).has('diag');
let tPrec = performance.now(), fpsMedia = 60;
renderer.setAnimationLoop(ciclo);
function ciclo() {
  const ora = performance.now();
  const dt = (ora - tPrec) / 1000; tPrec = ora;
  fpsMedia = fpsMedia * 0.95 + (1 / Math.max(dt, 1e-3)) * 0.05;

  if (transizione) {
    const t = Math.min(1, (ora - transizione.t0) / (DURATA_TRANSIZIONE * 1000));
    stato = interpola(transizione.da, transizione.a, easing(t));
    applica(stato);
    if (t >= 1) { transizione = null; aggiornaRiflessi(); }
  }
  aggiornaFase();
  if (volo) {
    const t = Math.min(1, (ora - volo.t0) / (volo.durata * 1000)), k = morbido(t);
    camera.position.lerpVectors(volo.p0, volo.p1, k);
    camera.position.y += volo.arco * Math.sin(Math.PI * k);
    camera.quaternion.slerpQuaternions(volo.q0, volo.q1, k);
    camera.fov = THREE.MathUtils.lerp(volo.f0, volo.f1, k); camera.updateProjectionMatrix();
    if (t >= 1) { controls.target.copy(volo.t1p); camera.lookAt(volo.t1p); const fine = volo.fine; volo = null; if (fine) fine(); }
  } else if (modo === 'tour') {
    aggiornaProgressoCamera(dt);
    cameraTour();
  } else if (modo === 'esplora') {
    controls.update();
  }
  tieniSopraTerreno();
  cielo.position.copy(camera.position);
  renderer.info.reset();
  composer.render();
  aggiornaHotspot();
  fotogramma++;
  if (!diag.hidden && fotogramma % 30 === 0) {
    const i = renderer.info.render;
    diag.textContent = `${fpsMedia.toFixed(0)} fps · ${(i.triangles / 1000).toFixed(0)}k tri · ${i.calls} draw`;
  }
}

// accesso per la diagnostica dalla console del browser (solo prototipo)
window.__mulaz = { scene, camera, controls, renderer, materialiFinestre, portico, scegliAtmosfera, punti, ciclo, get modo() { return modo; }, composer, get ambiente() { return testAmbiente; },
  posaTour, progressoTour, apriHotspot, get volo() { return volo; }, get pCam() { return pCam; }, quotaTerreno, aggiornaProgressoCamera,
  saltaIntro() { /* il tour non ha piu' un'introduzione a tempo */ } };

// pagina: quando la scena 3D esce dallo schermo (scorrendo verso le sezioni) il disegno si ferma; lo stato
// (esplorazione, rotazione) resta com'e' e al ritorno si riprende dallo stesso punto
let inPausa = false;
window.scena3D = {
  get modo() { return modo; },
  // "Torna a esplorare il rifugio": la pagina e' gia' stata portata all'arrivo (sito.js); qui la camera torna subito alla
  // vista ravvicinata, senza ripetere l'avvicinamento
  tornaAEsplorare() { pCam = null; aggiornaFase(); vistaRavvicinata(true); },
  pausa(si) {
    si = !!si;
    if (si) chiudiPannello(true);
    if (si === inPausa) return;
    inPausa = si; tPrec = performance.now();
    if (!si) { pCam = null; pPrecedente = null; rientro = null; }   // rientrando nella scena la camera si allinea subito allo scorrimento
    renderer.setAnimationLoop(si ? null : ciclo);
    // rientrando nel tour si disegna subito la posa corrispondente allo scorrimento attuale: mai un fotogramma vecchio
    if (!si) ciclo();
  },
};

// il canvas prende le dimensioni del contenitore sticky: si ridisegna quando cambiano (finestra, rotazione, barra del browser)
new ResizeObserver(() => {
  const w = larg(), h = alt();
  if (!w || !h) return;
  camera.aspect = w / h;
  if (modo === 'esplora') camera.fov = fovEsplorazione();
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
}).observe(canvas);

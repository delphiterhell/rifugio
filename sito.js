// Rifugio delle Cime - la pagina attorno alla scena 3D: tour guidato dallo scorrimento, testata, menu, comparsa delle
// sezioni e convivenza tra lo scorrimento della pagina e l'esplorazione 3D. Nessuna libreria.
import { tour, sticky, progressoTour, corsaTour, FINE_CAMERA } from './tour.js';
const html = document.documentElement;
html.classList.add('js');
const canvas = document.getElementById('scena');
const primaSezione = document.getElementById('rifugio');
const testata = document.getElementById('testata');
const menu = document.getElementById('menu');
const apriMenu = document.getElementById('apri-menu');
const chiudiMenu = document.getElementById('chiudi-menu');
const RIDUCI_MOTO = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- interfaccia del tour ----------
// stesso valore che guida la camera (tour.js): --p regola titolo, avanzamento e invito finale; nessuno stato proprio
function aggiornaTour() {
  const p = progressoTour();
  tour.style.setProperty('--p', p.toFixed(4));
  // l'invito e' attivo solo nella sosta finale, finche' lo sticky e' agganciato (oltre la fine la scena sta gia' uscendo)
  const oltre = -tour.getBoundingClientRect().top - corsaTour();
  html.classList.toggle('arrivato', (p >= FINE_CAMERA - 0.04 && oltre <= 1) || RIDUCI_MOTO);
  // uscita verso le sezioni: 0 finche' lo sticky e' agganciato, 1 quando la scena e' uscita del tutto (stessa misura reale)
  const u = Math.min(1, Math.max(0, oltre / (sticky.offsetHeight || innerHeight)));
  html.style.setProperty('--u', RIDUCI_MOTO ? '0' : u.toFixed(4));
}
// un solo gestore dello scorrimento: tour (progresso, uscita) e parallasse leggono la stessa posizione della pagina
function suScorrimento() { aggiornaTour(); chiediParallasse(); }
addEventListener('scroll', suScorrimento, { passive: true });
addEventListener('resize', suScorrimento);

// "Salta il tour" (azione esplicita): un solo salto alla prima sezione, senza attraversare il percorso 3D
function vaiAllaPrimaSezione() {
  scrollTo({ top: primaSezione.getBoundingClientRect().top + scrollY - 72, behavior: 'instant' });
  primaSezione.querySelector('h2')?.setAttribute('tabindex', '-1');
  primaSezione.querySelector('h2')?.focus({ preventScroll: true });
}
document.getElementById('salta').addEventListener('click', e => { e.preventDefault(); vaiAllaPrimaSezione(); });

// ---------- scorrimento e scena 3D non si contendono l'input ----------
// La pagina non viene mai bloccata dall'esplorazione: la rotella scorre sempre il sito, le dita in verticale anche;
// la camera gira con il trascinamento (main.js: zoom con la rotella disattivato, touch-action pan-y sul canvas).
// Solo il menu a tutto schermo ferma lo scorrimento sotto di se'.
function bloccaPerMenu() { html.classList.toggle('bloccato', !menu.hidden); }

// smartphone: l'indicazione "Trascina per esplorare · Tocca un ambiente" sparisce alla prima interazione con la scena
// durante l'esplorazione (trascinamento, tocco di un ambiente, zoom); prima dell'arrivo i tocchi servono a scorrere
sticky.addEventListener('pointerdown', () => {
  if (document.body.classList.contains('esplora')) html.classList.add('esplorato');
}, { passive: true });

// la scena 3D si ferma quando il tour esce dallo schermo (nessun costo mentre si leggono le sezioni)
new IntersectionObserver(([v]) => window.scena3D?.pausa(!v.isIntersecting)).observe(tour);

// testata: trasparente sopra la scena, su carta chiara sopra le sezioni; lasciata la scena compare anche il comando
// per tornare a esplorare il rifugio
new IntersectionObserver(([v]) => {
  testata.classList.toggle('solida', !v.isIntersecting);
  html.classList.toggle('fuori-scena', !v.isIntersecting);
}, { rootMargin: '-80px 0px 0px 0px' }).observe(tour);

// "Torna a esplorare il rifugio" (azione esplicita): un solo salto all'arrivo, a meta' della sosta finale, senza
// ripercorrere l'avvicinamento; main.js riporta la camera alla vista ravvicinata con hotspot e controlli attivi
document.getElementById('torna-esplora').addEventListener('click', () => {
  const inizio = tour.getBoundingClientRect().top + scrollY;
  scrollTo({ top: inizio + corsaTour() * (FINE_CAMERA + 1) / 2, behavior: 'instant' });
  window.scena3D?.tornaAEsplorare();
  canvas.focus({ preventScroll: true });
});

// voce attiva nella navigazione
const voci = [...document.querySelectorAll('.voci a')];
const sezioni = voci.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const osservaVoce = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  voci.forEach(a => { if (a.getAttribute('href') === `#${e.target.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}), { rootMargin: '-45% 0px -50% 0px' });
sezioni.forEach(s => osservaVoce.observe(s));
new IntersectionObserver(([v]) => { if (v.isIntersecting) voci.forEach(a => a.removeAttribute('aria-current')); }, { rootMargin: '-45% 0px -50% 0px' }).observe(tour);

// ---------- menu per smartphone ----------
function apri() {
  menu.hidden = false; apriMenu.setAttribute('aria-expanded', 'true'); bloccaPerMenu();
  chiudiMenu.focus();
}
function chiudi(ridaiFuoco = true) {
  menu.hidden = true; apriMenu.setAttribute('aria-expanded', 'false'); bloccaPerMenu();
  if (ridaiFuoco) apriMenu.focus();
}
apriMenu.addEventListener('click', apri);
chiudiMenu.addEventListener('click', () => chiudi());
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => chiudi(false)));
menu.addEventListener('keydown', e => {
  if (e.key === 'Escape') { chiudi(); return; }
  if (e.key !== 'Tab') return;
  const f = [...menu.querySelectorAll('a, button')], primo = f[0], ultimo = f[f.length - 1];
  if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
  else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
});
matchMedia('(max-width: 960px)').addEventListener('change', q => { if (!q.matches && !menu.hidden) chiudi(false); });

// ---------- comparsa delle sezioni durante lo scorrimento ----------
// Titoli per righe: ogni parola diventa un elemento in linea (mai le singole lettere); al momento della comparsa si
// misura su quale riga cade, e le parole della stessa riga salgono insieme. Il testo del titolo non cambia.
function dividiInParole(el) {
  const testi = [];
  const giro = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (giro.nextNode()) testi.push(giro.currentNode);
  for (const t of testi) {
    const frammento = document.createDocumentFragment();
    for (const parte of t.textContent.split(/(\s+)/)) {
      if (!parte) continue;
      if (/^\s+$/.test(parte)) { frammento.append(parte); continue; }
      const s = document.createElement('span');
      s.className = 'parola'; s.textContent = parte;
      frammento.append(s);
    }
    t.replaceWith(frammento);
  }
  el.classList.add('a-righe');
}
function numeraRighe(el) {
  let cima = null, riga = -1;
  for (const s of el.querySelectorAll('.parola')) {
    const y = s.offsetTop;
    if (cima === null || y > cima + 4) { riga++; cima = y; }
    s.style.setProperty('--riga', riga);
  }
  return riga + 1;
}

const daRivelare = document.querySelectorAll('[data-rivela], [data-foto]');
if (RIDUCI_MOTO || !('IntersectionObserver' in window)) {
  daRivelare.forEach(e => e.classList.add('rivelato'));
} else {
  document.querySelectorAll('.sezione h2').forEach(dividiInParole);
  daRivelare.forEach(e => { if (e.matches('[data-rivela]') && e.querySelector(':scope > h2')) e.classList.add('con-titolo'); });
  const rivela = el => {
    el.querySelectorAll('.a-righe').forEach(h => { el.style.setProperty('--righe', numeraRighe(h)); });
    el.classList.add('rivelato');
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    rivela(e.target); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
  daRivelare.forEach(e => io.observe(e));

  // titolo d'apertura: le righe salgono quando la scena 3D e' pronta (dopo il caricamento dei caratteri)
  const titolo = document.querySelector('.hero h1');
  if (titolo) {
    dividiInParole(titolo);
    const avvia = () => document.fonts.ready.then(() => { numeraRighe(titolo); requestAnimationFrame(() => titolo.classList.add('rivelato')); });
    if (document.body.classList.contains('pronto')) avvia();
    else new MutationObserver((_, o) => { if (document.body.classList.contains('pronto')) { o.disconnect(); avvia(); } })
      .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
}

// ---------- parallasse leggero sui panorami ----------
// solo sugli elementi [data-parallasse] visibili, al massimo una volta per fotogramma; --par va da -1 (sopra) a 1 (sotto)
const parallasseAttiva = matchMedia('(min-width: 961px)');
const panoramiInVista = new Set();
let parallasseInAttesa = false;
function aggiornaParallasse() {
  parallasseInAttesa = false;
  const h = innerHeight;
  for (const el of panoramiInVista) {
    const r = el.getBoundingClientRect();
    const k = (r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2);
    el.style.setProperty('--par', Math.max(-1, Math.min(1, k)).toFixed(4));
  }
}
function chiediParallasse() {
  if (parallasseInAttesa || !panoramiInVista.size || !parallasseAttiva.matches) return;
  parallasseInAttesa = true;
  requestAnimationFrame(aggiornaParallasse);
}
if (!RIDUCI_MOTO && 'IntersectionObserver' in window) {
  const ioPar = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? panoramiInVista.add(e.target) : panoramiInVista.delete(e.target));
    chiediParallasse();
  });
  document.querySelectorAll('[data-parallasse]').forEach(el => ioPar.observe(el));
}

aggiornaTour();

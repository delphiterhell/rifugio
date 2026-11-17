// Rifugio delle Cime - la pagina attorno alla scena 3D: tour guidato dallo scorrimento, testata, menu, comparsa delle
// sezioni e convivenza tra lo scorrimento della pagina e l'esplorazione 3D. Nessuna libreria.
import { tour, progressoTour, corsaTour, FINE_CAMERA } from './tour.js';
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
  const agganciato = -tour.getBoundingClientRect().top <= corsaTour() + 1;
  html.classList.toggle('arrivato', (p >= FINE_CAMERA - 0.04 && agganciato) || RIDUCI_MOTO);
}
addEventListener('scroll', aggiornaTour, { passive: true });
addEventListener('resize', aggiornaTour);
aggiornaTour();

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

// ---------- comparsa leggera delle sezioni durante lo scorrimento ----------
const daRivelare = document.querySelectorAll('[data-rivela]');
if (RIDUCI_MOTO || !('IntersectionObserver' in window)) {
  daRivelare.forEach(e => e.classList.add('rivelato'));
} else {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('rivelato'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
  daRivelare.forEach(e => io.observe(e));
}

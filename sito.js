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

// ---------- due modalita' che non si disturbano ----------
// - pagina: rotella e dita scorrono il sito (e guidano il tour); i controlli 3D sono spenti, sul canvas touch-action pan-y;
// - esplorazione 3D (solo dall'invito finale, con lo sticky agganciato): la pagina resta ferma dov'e', rotella e dita
//   guidano solo la camera; "Esci dall'esplorazione" riattiva lo scorrimento. Nessuno scorrimento automatico.
function modalita() {
  const esplora = document.body.classList.contains('esplora') || document.body.classList.contains('in-volo');
  html.classList.toggle('bloccato', esplora || !menu.hidden);
  canvas.style.touchAction = esplora ? 'none' : 'pan-y';
}
new MutationObserver(modalita).observe(document.body, { attributes: true, attributeFilter: ['class'] });
modalita();

// la scena 3D si ferma quando il tour esce dallo schermo (nessun costo mentre si leggono le sezioni)
new IntersectionObserver(([v]) => window.scena3D?.pausa(!v.isIntersecting)).observe(tour);

// testata: trasparente sopra la scena, su carta chiara sopra le sezioni
new IntersectionObserver(([v]) => testata.classList.toggle('solida', !v.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe(tour);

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
  menu.hidden = false; apriMenu.setAttribute('aria-expanded', 'true'); modalita();
  chiudiMenu.focus();
}
function chiudi(ridaiFuoco = true) {
  menu.hidden = true; apriMenu.setAttribute('aria-expanded', 'false'); modalita();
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

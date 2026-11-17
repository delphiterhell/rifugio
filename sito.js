// Rifugio delle Cime - la pagina attorno alla scena 3D: tour guidato dallo scorrimento, testata, menu, comparsa delle
// sezioni e convivenza tra lo scorrimento della pagina e l'esplorazione 3D. Nessuna libreria.
const html = document.documentElement;
html.classList.add('js');
const canvas = document.getElementById('scena');
const tour = document.getElementById('inizio');
const primaSezione = document.getElementById('rifugio');
const testata = document.getElementById('testata');
const menu = document.getElementById('menu');
const apriMenu = document.getElementById('apri-menu');
const chiudiMenu = document.getElementById('chiudi-menu');
const RIDUCI_MOTO = matchMedia('(prefers-reduced-motion: reduce)').matches;

// altezza della schermata del tour = altezza della finestra (il renderer lavora su innerHeight). Su smartphone le piccole
// variazioni dovute alla barra del browser vengono ignorate, cosi' la pagina non salta mentre si scorre.
let ultimaL = 0, ultimaH = 0;
function misura() {
  if (innerWidth !== ultimaL || Math.abs(innerHeight - ultimaH) > 140) {
    ultimaL = innerWidth; ultimaH = innerHeight;
    html.style.setProperty('--h3d', `${innerHeight}px`);
  }
}
misura();

// ---------- progresso del tour ----------
// stesso calcolo usato da main.js per la camera: quanto della corsa della sezione (altezza - una schermata) e' stato scorso
function progresso() {
  const r = tour.getBoundingClientRect(), corsa = r.height - innerHeight;
  return corsa > 1 ? Math.min(1, Math.max(0, -r.top / corsa)) : 0;
}
// (gli eventi scroll arrivano gia' al ritmo dei fotogrammi: l'aggiornamento e' diretto e leggero, una sola variabile CSS)
function aggiornaTour() {
  const p = progresso();
  tour.style.setProperty('--p', p.toFixed(4));
  html.classList.toggle('arrivato', p > 0.94 || RIDUCI_MOTO);
}
addEventListener('scroll', aggiornaTour, { passive: true });
addEventListener('resize', () => { misura(); aggiornaTour(); });
aggiornaTour();

// "Salta il tour": si arriva direttamente alla prima sezione, senza attraversare (e quindi senza riprodurre) il percorso 3D
function vaiAllaPrimaSezione() {
  scrollTo({ top: primaSezione.getBoundingClientRect().top + scrollY - 72, behavior: 'instant' });
  primaSezione.querySelector('h2')?.setAttribute('tabindex', '-1');
  primaSezione.querySelector('h2')?.focus({ preventScroll: true });
}
document.getElementById('salta').addEventListener('click', e => { e.preventDefault(); vaiAllaPrimaSezione(); });

// ---------- due modalita' che non si disturbano ----------
// - pagina: rotella e dita scorrono il sito (e guidano il tour); i controlli 3D sono spenti, sul canvas touch-action pan-y;
// - esplorazione 3D: la pagina resta ferma alla fine del tour, rotella e dita guidano solo la camera; si esce con
//   "Esci dall'esplorazione" e lo scorrimento riprende.
function modalita() {
  const esplora = document.body.classList.contains('esplora') || document.body.classList.contains('in-volo');
  html.classList.toggle('bloccato', esplora || !menu.hidden);
  canvas.style.touchAction = esplora ? 'none' : 'pan-y';
}
new MutationObserver(modalita).observe(document.body, { attributes: true, attributeFilter: ['class'] });
modalita();
// l'esplorazione parte con la scena agganciata a tutto schermo, esattamente alla fine del percorso
document.addEventListener('click', e => {
  if (!e.target.closest('#esplora')) return;
  const fine = tour.getBoundingClientRect().top + scrollY + tour.offsetHeight - innerHeight;
  if (Math.abs(scrollY - fine) > 1) scrollTo({ top: fine, behavior: 'instant' });
}, true);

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

// Rifugio delle Cime - la pagina attorno alla scena 3D: testata, menu, comparsa delle sezioni e convivenza
// tra lo scorrimento della pagina e l'esplorazione 3D. Nessuna libreria.
const html = document.documentElement;
html.classList.add('js');
const canvas = document.getElementById('scena');
const scena = document.getElementById('inizio');
const testata = document.getElementById('testata');
const menu = document.getElementById('menu');
const apriMenu = document.getElementById('apri-menu');
const chiudiMenu = document.getElementById('chiudi-menu');
const RIDUCI_MOTO = matchMedia('(prefers-reduced-motion: reduce)').matches;

// altezza della prima schermata = altezza della finestra (il renderer lavora su innerHeight). Su smartphone le piccole
// variazioni dovute alla barra del browser vengono ignorate, cosi' la pagina non salta mentre si scorre.
let ultimaL = 0, ultimaH = 0;
function misura() {
  if (innerWidth !== ultimaL || Math.abs(innerHeight - ultimaH) > 140) {
    ultimaL = innerWidth; ultimaH = innerHeight;
    html.style.setProperty('--h3d', `${innerHeight}px`);
  }
}
misura();
addEventListener('resize', misura);

// due modalita' che non si disturbano:
// - pagina: rotella e dita scorrono il sito (i controlli 3D sono spenti fuori dall'esplorazione);
// - esplorazione 3D: la pagina resta ferma in cima, rotella e dita guidano solo la camera.
function modalita() {
  const esplora = document.body.classList.contains('esplora') || document.body.classList.contains('in-volo');
  html.classList.toggle('bloccato', esplora || !menu.hidden);
  canvas.style.touchAction = esplora ? 'none' : 'pan-y';
}
new MutationObserver(modalita).observe(document.body, { attributes: true, attributeFilter: ['class'] });
modalita();
// l'esplorazione parte sempre con la scena a tutto schermo
document.addEventListener('click', e => {
  if (e.target.closest('#esplora') && scrollY > 0) scrollTo({ top: 0, behavior: 'instant' });
}, true);

// la scena 3D si ferma quando esce dallo schermo (nessun costo mentre si leggono le sezioni)
new IntersectionObserver(([v]) => window.scena3D?.pausa(!v.isIntersecting)).observe(scena);

// testata: trasparente sul paesaggio, su carta chiara sopra le sezioni
new IntersectionObserver(([v]) => testata.classList.toggle('solida', !v.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe(scena);   // 80 > 72 di scroll-padding: arrivando da un link la testata e' gia' solida

// voce attiva nella navigazione
const voci = [...document.querySelectorAll('.voci a')];
const sezioni = voci.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const osservaVoce = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  voci.forEach(a => { if (a.getAttribute('href') === `#${e.target.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}), { rootMargin: '-45% 0px -50% 0px' });
sezioni.forEach(s => osservaVoce.observe(s));
new IntersectionObserver(([v]) => { if (v.isIntersecting) voci.forEach(a => a.removeAttribute('aria-current')); }, { rootMargin: '-45% 0px -50% 0px' }).observe(scena);

// menu per smartphone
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

// comparsa leggera delle sezioni durante lo scorrimento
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

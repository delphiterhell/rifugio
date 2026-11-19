// Rifugio delle Cime - unica sorgente di verita' per il tour guidato dallo scorrimento.
// Il progresso si ricava solo dalla posizione effettiva della sezione #inizio e dall'altezza reale del suo contenitore
// sticky: p = 1 coincide esattamente con il momento in cui lo sticky si sgancia e la scena lascia il posto alle sezioni.
// main.js (camera) e sito.js (interfaccia) leggono entrambi da qui: nessuno stato duplicato.
export const tour = document.getElementById('inizio');
export const sticky = tour.querySelector('.tour-sticky');

// distanza di scorrimento durante la quale lo sticky resta agganciato
export function corsaTour() { return Math.max(0, tour.offsetHeight - sticky.offsetHeight); }

// 0 = rifugio lontano, 1 = fine del tour (lo sticky si sgancia subito dopo)
export function progressoTour() {
  const corsa = corsaTour();
  // movimento ridotto: il tour e' una sola schermata, gia' all'arrivo (esplorazione subito disponibile)
  if (corsa < 1) return 1;
  return Math.min(1, Math.max(0, -tour.getBoundingClientRect().top / corsa));
}

// posizione di scorrimento assoluta della fine del tour (usata solo dai pulsanti espliciti)
export function fineTour() { return tour.getBoundingClientRect().top + scrollY + corsaTour(); }

// la camera completa il percorso all'80%: da qui l'esplorazione e' attiva da sola (hotspot e rotazione) e l'ultimo
// tratto e' una sosta stabile all'arrivo, prima che la scena lasci il posto alle sezioni fotografiche.
// Tutto cio' che compare all'arrivo (invito, hotspot) e' gia' pienamente visibile qui: niente di visibile e' inattivo.
// (0,85 con il tour piu' lungo: la sosta resta circa mezza schermata, senza tratti di scroll "a vuoto")
export const FINE_CAMERA = 0.85;

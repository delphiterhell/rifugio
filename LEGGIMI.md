# Rifugio delle Cime: sito con esplorazione 3D (Three.js)

Rifugio alpino immaginario. Repository: https://github.com/delphiterhell/rifugio

## Cielo stellato dell'ora blu (v0.13, in prova)

Backup: `Web_Prototipo_backup_v0.12`. Stelle procedurali nel fragment shader del cielo (`cieloMat`, main.js): dipendono
solo dalla direzione di vista, quindi stanno sulla volta senza parallasse e compaiono solo dove il cielo e' visibile.
Nessuna mesh o punto in piu'. Griglia sulle facce di un cubo (una stella al massimo per cella), due strati (molte deboli,
poche piu' luminose), densita' modulata a grande scala, lieve tinta per stella, ogni stella grande circa un pixel.
Visibilita' = parametro `stelle` dell'atmosfera (giorno 0, tramonto 0, ora blu 1) x altezza sull'orizzonte x buio del
cielo locale; nelle transizioni compaiono tardi e spariscono presto. Esclusa dai riflessi (PMREM). Esposizione invariata.

## Avvicinamento da drone (v0.12, in prova)

Backup: `Web_Prototipo_backup_v0.11`. Cause misurate prima della correzione: velocita' lungo il percorso variabile di 7
volte (legge 1/distanza: metri concentrati all'inizio), uno scatto di rotella spostava la camera fino a 7 m in un
fotogramma (camera funzione pura dello scroll, senza smorzamento), rotazione che si dimezzava a p = 0,37 (giunzione della
Catmull-Rom percorsa per parametro). Non FPS (4-6 ms per fotogramma), non OrbitControls (spenti nel tour).
- Tour 450svh (3,5 schermate di percorso), 400svh su verticale; arrivo a FINE_CAMERA = 0,85.
- Percorso per lunghezza d'arco (`getPointAt`) con tabella distanza->punto calcolata una volta per formato; distanza in
  progressione geometrica; andamento con partenza in movimento e frenata finale (`andamento`); leggero arco laterale.
- Smorzamento critico del progresso (`aggiornaProgressoCamera`, stile SmoothDamp, 0,55 s), mai oltre l'obiettivo;
  salti espliciti della pagina (>30% in un fotogramma) riallineano subito. L'esplorazione parte quando anche la camera e'
  arrivata. Nessuna allocazione per fotogramma nel tour.
- Rimossi gli occhielli numerati delle sezioni ("01 · Il rifugio"...) e "Ambiente 01 di 06" nelle schede.
Video: `anteprime/avvicinamento-drone-verifica.gif`.

## Smartphone (v0.11)

Backup: `Web_Prototipo_backup_v0.10`. Regole solo in `@media (max-width: 600px), (max-height: 500px) and (orientation: landscape)`:
il desktop non cambia. Homepage compatta; all'arrivo nessun titolo, solo "Trascina per esplorare · Tocca un ambiente"
(sparisce al primo tocco) e "Continua a scoprire"; comandi tondi a destra (zoom, vista ravvicinata); atmosfere compatte
solo in esplorazione; scheda ambiente dal basso max 45% (50% su telefoni bassi), di lato in orizzontale; sezioni con
titoli 32-40 px e testi 15,5-17 px. Verificato a 320x568, 375x667, 390x844, 430x932, 844x390 e movimento ridotto (simulato).

## Motion design (v0.10)

Backup: `Web_Prototipo_backup_v0.9`. Nessuna libreria aggiunta: solo CSS (transition, clip-path) e API native
(IntersectionObserver, requestAnimationFrame). Invariati GLB, terreno, luci, percorso della camera, foto, tipografia, palette.
- Sistema condiviso (`:root` in index.html): durate `--m-breve` 0,45 s, `--m-medio` 0,9 s, `--m-lungo` 1,3 s; curve
  `--e-entra` (decelerazione) e `--e-morbido` (andata e ritorno); passo `--sfalsa` 90 ms. `--lento` ora e' `--e-entra`.
- Uscita dalla scena: `--u` (0-1, sito.js) cresce solo dopo lo sgancio dello sticky; la scena scorre piu' lenta e si
  attenua, la sua interfaccia svanisce nel primo terzo, la carta sale con un bordo sfumato. Reversibile, legata allo scroll.
- Fotografie: `data-foto="maschera"` (ritratto, camera, stube, terrazza), `"panorama"` (maschera orizzontale),
  `"dissolvenza"` (secondarie). Parallasse `data-parallasse` solo su panorama del rifugio e copertina della stube
  (ingrandimento 10%, spostamento max 4%: mai bordi scoperti); spento sotto i 961 px.
- Titoli: parole raggruppate per riga (mai lettere), le righe salgono in sequenza; senza JS il titolo e' testo normale.
- Pannello hotspot: la camera parte subito, il foglio compare dopo 0,85 s, poi foto (+0,18 s), etichetta, titolo, testo;
  chiusura simmetrica 0,45 s; mai bloccante.
- Stati nascosti solo con `.js` (classe impostata subito in `<head>`); con `prefers-reduced-motion` tutto e' fermo e visibile.
- Corretto: su schermi verticali bassi (es. 383x553) l'invito d'arrivo copriva rifugio e punti; ora testo ridotto e zoom
  sotto la testata.

Verifica: sequenze misurate con `document.getAnimations()`, parallasse senza bordi scoperti, CLS 0, nessun errore in console.
Video (rallentato x3-x8 dove indicato): `anteprime/motion-design-verifica.gif`.

## Avvicinamento ed esplorazione in un'unica esperienza (v0.9)

Backup: `Web_Prototipo_backup_v0.8.1`. Il pulsante "Esplora gli ambienti" non esiste piu'.
- Fasi decise solo dal progresso dello scorrimento (`aggiornaFase()` in main.js, a ogni fotogramma):
  avvicinamento (p < 0,8, camera = `posaTour(p)`) ed esplorazione (p >= 0,8: hotspot cliccabili e rotazione attivi da soli).
  Il percorso della camera e' invariato; termina all'80% dello scorrimento invece che all'88%, cosi' la sosta
  all'arrivo e' stabile e tutto cio' che si vede (invito, hotspot) e' gia' utilizzabile.
- Gli hotspot compaiono gradualmente tra p = 0,7 e 0,8; nessun pannello si apre da solo.
- Hotspot e pannello stanno nel contenitore sticky della scena: scorrono via con essa.
- Lo scorrimento non e' mai bloccato: la rotella scorre sempre la pagina (zoom con la rotella disattivato), le dita in
  verticale anche (`touch-action: pan-y`); la rotazione si fa trascinando (in orizzontale sugli schermi touch).
  Zoom solo con i pulsanti + / − a destra; "Vista ravvicinata" riporta alla posa d'arrivo.
- "Continua a scoprire ↓" porta alla prima sezione; lasciata la scena compare "Torna a esplorare il rifugio", che salta
  direttamente all'arrivo con la vista ravvicinata e l'esplorazione attiva, senza ripetere l'avvicinamento.
- Risalendo sopra l'arrivo la camera, se era stata ruotata, rientra sul percorso con un raccordo sferico intorno al
  rifugio (0,6-1,6 s) invece di saltare; tornando alle sezioni e poi alla scena, la vista esplorata resta quella lasciata.
- Movimento ridotto: il tour e' una sola schermata gia' all'arrivo, esplorazione subito attiva (non verificato nel browser).

Verifica: Chrome (desktop) e pannello integrato in emulazione 375x812; video `anteprime/esplorazione-continua-verifica.gif`.

## Correzione strutturale del tour (v0.8.1)

Transizione 3D → sezioni instabile (la scena ricompariva, la camera saltava). Cause trovate:
1. il progresso usava `innerHeight`, ma lo sticky aveva un'altezza diversa (variabile JS `--h3d`, aggiornata a scatti,
   piu' `min-height`): lo sticky si sganciava prima o dopo p = 1;
2. uno stato camera duplicato e smorzato (`pTour`) inseguiva lo scroll: con scroll veloce la scena usciva prima che la
   camera arrivasse e, tornando indietro, la camera saltava;
3. dopo la pausa del rendering restava visibile un fotogramma vecchio;
4. la sosta all'arrivo durava circa il 6% della corsa;
5. il clic su "Esplora" faceva uno `scrollTo` calcolato su `innerHeight`; il canvas era dimensionato sulla finestra.

Correzione:
- `tour.js` e' l'unica sorgente di verita': `progressoTour()` = −top della sezione / (altezza sezione − altezza sticky).
  p = 1 coincide esattamente con lo sgancio dello sticky. Camera (main.js) e interfaccia (sito.js) leggono solo da qui.
- Altezze solo in CSS (`350svh` / sticky `100dvh`), nessuna misura JS.
- La camera e' una funzione pura del progresso (`posaTour(p)`): nessuno smorzamento, nessuno stato; avvicinamento con
  crescita percepita uniforme (interpolazione sulla distanza inversa); percorso completato a p = 0,88, poi sosta.
- Canvas dimensionato con ResizeObserver sul suo contenitore; al ritorno dalla pausa si disegna subito un fotogramma.
- Nessuno scorrimento automatico tranne i pulsanti espliciti ("Salta il tour", "Continua", voci del menu).
- "Salta il tour" sfuma con lo stesso `--p` che fa comparire l'invito finale: i due non si sovrappongono.

Verifica in Chrome (registro per fotogramma, oltre 12.000 fotogrammi): zero distacchi dello sticky prima di p = 1, zero
sezioni visibili prima della fine, zero ricomparse della scena; Salta il tour porta il bordo del tour esattamente sotto
la testata; nessun errore in console. Video: `anteprime/tour-scroll-verifica.gif`.

## Tour guidato dallo scorrimento (v0.8)

La copia di sicurezza della v0.7 è in `Web_Prototipo_backup_v0.7`.

- **Causa del problema precedente:**
  - la scena 3D era una normale sezione alta una schermata, con il canvas al suo interno, senza sticky e senza corsa di scorrimento: il primo scroll la portava via;
  - la camera della homepage si muoveva a tempo (75 s), senza alcun legame con lo scorrimento.
- **Struttura:**
  - `section#inizio.tour` è alta 3,5 schermate (3 su smartphone);
  - `div.tour-sticky` è alto una schermata, con `position: sticky; top: 0`, e contiene canvas, titolo, invito finale, "Salta il tour", linea di avanzamento e atmosfere;
  - nessun antenato ha `overflow` o `transform`.
- **Progresso:** `p = -top / (altezza − viewport)` della sezione.
  - In `main.js` (`progressoTour`, `posaTour`, `cameraTour`), `p` guida posizione e sguardo lungo due curve Catmull-Rom (dal punto lontano alla vista ravvicinata) e il campo visivo; c'è uno smorzamento breve, quindi la camera si ferma quando si ferma lo scroll e torna indietro risalendo.
  - In `sito.js`, `p` diventa la variabile CSS `--p`, che regola la dissolvenza del titolo, l'avanzamento e l'invito finale.
  - Non ci sono animazioni a tempo né eventi wheel intercettati.
- **Fine del tour:** compare l'invito "Esplora gli ambienti" / "Continua".
  - L'esplorazione si avvia esattamente alla fine del percorso e blocca lo scorrimento solo su `html`: su `body` sgancerebbe lo sticky.
  - "Esci dall'esplorazione" riporta la camera sul percorso e riattiva lo scorrimento.
- **Salta il tour:** porta subito alla prima sezione con un solo salto di scorrimento, senza riprodurre il movimento.
- **Movimento ridotto:** il tour è alto una sola schermata, senza percorso; restano visibili "Esplora gli ambienti" e "Continua".
- **Smartphone:** la fine del percorso è un po' più lontana (~27 m) e con lo sguardo abbassato, così il rifugio resta intero sopra l'invito.
- **Proporzioni delle sezioni:**
  - titoli `clamp(36px, 3,8vw, 60px)` (prima fino a 88 px), testo 16–17,5 px, griglia 1280 px;
  - fotografie con altezza massima relativa allo schermo;
  - sezioni circa il 22% più corte su desktop.
- **Anteprime:** `anteprime/tour_*`, `anteprime/sezioni_proporzioni_prima_dopo.jpg`.

## Sito (v0.7)

La copia di sicurezza della v0.6 è in `Web_Prototipo_backup_v0.6`. GLB, terreno, rocce, atmosfere, controlli e logica dell'esplorazione sono invariati.

- **Identità:** il nome è Rifugio delle Cime (titolo, metadati e Open Graph, testata, caricamento, esplorazione). La quota è 2.570 m, come sull'insegna della foto dell'ingresso.
- **Struttura:**
  - la scena 3D è la prima schermata;
  - sotto ci sono le sezioni Il rifugio, Le camere, La stube, Esperienze ("Vivere la montagna") e Come arrivare, poi il piè di pagina;
  - la testata è trasparente sul paesaggio e diventa "carta" sopra le sezioni, evidenziando la voce attiva;
  - su smartphone c'è un menu a pagina intera (Esc per chiudere, focus trattenuto).
- **Convivenza tra le due modalità** (`sito.js`):
  - **pagina:** rotella e dita scorrono il sito; sul canvas `touch-action: pan-y`, e i controlli 3D sono spenti;
  - **esplorazione:** la pagina torna in cima e si blocca, rotella e dita guidano solo la camera.
- **Prestazioni:**
  - quando la scena esce dallo schermo il disegno si ferma (`scena3D.pausa`);
  - le foto delle sezioni sono `loading="lazy"` con `srcset` 800/1600 px in WebP;
  - nessuna libreria nuova.
- **Pannello degli hotspot:** fotografia al vivo, etichetta "Ambiente 0n di 06", titolo e testo su carta chiara, chiusura circolare (anche con Esc).
- **Immagini:**
  - `foto/*-800.webp` sono le versioni ridotte;
  - `foto/rifugio-tramonto*.webp` è un'immagine del modello 3D;
  - le foto "Dettagli della sala" e "Panorami dolomitici" sono ancora segnaposto.
- **Anteprime:** `anteprime/sito_*`.

# Storico del prototipo

Prima versione funzionante dell'architettura A, descritta in `LiDAR_Research\analisi\web\ARCHITETTURA_WEB_A.md`.

## Avvio

```
node serve.mjs 5173
```

Poi apri http://localhost:5173. Serve Node.js e nessuna dipendenza. Three.js 0.169.0 viene caricato da cdn.jsdelivr.net, quindi è necessaria la connessione a internet.

## Contenuto

| File | Contenuto | Peso |
|---|---|---|
| `asset/rifugio_web.glb` | Rifugio semplificato (96.759 triangoli, texture 2K JPEG, Draco), 3 vetri della veranda (variante B approvata), pannelli delle finestre 12, 5, 6 e timpano sinistro, punti degli hotspot e della lampada del portico | 1,95 MB |
| `asset/terreno_web.glb` | Terreno LiDAR Near v2: vicino ±152 m a passo 2 m (46k triangoli), lontano su tutta l'estensione a passo 8 m (121k triangoli) | 0,87 MB |
| `asset/roccia_*_1k.jpg` | Marble Cliff 05 (Poly Haven), diffusa e normale, ridotte a 1K | 0,6 MB |
| `index.html`, `main.js` | Scena, atmosfere, camera, hotspot, interfaccia | — |
| `strumenti/` | Script Blender usati per l'esportazione (il GLB originale non viene modificato) | — |

## Fotografie negli hotspot

Le fotografie sono in `foto/` (WebP 1607×979, 0,36–0,46 MB ciascuna; copie dei file in `Mulaz_Cinematic`):
- `terrazza.webp` → Terrazza e portico;
- `stube.webp` → Stube;
- `cameradaletto.webp` → Camere al primo piano;
- `ingresso.webp` → Ingresso (attenzione: l'insegna nella foto dice "Rifugio delle Cime, m. 2570");
- `solarium.webp` → Solarium;
- `camerata.webp` (copia di `camerata2.webp`) → Camerata nel sottotetto.

Si caricano solo quando si apre il pannello, con una breve dissolvenza, quindi il peso all'avvio non cambia. Tutti e sei gli hotspot hanno ora una fotografia. `serve.mjs` ora serve anche il tipo `.webp`.

## Versione 0.6 (test): materiali del terreno

La copia di sicurezza della v0.5 è in `Web_Prototipo_backup_v0.5`. Cambia solo lo shader del terreno in `ambiente.js`; GLB, rocce, camere, interfaccia e luci sono invariati.

- **Classificazione:**
  - le superfici sono distinte dalla pendenza della mesh LiDAR: pareti oltre ~45–50°, ghiaioni a 25–45°, ripiani sotto;
  - dalla homepage circa il 43% del terreno lontano supera i 45°;
  - i confini sono mossi da rumore a grande scala, e i ghiaioni sono "a lingue", non su tutti i pendii medi.
- **Pareti:**
  - proiezione triplanare con le due proiezioni verticali, per eliminare lo stiramento della texture proiettata dall'alto;
  - dolomia più chiara e poco satura;
  - strati orizzontali ondulati e fratture/colate verticali, letti da livelli di mipmap sfocati;
  - la normal map stirata è attenuata.
- **Ghiaioni:** più chiari e granulosi.
- **Ripiani:** variazioni ampie di luminosità; una variazione cromatica calda/fredda ampia è applicata a tutto il terreno.
- **Prestazioni** (GPU integrata, render sincronizzati, mediana):
  - 1920×1080: homepage ~45 ms contro 39–40 ms della v0.5 (+12–15%); vista ravvicinata ~44 ms contro ~41 ms;
  - 375×812: 20–21 ms contro 17–22 ms (misura rumorosa).
- **Confronti:** `anteprime/v06_*`.

## Versione 0.5 (test): distribuzione geologica delle rocce

La copia di sicurezza della v0.4 è in `Web_Prototipo_backup_v0.4`.

- **Cenge:** 42 gradini continui e irregolari lungo le curve di livello, in un'unica geometria.
- **Affioramenti isolati:** 30.
- **Massi caduti:** 130, simulati rotolando dalle pareti; parte è sui coni detritici, più grandi verso il piede.
- **Pietre:** circa 430 (`InstancedMesh`).
- **Ghiaioni:** chiari al piede delle pareti; ombre di contatto nelle maschere del terreno.
- **Draw call:** affioramenti e massi in un `BatchedMesh` (una chiamata).
- **Triangoli:** circa 26.700 in più.
- **Confronti:** `anteprime/v05_*`.

## Versione 0.4 (test): sentiero, massi e detriti

La copia di sicurezza della v0.3 è in `Web_Prototipo_backup_v0.3`. GLB, texture, illuminazione, homepage e interfaccia sono invariati. Il test è contenuto in un file nuovo, `ambiente.js` (27 KB); `main.js` cambia di poche righe.

- **Analisi:**
  - fatta sulla griglia LiDAR a 2 m;
  - il rifugio sta su un piccolo altopiano a circa 1 m di quota;
  - a sud e a sud-est il terreno scende ripido verso una valle a −70 m;
  - a nord-ovest salgono falde detritiche (27–40°) fino al piede delle pareti;
  - dalla homepage la camera è all'altezza del rifugio, quindi il terreno entro 150 m si vede quasi radente: si leggono soprattutto la salita a nord-ovest e il fronte del rifugio.
- **Sentiero:**
  - il tracciato è stato calcolato sul terreno con una ricerca a pendenza limitata, poi addolcito e reso irregolare;
  - tratto A, dalla valle a sud-est fino al fronte del rifugio: 257 m, 71 m di dislivello;
  - tratto B, dal rifugio verso le falde a nord-ovest: 244 m, 51 m di dislivello;
  - un breve raccordo porta ai gradini della terrazza;
  - pendenza media 25–28%; su tratti di 4 m il 95% del percorso è sotto il 40% e il massimo è 49% (sentiero alpino EE);
  - la traccia è larga 0,7–1,25 m, discontinua, più chiara e liscia del terreno, con il bordo appena più scuro;
  - non c'è geometria nuova: è una maschera generata nel browser e letta dallo shader del terreno.
- **Massi:**
  - 72 su desktop, 48 su smartphone, in 4 forme generate (blocchi spaccati a facce piatte), una sola `InstancedMesh` per forma;
  - si concentrano a gruppi al piede delle pareti e sulle falde, privilegiando le aree visibili dalla homepage e dall'esplorazione;
  - entro 60 m dal rifugio sono alti al massimo 0,9 m, per non interferire con l'orbita della camera.
- **Detriti:**
  - 900 pietre su desktop, 420 su smartphone, in 3 forme;
  - si trovano ai piedi dei massi (soprattutto a valle), in 28 accumuli sulle falde e lungo i bordi del sentiero.
- **Materiali:**
  - variazioni leggere: roccia compatta più scura sui pendii ripidi, ghiaione più chiaro e a grana fine, pietrisco attorno ai massi, ombra di contatto sotto i massi;
  - tutte le variazioni restano dentro l'area del test (x da −152 a 72, z da −152 a 152), sfumate sui bordi: torre e pareti lontane sono identiche;
  - è riusata la texture di roccia già presente, senza file nuovi.
- **Prestazioni:**
  - la costruzione all'avvio richiede circa 0,3 s su smartphone e 0,5–0,6 s su desktop in questo browser (una sola volta, durante il caricamento);
  - il disegno costa 15 draw call e circa 35k triangoli in più (contando le ombre);
  - il tempo di disegno resta paragonabile: homepage 33–38 ms contro 30–33 ms, esplorazione 39–40 ms in entrambi i casi (GPU integrata, 1920×1080, misure con sincronizzazione).
- **Confronto:**
  - `?senza-ambiente` nell'indirizzo carica la scena senza il test;
  - `__mulaz.ambiente.mostra(false | true | 2)` lo spegne, lo riaccende o mostra la diagnostica delle zone;
  - immagini prima/dopo in `anteprime/v04_*`.

## Versione 0.3: sito editoriale

La copia di sicurezza della v0.2 è in `Web_Prototipo_backup_v0.2`. GLB e texture sono identici (hash verificati); cambiano solo `index.html` e `main.js` (+4,3 KB in tutto).

- **Stile:**
  - testo avorio caldo, interfaccia antracite, accenti rame e sabbia molto discreti;
  - titoli in Cormorant Garamond, testo e navigazione in Inter.
- **Homepage:**
  - orizzontale: camera bassa a ~80 m; torre del Pradidali intera contro il cielo, rifugio piccolo nel terzo inferiore destro, titolo a sinistra;
  - verticale: titolo in alto, rifugio in basso, pulsante fisso in fondo;
  - movimento iniziale di 75 s, quasi impercettibile, con curva sinusoidale.
- **Testi:** "Pale di San Martino · 2.280 m", RIFUGIO MULAZ, "Un luogo sospeso tra le Dolomiti.", ESPLORA IL RIFUGIO. Compaiono in sequenza con una dissolvenza lenta.
- **Esplorazione:**
  - il titolo sfuma e la camera vola in 5,2 s alla vista dei 30 m (più vicina in verticale);
  - curva smootherstep, rotazione interpolata e arco che evita il terreno;
  - gli hotspot compaiono solo a questo punto.
- **Distanza minima:** 12 m dal centro del rifugio, sia nell'orbita sia negli avvicinamenti agli hotspot (12,5 m).
- **Hotspot:**
  - punti avorio di 7 px (9 px su touch), senza numeri;
  - area di tocco di 44 px;
  - nome in corsivo al passaggio del mouse;
  - spostati di lato in modo da non coprire finestre e porte.
- **Interfaccia di esplorazione:** "— Rifugio Mulaz" in alto a sinistra torna alla homepage, "Ricentra" è in alto a destra, il selettore delle atmosfere è testuale con una sottolineatura rame.
- **Accessibilità:** con `prefers-reduced-motion` animazioni e voli diventano quasi istantanei.

## Versione 0.2: homepage cinematografica

La copia di sicurezza della v0.1 funzionante è in `Web_Prototipo_backup_v0.1`.

- **Homepage a tutto schermo:**
  - lento avvicinamento di circa 32 s;
  - in orizzontale la camera va da ~65 m a ~42 m dal rifugio: rifugio nel terzo inferiore destro, torre del Pradidali come sagoma contro il cielo;
  - in verticale va da ~75 m a ~54 m: rifugio intero in basso, torre in alto;
  - a fine movimento resta un respiro appena percettibile.
- **Testi:** titolo RIFUGIO MULAZ, sottotitolo "Tra le pareti delle Dolomiti, lontano dal rumore.", pulsante ESPLORA IL RIFUGIO.
- **ESPLORA IL RIFUGIO:** la camera si avvicina in 3,8 s, il titolo sfuma e compaiono hotspot, marchio e comandi (Vista iniziale, Home). In verticale la vista di esplorazione è più vicina (~19 m).
- **Home:** riporta la camera all'inquadratura della homepage.
- **Hotspot:** piccoli anelli con punto centrale e nome al passaggio del mouse.
  - Su touch c'è un'area di tocco di 44 px invisibile; se due indicatori sono troppo vicini sullo schermo vengono allontanati.
  - Logica e testi sono invariati.
- **Atmosfere:** selettore discreto in basso a destra (centrato su smartphone).
- **Diagnostica** (fps e triangoli): si attiva con `?diag` nell'indirizzo.
- **Accessibilità:** rispetta `prefers-reduced-motion`; non ci sono librerie nuove (solo i font Google Cormorant Garamond e Inter).

## Funzioni

- **Tre atmosfere:** giorno, tramonto e ora blu, con transizione morbida di 1,8 s. Cambiano sole, cielo, nebbia, luce d'ambiente, esposizione, finestre, lampada del portico e bagliore.
  - I valori di riferimento vengono dalle scene Unreal approvate.
  - Giorno: sole a 210°/50°, come in Mulaz_26.
  - Tramonto: sole a 245°/4°, come in Mulaz_27 2b.
  - Ora blu: sole a −3,5°, come in Mulaz_28 B, con finestre e portico accesi.
- **Avvicinamento iniziale:** volo automatico fino alla vista della Camera_Closeup_30m. Il pulsante "Vista iniziale" la ripristina.
- **Orbita limitata:**
  - distanza 9–60 m;
  - azimut da −55° a +120° rispetto al sud;
  - inclinazione 25–84°;
  - la camera resta sempre sopra il terreno.
- **Sei hotspot HTML** (terrazza, ingresso, stube, camere, sottotetto, solarium): si nascondono quando il rifugio li copre. Il clic avvicina la camera e apre un pannello con un segnaposto per le foto.
- **Smartphone:** campo visivo adattato allo schermo verticale, risoluzione limitata a 1,5×, ombre a 1024 px, controlli touch.

## Limiti noti (prossimi passi)

1. **Luce in tempo reale:** le ombre delle montagne al tramonto non ci sono. La luce precalcolata in Cycles, prevista dall'architettura A, è il passo successivo.
2. **Terreno:** la texture è proiettata dall'alto, quindi sulle pareti verticali si stira e la ripetizione si nota.
3. **Contenuti:** le fotografie degli ambienti non esistono ancora; testi e foto sono segnaposto.
4. **Compressione:** le texture non sono ancora compresse per la GPU (KTX2).

# VéloLab.2 : analyse de performance cycliste (Windows)

## Lancer
1. Décompresse le dossier, double-clique sur `Lancer.bat` (ou ouvre `index.html` avec Chrome / Edge récent).
2. Les graphiques utilisent Chart.js (chargé depuis Internet au premier lancement). Pour un usage hors ligne,
   enregistre https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js dans le dossier `lib/`
   sous le nom `chart.umd.min.js`.

## Importer ses données (uniquement le zip)
Strava > photo de profil > Paramètres > Mon compte > « Télécharger ou supprimer votre compte » > « Demander votre archive ».
Tu reçois un e-mail avec le .zip. Ne le décompresse pas : onglet **Importer**, glisse-le dans la zone.
L'analyse des traces prend quelques minutes la première fois (barre de progression), puis tout est sauvegardé localement.
Un nouvel export plus tard n'ajoute que les nouvelles sorties (doublons ignorés).
Options avancées : un `activities.csv` seul, ou des fichiers .fit / .gpx / .tcx isolés.

## Onglets
Tableau de bord · Activités (fiche détaillée, graphiques synchronisés, carte, efforts) · Courbe de puissance
(18 durées, W et W/kg, comparaison de périodes, records après fatigue) · Physiologie (FTP, CP/W′, zones) ·
Progression (A contre B, toutes les années) · Charge & fatigue (CTL/ATL/TSB) · Comparateur · Graphiques
(laboratoire + mini-coach) · Objectifs · Records · Calendrier · Carte · Bilans & questions · Paramètres · Importer.

## Mini-coach
À côté des graphiques, il lit les données affichées (tendances, points atypiques, nom et profil de la sortie).
Les interprétations qui reposent sur une supposition portent l'étiquette « hypothèse ».

## Installateur .exe
Installe Node.js, puis dans ce dossier : `npm install` puis `npm run dist` (résultat dans `dist/`). `npm start` : fenêtre native.

## Fiabilité et limites
- Aucune valeur n'est inventée. Étiquettes : mesuré / estimé (FTP, CP, W′) / calculé (TSS, CTL…). La VO2max n'est jamais estimée : saisie manuelle.
- Zones de puissance et FC calculées à partir d'histogrammes (tranches de 10 W et 5 bpm), donc approximatives.
- Pas de fond de carte (fonctionne hors ligne). Poids et VO2max sont à saisir dans Paramètres.
- Testé avec ton vrai CSV et des fichiers FIT synthétiques ; pas encore avec de vraies traces Garmin/Wahoo ni sur Windows.
- L'affichage réel des graphiques Chart.js n'a pas pu être contrôlé dans mon environnement (Chart.js indisponible hors ligne).

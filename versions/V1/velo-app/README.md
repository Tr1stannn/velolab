# VéloLab : analyse de sorties vélo (Windows)

## Lancer l'application (le plus simple, sans installation)
1. Décompresse le dossier `velolab` où tu veux.
2. Double-clique sur `Lancer.bat` (ou ouvre `index.html` avec Chrome, Edge ou Firefox).
3. Les graphiques utilisent la bibliothèque Chart.js, chargée depuis Internet au premier lancement.
   Pour un usage 100 % hors ligne : télécharge https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js
   et enregistre-le dans le dossier `lib/`.

## Importer ses activités
1. Strava : Paramètres > Mon compte > « Télécharger ou supprimer votre compte » > « Demander votre archive ».
2. Dans le zip reçu, sors `activities.csv` (français ou anglais, les deux fonctionnent).
3. Dans VéloLab : onglet « Import / Export », glisse le fichier ou choisis-le.
4. Tout est calculé automatiquement et sauvegardé sur l'ordinateur. Réimporter un CSV plus récent
   ajoute uniquement les nouvelles sorties (doublons ignorés). Les problèmes de lecture sont listés à l'écran.

## Autre utilisateur
Il copie le dossier, lance `Lancer.bat` et importe son propre CSV : ses données restent dans son navigateur,
séparées des tiennes. Rien n'est envoyé sur Internet.

## Créer un vrai installateur .exe
Prérequis : Node.js (https://nodejs.org). Dans le dossier :
    npm install
    npm run dist
Le dossier `dist/` contiendra l'installateur Windows et une version portable (.exe).
Pour tester en fenêtre native sans installateur : `npm start`.

## Limites connues
- Pas de carte : le CSV Strava ne contient aucune coordonnées GPS (elles sont dans les fichiers .gpx/.fit du dossier `activities/`).
- Pas de records de puissance par durée (5 s, 20 min…) : même raison, il faut les traces détaillées.
- Les questions/bilans sont calculés localement par règles, sans IA externe ; ils ne couvrent que les thèmes listés dans l'onglet.

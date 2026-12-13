# VéloLab.3 : analyse cycliste + My Flex Wrapped (Windows)

## Lancer
Décompresse le dossier, double-clique sur `Lancer.bat` (ou ouvre `index.html` avec Chrome / Edge récent).
Les graphiques utilisent Chart.js, chargé depuis Internet au premier lancement. Pour un usage hors ligne, enregistre
https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js dans `lib/` sous le nom `chart.umd.min.js`.

## Importer (uniquement le zip)
Strava > photo de profil > Paramètres > Mon compte > « Télécharger ou supprimer votre compte » > « Demander votre archive ».
Reçois l'e-mail, télécharge le .zip, ne le décompresse pas : onglet **Importer**, glisse-le dans la zone.
Un export plus récent n'ajoute que les nouvelles sorties.

## Nouveautés de la V3
- **My Flex Wrapped** (Outils) : chronologie de toutes tes sorties, et concepteur de visuels (modèles, 9 styles, fonds, couleurs,
  effets, glisser-déposer, calques) avec assistant local en français, variantes, annuler/rétablir, créations enregistrées.
  Exports PNG nets (standard ou ×2), fond transparent, tracé GPS seul sans fond ; formats Story, Portrait, Carré, Paysage.
- **Navigation personnalisable** : bouton « ✏️ Modifier » (glisser-déposer des groupes et onglets, titres modifiables, « Cacher »).
- **Engrenage ⚙ sur chaque page d'analyse** : afficher/masquer, réordonner, largeur, présets, réinitialisation. Enregistré automatiquement.
- **Recherche intelligente** (barre du haut) : ex. « ma puissance du 13/08/2025 en fonction de mon BPM » propose plusieurs graphiques ouvrables.
- **Sorties inhabituelles** : curseur de niveau, 14 tris, filtres (période, distance, durée, type, niveau), explication de chaque score, « vérifiée ».
- **Carte** : fond Plan, Satellite ou Aucun fond. **Calendrier** : bulle au survol, clic pour ouvrir la sortie.
- **Graphiques** : favoris nommés/renommables, période rapide, granularité jour. Section « Nous contacter » en bas.

## Installateur .exe
Installe Node.js, puis `npm install` et `npm run dist` (résultat dans `dist/`). `npm start` : fenêtre native.

## Limites connues
- Les fonds de carte (Plan : CARTO/OpenStreetMap, Satellite : Esri) demandent Internet ; hors connexion, la carte reste en « Aucun fond ». Non testés ici (pas de réseau).
- L'assistant du concepteur est local : il comprend un vocabulaire riche mais pas toute phrase. Aucun service IA externe.
- Polices : celles de Windows (Segoe UI) ; le rendu exact peut différer légèrement sur d'autres systèmes.
- Pas de météo ni de « centre de statut » (inexistants dans l'application).
- Testé avec ton CSV réel et des traces FIT synthétiques ; l'affichage réel des graphiques Chart.js et le lancement sous Windows restent à confirmer chez toi.

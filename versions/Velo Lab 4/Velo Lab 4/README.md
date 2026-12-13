# VéloLab.4 : analyse cycliste + My Flex Wrapped (Windows)

## Lancer
Double-clique sur **`Lancer.bat`** : un petit serveur local démarre (fenêtre réduite) et l'application s'ouvre dans ton navigateur
(http://localhost:8765). C'est ce qui permet aux fonds de carte de se charger. Ferme la fenêtre « VeloLab » pour arrêter.
Si besoin : `Lancer-direct.bat` ouvre le fichier directement (les fonds de carte peuvent alors être bloqués).
**Important :** comme l'adresse change (fichier → localhost), les données d'une version précédente ne sont pas visibles :
réimporte ton export.zip (ou restaure une sauvegarde .json depuis Paramètres).
Chart.js se charge depuis Internet au premier lancement ; pour un usage hors ligne, place `chart.umd.min.js`
(https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js) dans `lib/`.

## Importer
Strava > photo de profil > Paramètres > Mon compte > « Télécharger ou supprimer votre compte » > « Demander votre archive ».
Télécharge le .zip reçu par e-mail, ne le décompresse pas : onglet **Importer**.

## Nouveautés de la V4
- **Barre du haut** : Ctrl+K. Réponses (« ma plus longue sortie ? », « km en 2025 »), actions (« mon poids est 72 kg », « cache l'onglet objectifs »,
  « ajoute la charge au tableau de bord », « fond de carte satellite », « compare 2024 et 2025 »), filtres (« sorties de plus de 100 km »),
  création de visuels, graphiques. Taper « aide » pour des exemples. Les actions qui modifient des données demandent un clic de confirmation.
- **Bouton « Personnaliser » en haut à droite** de chaque page : panneau avec interrupteurs, glisser-déposer, largeurs, présets.
- **Tableau de bord à widgets** : ajoute, place (glisser-déposer), redimensionne ou retire 17 indicateurs et 15 blocs.
- **Navigation** : mode « Modifier » repensé (cartes de groupes, ▲▼, glisser avec repère d'insertion, renommer, cacher, ajouter/supprimer un groupe) et groupes repliables.
- **Records** : cartes visuelles par catégorie, progression de l'année, records battus récemment, séries (meilleur mois, série de jours).
- **Carte** : Plan, Relief, Satellite, Aucun fond, avec repli automatique entre fournisseurs gratuits.
- **My Flex Wrapped** : panneau à onglets, aperçus des modèles, poignée de redimensionnement, aimantation et guides, flèches/Suppr/Ctrl+Z, verrouillage, alignement et organisation de la composition, zones masquées Story, JPG et copie.
- Mode d'affichage **Compact**, calculs mis en cache.

## Limites connues
- Fonds de carte : Internet requis ; non testés dans mon environnement. L'état du fond s'affiche sous la carte.
- Assistant et barre du haut : règles locales en français, sans service IA externe.
- Testé avec ton CSV réel et des traces FIT synthétiques ; l'affichage réel des graphiques Chart.js et `serve.ps1` (PowerShell) restent à confirmer sous Windows.

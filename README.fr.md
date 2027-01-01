<p align="center"><img src="assets/banner.png" alt="openLife : alimentation, sport, sommeil et cœur dans une seule app. Gratuit, open source, sur ton propre serveur."></p>

<div align="center">

[![Checks](https://github.com/MrTheSkream/openLife/actions/workflows/checks.yml/badge.svg)](https://github.com/MrTheSkream/openLife/actions/workflows/checks.yml)
[![Licence: AGPL-3.0](https://img.shields.io/badge/licence-AGPL--3.0-1f3fd6)](LICENSE)
![Android 8 or newer](https://img.shields.io/badge/Android-8%2B-0b7d70)
![Self-hosted](https://img.shields.io/badge/self--hosted-Docker-6a43d9)

[English](README.md) · **Français**

[Démo](https://mrtheskream.github.io/openLife/) · [Fonctions](#fonctions) · [Installer](#installer) · [App Android](#app-android) · [Connecter Claude](#connecter-un-assistant) · [Documentation](#documentation) · [Nouveautés](CHANGELOG.md)

</div>

Quand on prend soin de soi, on finit souvent avec une app pour les repas, une pour la salle, une pour le sommeil et une pour la balance, et aucune ne parle aux autres. openLife réunit tout au même endroit, sur un serveur qui t’appartient. Sans pub, sans pistage, sans abonnement.

> [!NOTE]
> openLife est jeune et évolue vite. Garde une sauvegarde et attends-toi à des changements.

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/fr-today-dark.png"><img src="assets/screenshots/fr-today-light.png" width="196" alt="Aujourd’hui : ce qu’il reste à manger, la nuit, les pas, le pouls, le poids et la séance prévue"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/fr-session-dark.png"><img src="assets/screenshots/fr-session-light.png" width="196" alt="Une séance en cours, avec les séries à cocher et le minuteur de repos"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/fr-sleep-dark.png"><img src="assets/screenshots/fr-sleep-light.png" width="196" alt="Sommeil : la dernière nuit avec ses phases, et la semaine"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/fr-weight-dark.png"><img src="assets/screenshots/fr-weight-light.png" width="196" alt="Poids : les pesées en points et la tendance en ligne"></picture>
</p>

<p align="center"><a href="https://mrtheskream.github.io/openLife/"><img src="assets/demo.gif" width="260" alt="Un repas écrit en une phrase, une séance avec un record, les muscles travaillés, le poids et la nuit"></a></p>

**[Essaie-la dans ton navigateur](https://mrtheskream.github.io/openLife/)**, sans compte ni installation. Les données sont inventées et restent sur ton appareil.

## Pourquoi openLife

- **Toute la journée sur une ligne.** Ta nuit, tes repas et ta séance sont sur les mêmes 24 heures : tu vois comment ils s’enchaînent.
- **Il mesure ce que tu brûles vraiment.** Les formules devinent. openLife compare ce que tu as mangé à l’évolution de ton poids, et te dit à quel point il est sûr.
- **Il explique ses chiffres.** Chaque objectif de calories et chaque poids conseillé vient avec sa raison.
- **Ton assistant peut s’en servir.** Claude, ou tout assistant compatible MCP, peut lire tes données et noter le repas que tu viens de décrire.
- **Il est à toi.** Un petit conteneur, un fichier de base de données, un export complet à tout moment.

## Fonctions

### Alimentation
- 13 700 aliments en français et en anglais, jusqu’à 30 nutriments, issus de cinq tables officielles, tous trouvables sans réseau. Les 3 400 aliments du quotidien de Ciqual 2025 passent d’abord, puis la Suisse, le Canada, le Royaume-Uni et les États-Unis pour les plats du reste du monde. Chaque aliment dit [d’où viennent ses valeurs](docs/FOODS.md)
- Produits de marque et scan de code-barres avec Open Food Facts : Nutri-Score, NOVA, alerte allergènes
- Un repas écrit ou dit avec tes mots : « deux œufs, 150 g de pommes de terre et une demi courgette »
- Tes propres tables d’aliments, ou une table partagée avec tout le serveur
- Recettes écrites, collées en liste ou lues depuis un lien, repas enregistrés, gamelle du lendemain
- Une journée proposée à partir de tes vrais repas, et la liste de courses qui va avec
- Vitamines et minéraux, avec « données manquantes » plutôt qu’une fausse alerte, et où trouver chacun dans une portion habituelle
- Une photo de l’assiette ou d’une étiquette lue par l’IA que tu choisis (Anthropic, un service compatible OpenAI, ou Ollama chez toi), ou la réponse de n’importe quelle IA collée. Toujours vérifiée par toi avant de compter
- Un plan de repas par jour de semaine à cocher, ce qui rentre encore d’après ce que tu manges vraiment, ce qui va d’habitude avec
- Macros en grammes par kilo ou en %, cétogène, un objectif par repas, des objectifs qui changent à une date
- Le bilan de la semaine en cours, un mois d’anneaux, des statistiques
- Café, bière et autres boissons avec leur sucre, leur alcool et leur caféine
- Eau, compléments et jeûne, si tu en veux

### Sport
- Séances par jour, en semaines qui alternent ou à la suite, supersets, circuits, échauffement, séries dégressives, pyramides, temps et cardio
- Une séance tapée ou collée en texte simple, lue sans aucune IA
- Plus de 5 600 exercices (salle, maison, sport, étirements, yoga, Pilates, rééducation), variantes rangées sous l’exercice d’origine, chacun avec une animation dessinée pour openLife et des explications en français et en anglais ; favoris, ta photo ou ta vidéo, tes propres exercices, échelles de progression
- Poids repris de la dernière fois, repos qui s’adaptent, pause, records, calcul des disques ; ce que tu n’as pas fini t’est reproposé
- Cinq façons de progresser, de la linéaire à la double progression, et des semaines allégées
- Les séries faites avec un élastique ou une machine d’aide ne comptent jamais comme record sans aide
- Un objectif pour chaque exercice, comme 100 kg ou 10 tractions, et où tu en es
- Ton pouls en direct avec une ceinture cardio Bluetooth, sans montre
- Les tractions, les dips et les pompes comptent ton poids dans le volume
- Le pouls et les calories de chaque séance, et les séries de la semaine par muscle, faites et prévues
- Une carte des muscles : travaillés, en récupération, oubliés
- Des séances au chrono avec un lecteur plein écran : circuit, AMRAP, EMOM, Tabata, intervalles
- Niveaux de force, équilibre entre les mouvements, volume et effort par semaine, calculateurs, bilans à partager
- Courses, matchs et saunas comptent aussi : un sport fatigue les muscles qu’il utilise
- Un coach IA, si tu ajoutes une clé : il propose des séances que tu acceptes ou non, et commente les tiennes

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/fr-train-dark.png"><img src="assets/screenshots/fr-train-light.png" width="196" alt="Sport : la semaine, la séance du jour et les séances types"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/fr-exercise-dark.png"><img src="assets/screenshots/fr-exercise-light.png" width="196" alt="Un exercice avec son animation, ses records et le 1RM estimé"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/fr-muscles-dark.png"><img src="assets/screenshots/fr-muscles-light.png" width="196" alt="La carte des muscles et les séries par muscle"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/fr-report-dark.png"><img src="assets/screenshots/fr-report-light.png" width="196" alt="Le bilan de la semaine"></picture>
</p>

### Santé
- Pas, sommeil et ses phases, rythme cardiaque, pouls au repos, HRV, poids, masse grasse et activités depuis Santé Connect : Samsung Health, Fitbit, Garmin, Withings et d’autres
- Envoi toutes les heures, même app fermée
- Tendance de poids qui ignore un repas salé, mensurations, photos avant et après

### Au quotidien
- Marche hors ligne et se synchronise au retour du réseau
- Français, anglais, allemand, espagnol, italien et portugais ; kilos ou livres, kcal ou kJ
- Clair et sombre, huit couleurs, quatre tailles de texte, et seulement ce que tu veux voir : juste le sport, sport et corps, ou tout
- Passkeys, mot de passe ou code à usage unique ; plusieurs personnes par serveur
- Imports Samsung Health, Apple Santé, Strong, Hevy, FitNotes, MyFitnessPal, Cronometer, Lose It, FatSecret, Lifesum et tout tableau CSV, avec aperçu et retour arrière
- Un écran du jour dans ton ordre, des heures de silence, une visite d’une minute et des tutoriels
- Un lien en lecture seule pour un coach ou un médecin, que tu peux couper

### Sur Android
- Six widgets qui agissent : ajouter un verre d’eau, cocher une série, commencer une séance, voir ta journée, ta semaine et ton poids
- La séance sur l’écran verrouillé et sur une montre Wear OS, verrouillage de l’app, et rappel en arrivant à la salle

### Coachs et salles
- Un coach ou une salle te donne un code, et tu choisis ce qu’ils voient ou peuvent modifier, catégorie par catégorie
- Ils t’envoient des séances et commentent les tiennes ; tu arrêtes quand tu veux

### Connexions
- Calendrier, sauvegarde chaque nuit sur ton espace WebDAV, Strava, webhooks signés
- Jetons pour tes scripts, limités aux catégories que tu choisis
- Connexion unique avec ton propre fournisseur d’identité

### Sur Android
- La séance dans les notifications : coche une série et passe le repos depuis l’écran verrouillé
- Widget, verrouillage de l’app, et rappel en arrivant à la salle
- App Wear OS avec la série en cours, le repos et ton rythme cardiaque

## Installer

Il te faut Docker et une adresse en HTTPS.

```bash
git clone https://github.com/MrTheSkream/openLife.git && cd openLife
cp .env.example .env          # mets ton adresse https dans PUBLIC_URL
mkdir data
docker compose up -d --build
docker compose logs           # affiche le code d’installation du premier compte
```

Fais pointer ton proxy vers `127.0.0.1:7012`, ouvre ton adresse et crée le premier compte avec ce code. Il devient administrateur et peut inviter d’autres personnes.

Exemples de proxy, mises à jour, sauvegardes et réglages : **[Hébergement](docs/SELF_HOSTING.md)** (en anglais).

Pas de serveur ? L’app marche aussi sans compte. Tout reste alors sur le téléphone, sans produits de marque, ni synchronisation, ni assistant.

## App Android

Télécharge l’APK de la [dernière version](https://github.com/MrTheSkream/openLife/releases/latest) et ouvre-le. Dans l’app, entre l’adresse de ton serveur et un code obtenu dans **Réglages, Appareils, Obtenir un code**. Autorise ensuite Santé Connect dans **Réglages, Montre et téléphone**.

Sur iPhone ou ordinateur, ouvre ton adresse dans le navigateur et ajoute-la à l’écran d’accueil. Seule l’app Android peut lire les pas et le sommeil.

## Connecter un assistant

openLife a son propre serveur MCP, avec une vraie connexion sécurisée. Dans Claude, ouvre **Réglages, Connecteurs**, ajoute un connecteur personnalisé et entre :

```
https://ton-adresse/mcp
```

Ensuite, parle normalement : « note 200 g de skyr et une banane », « j’ai bien dormi cette semaine ? », « fais-moi une séance de tirage ».

## Vie privée

Tes données restent dans la base de ton serveur. Le serveur contacte Open Food Facts quand tu cherches un produit, et rien d’autre de lui-même ; tu peux couper cette recherche. Détails dans **[Vie privée](PRIVACY.md)** (en anglais).

## Documentation

| | |
|---|---|
| [Hébergement](docs/SELF_HOSTING.md) | Installation, proxy, réglages, mises à jour, sauvegardes |
| [App Android](docs/ANDROID.md) | Installation, Santé Connect, compilation |
| [Assistants](docs/ASSISTANTS.md) | Connecter Claude, et ce qu’il peut faire |
| [Architecture](docs/ARCHITECTURE.md) | Comment le code est rangé |
| [Ce qu’il reste à faire](docs/PARITE.md) | La liste complète |
| [Contribuer](CONTRIBUTING.md) · [Sécurité](SECURITY.md) · [Nouveautés](CHANGELOG.md) | |

## Crédits

- Aliments : **Ciqual 2025**, Anses, CC BY 4.0 ([doi 10.5281/zenodo.17550133](https://doi.org/10.5281/zenodo.17550133)), et [Open Food Facts](https://openfoodfacts.org), ODbL
- Autres aliments, détails dans [docs/FOODS.md](docs/FOODS.md) : **Fichier canadien sur les éléments nutritifs 2026**, Santé Canada. Contient de l’information visée par la [Licence du gouvernement ouvert – Canada](https://ouvert.canada.ca/fr/licence-du-gouvernement-ouvert-canada). **Base de données suisse des valeurs nutritives 7.1**, Office fédéral de la sécurité alimentaire et des affaires vétérinaires. **CoFID 2021**, Office for Health Improvement and Disparities, sous [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). **FoodData Central**, ministère de l’Agriculture des États-Unis, domaine public (CC0)
- Caféine par boisson et repère du jour : avis de l’EFSA sur la sécurité de la caféine, 2015. Les autres valeurs usuelles des boissons ont été saisies par nous
- Polices : Bricolage Grotesque et Figtree, OFL. Icônes : Lucide, ISC. Codes-barres : zxing-wasm, MIT

## Licence

[GNU AGPL v3.0 ou ultérieure](LICENSE). Utilise-le, modifie-le, partage-le. Si tu proposes une version modifiée à d’autres, partage aussi son code.

openLife donne des repères généraux, pas un avis médical.

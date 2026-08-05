# ClickFast

[![Verify](../../actions/workflows/verify.yml/badge.svg)](../../actions/workflows/verify.yml)

ClickFast est un jeu de rapidité développé en HTML, CSS et JavaScript. Le joueur dispose de cinq secondes pour cliquer le plus grand nombre de fois possible.

Au-delà du jeu, ce dépôt présente une chaîne DevOps complète : qualité du code, tests automatisés, couverture, build reproductible, conteneur Docker renforcé, scans de sécurité, génération d’un SBOM et publication contrôlée sur Docker Hub.

## Fonctionnalités

- partie chronométrée de cinq secondes ;
- démarrage automatique au premier clic ;
- compteur actualisé instantanément ;
- blocage des clics lorsque le temps est écoulé ;
- bouton de réinitialisation ;
- interface responsive utilisable sur ordinateur et mobile ;
- messages accessibles annoncés par les lecteurs d’écran ;
- prise en charge de `prefers-reduced-motion` ;
- point de contrôle HTTP `/healthz` dans l’image Docker.

## Technologies

| Domaine | Technologie | Utilisation |
|---|---|---|
| Interface | HTML5 et CSS3 | Structure sémantique et mise en page responsive |
| Application | JavaScript ES Modules | Moteur du jeu et gestion de l’interface |
| Développement | Vite | Serveur local et build de production |
| Tests | Vitest et jsdom | Tests métier et tests d’intégration DOM |
| Qualité | ESLint | Analyse statique du JavaScript |
| Serveur | nginx-unprivileged | Distribution des fichiers statiques sans utilisateur root |
| Conteneurs | Docker et Docker Compose | Build et exécution reproductibles |
| CI/CD | GitHub Actions | Vérification, sécurité et publication |
| Sécurité | npm audit, Gitleaks et Trivy | Dépendances, secrets et image Docker |
| Inventaire | Syft / CycloneDX | Génération du SBOM |

## Architecture du dépôt

```text
.
├── .github/
│   ├── dependabot.yml
│   └── workflows/
│       ├── verify.yml
│       └── release.yml
├── src/
│   ├── game.js
│   ├── main.js
│   └── style.css
├── tests/
│   ├── game.test.js
│   └── main.test.js
├── compose.yaml
├── Dockerfile
├── eslint.config.js
├── index.html
├── nginx.conf
├── package.json
├── package-lock.json
└── vite.config.js
```

### Responsabilités principales

- `src/game.js` contient le moteur du jeu, sans dépendance envers le navigateur. Le temps lui est injecté, ce qui permet des tests rapides et déterministes.
- `src/main.js` relie le moteur aux éléments de la page et gère le rafraîchissement du chronomètre.
- `tests/game.test.js` teste les règles métier : score, expiration et remise à zéro.
- `tests/main.test.js` teste le comportement visible dans un DOM simulé.
- `Dockerfile` construit les assets avec Node, puis les copie dans une image nginx non-root.
- `nginx.conf` configure le routage, le healthcheck, le cache des assets et les en-têtes de sécurité.
- `compose.yaml` décrit une exécution locale durcie du conteneur.

## Prérequis

Pour le développement local :

- Node.js 22 ou supérieur ;
- npm, fourni avec Node.js ;
- Git.

Pour l’exécution conteneurisée :

- Docker Desktop ;
- Docker Compose v2, inclus avec Docker Desktop.

Vérification des versions :

```bash
node --version
npm --version
git --version
docker --version
docker compose version
```

## Installation locale

Placez-vous dans le projet :

```powershell
cd "C:\Users\Raphael Touzet\Desktop\Nouveau dossier"
```

Installez exactement les versions verrouillées dans `package-lock.json` :

```bash
npm ci
```

`npm ci` est préféré à `npm install` pour la CI et les installations reproductibles. Utilisez `npm install` uniquement lorsque vous souhaitez ajouter ou mettre à jour une dépendance.

## Lancer le projet en développement

```bash
npm run dev
```

Vite affiche une adresse locale, généralement <http://localhost:5173>. Le navigateur recharge automatiquement la page après une modification du code.

Pour rendre le serveur accessible depuis une autre machine du réseau, Vite est déjà lancé avec `--host 0.0.0.0`. Vérifiez toutefois le pare-feu Windows avant de publier le port sur un réseau non fiable.

Arrêtez le serveur avec `Ctrl+C`.

## Construire la version de production

```bash
npm run build
```

Les fichiers optimisés sont créés dans `dist/`. Ce dossier est généré automatiquement et ne doit pas être ajouté à Git.

Pour prévisualiser ce build :

```bash
npm run preview
```

## Scripts npm

| Commande | Description |
|---|---|
| `npm run dev` | Lance le serveur de développement Vite |
| `npm run build` | Produit les fichiers statiques optimisés dans `dist/` |
| `npm run preview` | Sert localement le build de production |
| `npm run lint` | Analyse le code avec ESLint et refuse les avertissements |
| `npm test` | Exécute les tests une fois |
| `npm run test:coverage` | Exécute les tests avec le rapport de couverture |
| `npm run check` | Enchaîne lint, tests et build |

## Tests et qualité

Exécuter les tests :

```bash
npm test
```

Exécuter les tests avec la couverture :

```bash
npm run test:coverage
```

Les seuils minimums sont configurés dans `vite.config.js` :

- lignes : 90 % ;
- fonctions : 90 % ;
- instructions : 90 % ;
- branches : 85 %.

La pipeline échoue si un seuil n’est plus respecté.

Exécuter l’ensemble des contrôles locaux :

```bash
npm run check
npm audit --audit-level=high
```

État de référence lors de la création du projet :

- 2 fichiers de tests validés ;
- 6 tests validés ;
- 100 % des lignes couvertes ;
- 96 % des branches couvertes ;
- aucune vulnérabilité npm détectée.

## Lancer le projet avec Docker Compose

Construire et démarrer le service :

```bash
docker compose up --build -d
```

Ouvrez ensuite <http://localhost:8080>.

Consulter l’état et les logs :

```bash
docker compose ps
docker compose logs -f clickfast
```

Tester le healthcheck :

```bash
curl http://localhost:8080/healthz
```

La réponse attendue est `ok`.

Arrêter et supprimer le conteneur :

```bash
docker compose down
```

### Changer le port local

Sous PowerShell :

```powershell
$env:CLICKFAST_PORT = "3000"
docker compose up --build -d
```

L’application devient accessible sur <http://localhost:3000>.

Pour retirer ensuite la variable PowerShell :

```powershell
Remove-Item Env:CLICKFAST_PORT
```

Sous Linux ou macOS :

```bash
CLICKFAST_PORT=3000 docker compose up --build -d
```

Le port est lié à `127.0.0.1` afin de ne pas exposer involontairement l’application sur tout le réseau local.

## Construction de l’image Docker

Sans Docker Compose :

```bash
docker build -t clickfast:local .
docker run --rm -p 127.0.0.1:8080:8080 clickfast:local
```

Le Dockerfile est multi-stage :

1. `node:22-alpine` installe les dépendances avec `npm ci` et produit le build Vite ;
2. `nginxinc/nginx-unprivileged` reçoit uniquement les fichiers de `dist/` ;
3. le code source, npm et les dépendances de développement ne sont pas présents dans l’image finale.

Le runtime écoute sur le port `8080` avec un utilisateur non-root.

### Renforcement du conteneur

La configuration Compose applique plusieurs protections :

- système de fichiers principal en lecture seule ;
- répertoires temporaires limités avec `tmpfs` ;
- suppression de toutes les capabilities Linux ;
- interdiction de l’élévation de privilèges ;
- exposition uniquement sur l’interface locale ;
- healthcheck régulier sur `/healthz`.

## Pipeline CI/CD

Deux workflows séparent strictement la vérification d’une pull request et la publication d’une release.

### Workflow `Verify`

Fichier : `.github/workflows/verify.yml`.

Déclenchement :

- ouverture ou mise à jour d’une pull request ;
- lancement manuel depuis GitHub Actions.

Étapes principales :

1. `lint`, `test`, `dependency-scan` et `secret-scan` tournent en parallèle ;
2. l’image Docker est construite uniquement si les contrôles précédents sont verts ;
3. Trivy analyse l’image ;
4. Syft produit un SBOM CycloneDX ;
5. un job final publie un résumé et fournit un check unique pour la protection de branche.

Une nouvelle exécution sur la même pull request annule l’ancienne afin d’économiser du temps de calcul.

### Workflow `Release`

Fichier : `.github/workflows/release.yml`.

Déclenchement :

- push sur la branche `main` ;
- lancement manuel.

La release suit le principe **build once, promote many** :

1. qualité, tests et scans du dépôt ;
2. construction unique de l’image ;
3. stockage temporaire de cette image comme artefact ;
4. scan Trivy de l’artefact exact ;
5. génération du SBOM ;
6. attente de l’approbation de l’environnement `production` ;
7. chargement et publication du même artefact, sans rebuild.

L’image Docker Hub est taguée avec le SHA complet du commit :

```text
<utilisateur-dockerhub>/clickfast:<sha-du-commit>
```

Ce tag est immuable et permet de relier précisément une image au code qui l’a produite.

## Configuration GitHub et Docker Hub

### 1. Créer le dépôt GitHub

Créez un dépôt vide, sans README généré automatiquement. Dans le projet local :

```bash
git add .
git commit -m "feat: deliver ClickFast with secure CI/CD"
git remote add origin https://github.com/VOTRE_COMPTE/VOTRE_DEPOT.git
git push -u origin main
```

Remplacez `VOTRE_COMPTE` et `VOTRE_DEPOT` par les valeurs réelles.

### 2. Créer le repository Docker Hub

Dans Docker Hub, créez un repository nommé `clickfast`.

Créez ensuite un access token Docker Hub disposant uniquement des permissions nécessaires à la publication.

### 3. Ajouter les secrets GitHub

Dans le dépôt GitHub :

`Settings → Secrets and variables → Actions → New repository secret`

Ajoutez :

| Secret | Contenu |
|---|---|
| `DOCKERHUB_USERNAME` | Nom du compte Docker Hub |
| `DOCKERHUB_TOKEN` | Access token Docker Hub, jamais le mot de passe du compte |

Ces valeurs ne doivent jamais être placées dans un fichier ou dans l’historique Git.

### 4. Protéger la production

Dans GitHub :

1. ouvrez `Settings → Environments` ;
2. créez l’environnement `production` ;
3. ajoutez au moins un `Required reviewer` ;
4. enregistrez la règle.

Le job de publication restera alors en attente jusqu’à l’approbation humaine.

### 5. Protéger la branche `main`

Configurez une règle de protection ou un ruleset :

- pull request obligatoire ;
- check `Verify result` obligatoire ;
- branche à jour avant fusion ;
- interdiction des force-pushes ;
- suppression de branche interdite ou limitée.

## Sécurité

### Audit des dépendances

```bash
npm audit --audit-level=high
```

La CI bloque sur les vulnérabilités `HIGH` et `CRITICAL`.

### Recherche de secrets

Gitleaks analyse tout l’historique Git grâce à `fetch-depth: 0`. Supprimer un secret dans un nouveau commit ne le retire pas de l’historique. Si une clé est exposée :

1. révoquez-la immédiatement ;
2. créez une nouvelle clé ;
3. remplacez le secret GitHub ;
4. nettoyez ensuite l’historique si nécessaire.

### Scan de l’image

Trivy inspecte les paquets du système et les dépendances présentes dans l’image. Une vulnérabilité corrigeable `HIGH` ou `CRITICAL` bloque la publication.

### SBOM

Syft génère un fichier CycloneDX contenant l’inventaire des composants de l’image. Il est disponible dans les artefacts du run GitHub Actions et facilite la recherche d’un composant lorsqu’une nouvelle CVE est publiée.

### En-têtes HTTP

nginx ajoute notamment :

- `Content-Security-Policy` ;
- `X-Content-Type-Options: nosniff` ;
- `X-Frame-Options: DENY` ;
- `Referrer-Policy: strict-origin-when-cross-origin`.

## Dependabot

Dependabot vérifie chaque semaine :

- les dépendances npm ;
- les actions GitHub ;
- les images du Dockerfile.

Les mises à jour npm sont regroupées pour éviter une pull request par paquet.

## Dépannage

### Le port 8080 est déjà utilisé

Choisissez un autre port :

```powershell
$env:CLICKFAST_PORT = "8081"
docker compose up --build -d
```

### Le conteneur ne démarre pas

```bash
docker compose ps
docker compose logs --tail=100 clickfast
docker inspect clickfast
```

### Reconstruire sans le cache Docker

```bash
docker compose build --no-cache
docker compose up -d
```

### Réinstaller les dépendances npm

Sous PowerShell :

```powershell
Remove-Item -LiteralPath node_modules -Recurse -Force
npm ci
```

### Docker Desktop affiche une erreur bbolt/BuildKit

Le message suivant indique une corruption de la base de cache Docker, pas une erreur du projet :

```text
panic: assertion failed: Page expected to be ..., but self identifies as ...
```

Après avoir quitté Docker Desktop :

```powershell
wsl --shutdown
Rename-Item `
  -LiteralPath "$env:LOCALAPPDATA\Docker\wsl\disk\docker_data.vhdx" `
  -NewName "docker_data.corrupted.vhdx"
```

Redémarrez Windows puis Docker Desktop. Cette opération force la création d’un disque Docker neuf. L’ancien disque contient potentiellement les anciennes images, les anciens conteneurs et les volumes : ne le supprimez qu’après avoir confirmé que rien d’important ne doit être récupéré.

### Une GitHub Action ne se déclenche pas

Vérifiez :

- que la branche principale s’appelle exactement `main` ;
- que les workflows sont présents dans `.github/workflows/` ;
- qu’ils ont été commités et poussés ;
- qu’une pull request déclenche `Verify` et qu’un push sur `main` déclenche `Release`.

### La publication Docker Hub échoue

Vérifiez :

- le nom exact des secrets `DOCKERHUB_USERNAME` et `DOCKERHUB_TOKEN` ;
- les permissions du token Docker Hub ;
- l’existence du repository Docker Hub `clickfast` ;
- l’approbation en attente dans l’environnement GitHub `production`.

## Choix techniques par rapport au support

Le support pédagogique propose Jest et un scan après publication. Cette réalisation utilise Vitest, directement intégré à l’écosystème Vite, et scanne l’image avant sa publication.

Ce choix évite de rendre publique une image qui n’a pas encore été contrôlée. L’approbation humaine porte ainsi sur un artefact déjà testé, scanné et inventorié. Cet artefact est ensuite publié sans reconstruction.

## Journal de bord DevOps

Complétez ce tableau avec les valeurs affichées par les premiers runs GitHub Actions :

| Date | Commit | Durée totale | Durée des tests | Taille image | HIGH/CRITICAL | Composants SBOM | Résultat |
|---|---|---:|---:|---:|---:|---:|---|
| À compléter | À compléter | À mesurer | À mesurer | À mesurer | À mesurer | À mesurer | À compléter |

En cas d’incident, ajoutez :

- le symptôme ;
- la cause identifiée ;
- la correction appliquée ;
- le temps entre le commit cassé et le commit réparé ;
- les mesures empêchant la répétition de l’incident.

## Commandes utiles

```bash
# Qualité complète
npm run check

# Couverture
npm run test:coverage

# Audit des dépendances
npm audit --audit-level=high

# Démarrage Docker
docker compose up --build -d

# Logs Docker
docker compose logs -f clickfast

# État et healthcheck
docker compose ps

# Arrêt Docker
docker compose down

# État Git
git status
git log --oneline --decorate --graph
```

## Limites actuelles et évolutions possibles

- sauvegarde locale du meilleur score ;
- classement distant avec une API authentifiée ;
- tests end-to-end dans un navigateur réel avec Playwright ;
- déploiement d’une préversion sur un environnement de staging ;
- signature des images et attestations de provenance ;
- publication du rapport Trivy dans l’onglet Security de GitHub ;
- monitoring et métriques lorsque l’application sera déployée sur une infrastructure permanente.

## Licence

Ce projet est fourni dans un contexte pédagogique. Ajoutez un fichier `LICENSE` adapté avant toute réutilisation ou diffusion publique.

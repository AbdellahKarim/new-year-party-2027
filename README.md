# NEW YEAR PARTY 2027

Jeux de soirée multijoueurs en français, pensés pour Safari sur iPhone. Application statique (HTML/CSS/JavaScript natifs), Firebase Authentication anonyme et Realtime Database. Aucun build, npm, serveur dédié ou backend payant.

## Publication

1. Publier le contenu de `database.rules.json` dans Firebase Console > Realtime Database > Règles. Ne pas utiliser les règles en mode test.
2. GitHub > Settings > Pages > Build and deployment : choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
3. Dans Firebase Console, vérifier que l’authentification anonyme reste activée.
4. Ouvrir `https://abdellahkarim.github.io/new-year-party-2027/` après la fin du déploiement Pages.

Tous les liens et imports de l’application sont relatifs au dépôt, ce qui permet son hébergement sous le chemin d’un projet GitHub Pages. Les imports Firebase chargent le SDK Web 13.5.1 depuis le CDN officiel. La configuration Web dans `app.js` est publique et ne constitue pas une clé d’administration.

## Modes de jeu

La V1 conserve les deux modes historiques, **Tu préfères — La majorité** et **Tu préfères — Faire basculer**, ainsi que leurs banques de 164 et 60 dilemmes. Six modes supplémentaires partagent le même salon, les mêmes pseudos/avatars et le classement : **Qui pourrait… ?**, **L’imposteur**, **Qui a écrit ça ?**, **Classement à l’aveugle**, **Même cerveau** et **Combien pour le faire ?**. Les modes V2 utilisent 330 cartes et sauvegardent les réponses secrètes séparément de l’état public.

Le niveau **Piquant** et le mélange **Tout mélanger** sont disponibles uniquement quand chaque joueur présent coche explicitement qu’il a 18 ans ou plus et souhaite participer. Cette déclaration n’est pas une vérification d’âge ; aucune date de naissance n’est demandée ou stockée. Les joueurs peuvent toujours refuser et jouer en Fun.

Cette correction ne modifie pas `database.rules.json` : aucune nouvelle publication des règles n’est nécessaire si la version actuelle est déjà publiée. Si les règles V2 actuelles n’ont jamais été publiées, fais-le dans Firebase Console > Realtime Database > Règles avant de démarrer un mode V2. Aucun changement de projet Firebase ni de configuration GitHub Pages n’est nécessaire. Détails du raccordement et des protections des données : [`INTEGRATION.md`](./INTEGRATION.md).

## Règles des modes V1

- **La majorité** : choix personnel et prédiction distincte, verrouillage à la confirmation, révélation dès que tous ont confirmé ou après 180 secondes. Un point par prédiction correcte si la majorité est claire ; égalité sans point.
- **Faire basculer** : vote initial de tous ; en cas d’égalité la manche s’arrête sans point. L’option majoritaire initiale reste la cible. Objectif exact `max(1, Math.round(votants * 0.20))`. Chaque auteur ajoute une contrainte cumulative, puis tous revotent. Seul le dernier auteur marque un point si le nombre restant sur la cible est exactement l’objectif. Zéro termine sans point ; sinon, y compris si un seul vote reste, l’auteur suivant joue. Contrainte : 90 secondes. Revote incomplet après 180 secondes : manche annulée.
- L’hôte choisit le mode, la catégorie et le nombre de manches. Le classement est conservé dans le salon lors d’une nouvelle série.

## Tests locaux

Avec Node.js récent : vérifier la syntaxe de `app.js`, `engine.js`, `questions.js` et des modules `party-v2-*.js`, puis lancer `node test-engine.mjs` et `node test-party-v2.mjs`. Ces tests couvrent les huit jeux, les confirmations manquantes, la reconnexion de l’hôte, et l’idempotence des points. Pour vérifier les droits et les publications atomiques contre les véritables règles du dépôt, lancer `npx --yes firebase-tools@16.0.1 emulators:exec --project demo-new-year-party-2027 --only database,auth "node test-database-emulator.mjs"` ; le test utilise uniquement les émulateurs, jamais le projet Firebase de production. L’application affiche sa version et utilise un identifiant de version sur ses imports JavaScript pour empêcher la réutilisation d’anciens modules par le cache.

## Limites

L’hôte doit rester connecté pour piloter les transitions et le calcul des scores. L’autorité hôte est de confiance et peut lire les votes ; cette architecture ne garantit pas une protection anti-triche. L’UID Firebase anonyme persiste dans le navigateur pour permettre la reconnexion. La présence/reconnexion dépend du réseau. Le dépôt n’inclut ni Cloud Functions ni service payant.
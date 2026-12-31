# NEW YEAR PARTY 2027 — V1

Jeu de soirée multijoueur en français, pensé pour Safari sur iPhone. Application statique (HTML/CSS/JavaScript natifs), Firebase Authentication anonyme et Realtime Database. Aucun build, npm, serveur dédié ou backend payant.

## Publication

1. Publier le contenu de `database.rules.json` dans Firebase Console > Realtime Database > Règles. Ne pas utiliser les règles en mode test.
2. GitHub > Settings > Pages > Build and deployment : choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**. Le déploiement est aussi configuré par le workflow GitHub Actions inclus.
3. Dans Firebase Console, vérifier que l’authentification anonyme reste activée.
4. Ouvrir `https://abdellahkarim.github.io/new-year-party-2027/` après la fin du déploiement Pages.

Tous les liens et imports de l’application sont relatifs au dépôt, ce qui permet son hébergement sous le chemin d’un projet GitHub Pages. Les imports Firebase chargent le SDK Web 13.5.1 depuis le CDN officiel. La configuration Web dans `app.js` est publique et ne constitue pas une clé d’administration.

## Règles du jeu

- **La majorité** : choix personnel et prédiction distincte, verrouillage à la confirmation, révélation dès que tous ont confirmé ou après 180 secondes. Un point par prédiction correcte si la majorité est claire ; égalité sans point.
- **Faire basculer** : vote initial de tous ; en cas d’égalité la manche s’arrête sans point. L’option majoritaire initiale reste la cible. Objectif exact `max(1, Math.round(votants * 0.20))`. Chaque auteur ajoute une contrainte cumulative, puis tous revotent. Seul le dernier auteur marque un point si le nombre restant sur la cible est exactement l’objectif. Zéro termine sans point ; sinon, y compris si un seul vote reste, l’auteur suivant joue. Contrainte : 90 secondes. Revote incomplet après 180 secondes : manche annulée.
- L’hôte choisit le mode, la catégorie et le nombre de manches. Le classement est conservé dans le salon lors d’une nouvelle série.

## Tests locaux

Avec Node.js récent : `node --check app.js`, `node --check engine.js`, `node --check questions.js` et `node test-engine.mjs`. L’émulateur Firebase n’est pas nécessaire au fonctionnement et les règles doivent être publiées sur le projet avant un essai multi-appareils.

## Limites

L’hôte doit rester connecté pour piloter les transitions et le calcul des scores. L’autorité hôte est de confiance et peut lire les votes ; cette architecture ne garantit pas une protection anti-triche. L’UID Firebase anonyme persiste dans le navigateur pour permettre la reconnexion. La présence/reconnexion dépend du réseau. Le dépôt n’inclut ni Cloud Functions ni service payant.
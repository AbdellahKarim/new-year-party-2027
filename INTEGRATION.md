# V2 — intégration au dépôt existant

Ce document accompagne les sept fichiers sources, il ne remplace pas la V1. Lire le dépôt actuel avant modification : l'utilisateur a déjà créé et publié GitHub Pages, configuré Firebase et corrigé la validation des règles. Ne recrée ni dépôt ni projet Firebase et ne réinitialise pas les scores.

## 1. Fichiers et liaison

Ajouter à la racine : party-v2-content.js, party-v2-engine.js, party-v2-bridge.js, party-v2-ui.js, party-v2.css, test-party-v2.mjs. Fusionner database.rules.json avec la version du dépôt en préservant les règles V1 valides. Le fichier fourni est le JSON complet basé sur les règles effectivement corrigées précédemment. Ne PAS réintroduire numChildren() dans les règles. Le nombre d'enfants est compté dans le JS hôte, pas par les règles Firebase. Ajouter <link rel="stylesheet" href="./party-v2.css"> dans index.html après la feuille V1.

Dans app.js, importer les modules du SDK Firebase depuis la même URL/version déjà fonctionnelle ; ajouter update si absent. Puis :

```js
import { MODES as V2_MODE_CARDS } from './party-v2-content.js';
import { isV2 } from './party-v2-engine.js';
import { createV2Controller } from './party-v2-bridge.js';
import { renderV2, renderModeCards, blankDraft, buildInput } from './party-v2-ui.js';
// Les noms r/get/set/update/runTransaction/onValue/room/uid/now/online
// doivent être raccordés à ceux du app.js actuel, jamais réinitialiser Firebase.
let v2Input=null, v2Card=null, v2Draft=blankDraft(), v2Consents={};
let v2OwnOff=()=>{};
let v2Level='fun';
const v2=createV2Controller({
  r,get,set,update,runTransaction,onValue,
  getRoom:()=>room,getUid:()=>uid,now,isOnline:()=>online,
  onError:e=>console.warn('V2 Firebase',e)
});
```

### Salle et menus
- Les deux anciens modes (majority, switch) restent dans le choix du jeu. Afficher les six cartes V2 dans le même menu, sans modifier le mécanisme de salon et sans changer l'UID.
- À côté du menu, afficher les règles courtes. L'hôte sélectionne le mode, le niveau et le nombre de manches à partir de 1, idéalement 5/10/15/20/30. Mode V2 = niveau fun (par défaut), piquant ou all. N'afficher/autoriser piquant/all que si chaque membre a coché volontairement « J'ai 18 ans ou plus et je souhaite participer au mode Piquant ». Tous les joueurs, y compris non-hôte, doivent pouvoir cocher/décocher dans le lobby. Cette déclaration n'est pas une vérification d'âge ; ne pas activer avec mineurs présents. Aucune conséquence si quelqu'un refuse.
- Écouter v2.watchConsent(v=>{v2Consents=v;render()}) une fois lors de l'entrée dans un salon comme membre, ajouter unsubscribe à la collection déjà utilisée. Afficher le compteur de consentements à l'hôte (pas d'obligation de justifier). Contrôle data-v2-consent : change => await v2.consent(e.target.checked). À chaque retour au lobby après un jeu, reset côté hôte via await remove(r('extraConsent')) une fois la phase lobby validée ; reconstruire niveau fun. Après retrait d'un membre, ignorer son ancienne valeur ; si son UID revient, le faire consentir explicitement à nouveau (effacer son nœud avec un flux autorisé, ou reset all à la modification du roster). Ne jamais écrire true au nom d'autrui.
- Si le roster change entre la validation des consentements et la transaction de démarrage, empêcher le lancement et reproposer le consentement. Le controller renvoie false si le roster a changé.
- L'hôte peut démarrer avec le nombre réel de joueurs (>=3) après confirmation si des places sont libres. Conserver le contrôle V1. Dans start(), après validation du nombre de joueurs : if(isV2(lobbyMode)){ const ok=await v2.start(lobbyMode,lobbyTotal,v2Level); if(!ok) throw Error('Le salon a changé, réessaie.'); return; }
- renderModeCards(lobbyMode) génère les boutons data-v2-mode ; les clics doivent mettre lobbyMode à la valeur sélectionnée, réinitialiser niveau fun et appeler render(). Les anciennes cartes doivent avoir le même comportement distinct (pas d'écrasement de variables). Le choix du jeu et la liste de niveaux ne doivent pas disparaître quand un joueur rejoint le lobby.

### Observation et interface (important)
- Dans la fonction qui observe l'état/phase, au changement de state.phaseId, désabonner les anciens listeners, vider propres réponses et draft. Pour phase extra V2 :
```js
v2OwnOff();
v2Input=null; v2Card=null; v2Draft=blankDraft();
if(isV2(s.mode)&&s.phase==='extra'){
  const phaseId=s.phaseId;
  v2OwnOff=v2.watchOwn(s,
    value=>{if(room?.state.phaseId===phaseId){v2Input=value;render();}},
    value=>{if(room?.state.phaseId===phaseId){v2Card=value;render();}});
  // Ne pas lire votes/constraints de V1 pour ces phases.
}
```
- Appeler v2OwnOff() lorsque la salle change/quitte, lorsque la phase change et au retour à l'accueil. Préserver les champs texte/numéro et le curseur lors des re-renders. Ne pas effacer un draft simplement lors du changement de progress.
- Dans gameHTML(), garder le traitement finished V1 (classement), puis pour mode V2 et phase extra/extraResult :
```js
return renderV2({room,uid,card:v2Card,ownInput:v2Input,draft:v2Draft,now:now(),online,busy}) + ranking();
```
  ranking() est la fonction de classement V1 ; adapter le nom si nécessaire. Le timer #timer fonctionne avec le state.deadline V1. Adapter clock() pour qu'à zéro les boutons [data-v2="submit"], [data-v2="skip"] deviennent disabled ; si un joueur recharge après expiration, renderV2 affichera l'état expiré.

### Événements
- Ajouter AVANT le dispatcher V1 la prise en charge des attributs ci-dessous. Empêcher que le clic soit traité deux fois. Conserver le mécanisme busy et les messages d'erreur de la V1.
```js
// Dans le handler input existant :
if(e.target.id==='v2-text') v2Draft.text=e.target.value;
if(e.target.id==='v2-number') v2Draft.number=e.target.value;
// Dans le handler change existant : niveau, consentement, nb de manches.
if(e.target.id==='v2-level') {v2Level=e.target.value;render();}
if(e.target.matches('[data-v2-consent]')) {
  const checked=e.target.checked;
  try {await v2.consent(checked);} catch(e){err(e);}
  render();return;
}
// Dans le handler click existant, après avoir trouvé b = e.target.closest('button') :
if(b.dataset.v2Mode){lobbyMode=b.dataset.v2Mode;v2Level='fun';render();return;}
for(const key of ['choice','guess','number']){
  const prop='v2'+key[0].toUpperCase()+key.slice(1);
  if(b.dataset[prop]!==undefined){v2Draft[key]=b.dataset[prop];render();return;}
}
if(b.dataset.v2){
 if(busy||b.disabled)return;
 busy=true;b.disabled=true;
 try{
  const action=b.dataset.v2;
  if(action==='submit'||action==='skip'){
    const phase=room.state.phaseId;
    const input=await v2.submit(buildInput(room.state,v2Draft,action==='skip'),v2Card);
    if(room?.state.phaseId===phase)v2Input=input;
  }else if(action==='next')await v2.next();
  else if(action==='cancel'&&confirm('Annuler la manche sans nouveau point ?'))await v2.cancel();
 }catch(e){err(e);}finally{busy=false;render();}
 return;
}
```
Adapter les handler async si nécessaire ; surtout ne pas ajouter await dans un callback non async. Boutons de la V1 inchangés.

### Automatisation hôte
Dans hostTick() existant, après les contrôles host/online et dans son try/finally :
```js
if(isV2(room.state.mode)){await v2.tick();return;}
```
Laisser le contrôle finished et retour lobby V1. La phase extraResult attend le clic hôte. Utiliser v2.next() et v2.cancel() pour V2.
L'hôte doit garder sa page active ; pas de migration automatique d'hôte ni Cloud Functions.

## 2. Données privées et règles

- Les nouveaux modes ont state.version=2, phases extra, extraResult, finished. Chaque phase possède phaseId unique. state.expected indique seulement les joueurs autorisés à agir : dans Qui a écrit ça ? tous sont attendus, y compris l'auteur, pour ne pas le dévoiler. Il n'est jamais récompensé pour sa propre réponse.
- extraInputs/phaseId/uid : écriture une seule fois par l'UID autorisé et avant le deadline ; lecture hôte et soi.
- extraPrivate/roundId/steps/phaseId : checkpoint hôte uniquement ; cards/phaseId/uid : l'utilisateur ne peut lire que sa carte de la phase courante, l'hôte gère le calcul.
- extraConsent/uid : chacun peut consentir/refuser en lobby. Réinitialiser à chaque retour lobby.
- Ne jamais écouter le parent /rooms/CODE (les règles ne filtrent pas les enfants) : garder chemins publics/privés séparés. Ne jamais publier les mots, les IDs des questions tirées secrètement, les cartes d'autres joueurs ni les associations auteur/réponse avant la révélation dans public/state. L'hôte est le moteur et peut techniquement lire les données privées. C'est une application amicale, pas un système anti-triche avec arbitre indépendant.
- Chaque checkpoint de phase est sauvegardé avant la publication publique ; la transaction vérifie phaseId précédent et ajoute les points une seule fois. En cas de rechargement le host relit le checkpoint, pas les variables locales. Si une transaction est annulée, ne pas distribuer de point en dehors de la transaction.
- Ne PAS copier les anciennes règles erronées de Copilot : pas de numChildren(), pas de .read/.write global true, requests/$uid autorise explicitement name/avatar/joined et $other interdit. public/.read autorise le chemin inexistante ou un membre authentifié, indispensable pour création transactionnelle éventuelle.

## 3. Vérifications à faire par Copilot
- Node récent : node --check party-v2-engine.js et fichiers JS ; node test-party-v2.mjs.
- Les tests fournis ont réussi localement (moteur pur et Firebase simulé). Vérifier que les imports ES modules et les événements d'app.js fonctionnent dans Safari mobile, que les 2 modes originaux restent utilisables, et tester l'émulateur/console Firebase pour les règles. Le JSON est valide, mais la compilation Firebase réelle n'a pas été effectuée lors de la rédaction.
- Test multi-appareils : hôte + 2 joueurs puis 9. Validation précoce; timeout; votes masqués; joueur non admissible ne peut lire les secrets; reconnexion avec carte et sélection confirmée; égalités; scores cumulés; changement de jeu sans nouveau salon. Vérifier un vrai vote, un cycle complet pour CHAQUE nouveau jeu et un pour CHAQUE ancien jeu.
- Utiliser une branche de modification/PR. Vérifier CI, relire le diff, merger dans main seulement après validation. Ne pas recréer le dépôt. Aucun outil payant ni installation sur iPhone.
- Expliquer à l'utilisateur qu'il devra publier la nouvelle version de database.rules.json dans Firebase Console > Realtime Database > Règles (avant de lancer les jeux V2). GitHub Pages déjà en place, aucun nouveau réglage Pages. Essayer d'abord les deux modes V1, puis les six V2.

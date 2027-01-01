// Banque originale. Piquant = flirt, couple, gênes et secrets légers, réservé aux adultes consentants.
// Aucun argent réel, aucune obligation de révéler une anecdote vraie, et possibilité de passer.
export const MODES={
 who:{label:'Qui pourrait… ?',emoji:'👀',desc:'Vote pour un joueur et prédis qui sera le plus cité.'},
 impostor:{label:"L’imposteur",emoji:'🕵️',desc:'Un joueur ignore le mot secret. Démasque-le grâce aux indices.'},
 author:{label:'Qui a écrit ça ?',emoji:'🤫',desc:'Des réponses anonymes : retrouve leurs auteurs.'},
 blindrank:{label:'Classement à l’aveugle',emoji:'🔥',desc:'Classe cinq éléments sans connaître les suivants.'},
 samebrain:{label:'Même cerveau',emoji:'🧠',desc:'Écris la réponse que le groupe aura le plus souvent choisie.'},
 price:{label:'Combien pour le faire ?',emoji:'💸',desc:'Devine le prix fictif demandé par un joueur pour accepter un défi.'}
};
const rows=(raw,prefix)=>raw.trim().split('\n').filter(Boolean).map((line,i)=>{
 const [level,...parts]=line.split('|');return {id:prefix+(i+1),level,text:parts.join('|')};
});
const WHO=rows(`
fun|Qui pourrait arriver à un mariage sans connaître les mariés et réussir à se faire inviter au repas ?
fun|Qui pourrait devenir célèbre uniquement grâce à un fou rire filmé par hasard ?
fun|Qui pourrait disparaître d'une soirée puis revenir avec une histoire totalement improbable ?
fun|Qui pourrait négocier le prix d'un article dans une boutique de luxe ?
fun|Qui pourrait rater son propre anniversaire parce qu'il a oublié la date ?
fun|Qui pourrait gagner une émission de survie sans jamais savoir allumer un feu ?
fun|Qui pourrait finir ami avec le chauffeur du taxi après cinq minutes ?
fun|Qui pourrait faire croire à tout le monde qu'il parle italien alors qu'il connaît trois mots ?
fun|Qui pourrait inventer une excuse tellement compliquée qu'il oublierait de quoi il s'excusait ?
fun|Qui pourrait commander un plat uniquement parce que son nom est drôle ?
fun|Qui pourrait se retrouver sur scène avec un artiste sans avoir prévu quoi que ce soit ?
fun|Qui pourrait organiser des vacances de rêve en réservant tout à la dernière minute ?
fun|Qui pourrait prendre trois heures pour choisir une tenue et finir avec la première ?
fun|Qui pourrait devenir millionnaire avec une idée absurde ?
fun|Qui pourrait gagner un concours de mauvaise foi sans s'entraîner ?
fun|Qui pourrait dormir pendant une alarme de voiture ?
fun|Qui pourrait acheter un billet d'avion pour le mauvais pays et décider d'y aller quand même ?
fun|Qui pourrait raconter la même anecdote dix fois en pensant que c'est la première ?
fun|Qui pourrait faire un discours improvisé de vingt minutes parfaitement sérieux ?
fun|Qui pourrait se perdre dans un centre commercial qu'il connaît depuis dix ans ?
fun|Qui pourrait oublier qu'il est en appel vidéo et commencer à se parler tout seul ?
fun|Qui pourrait se lancer dans un défi TikTok et inventer sa propre version ?
fun|Qui pourrait passer une journée entière en pyjama dehors sans gêne ?
fun|Qui pourrait faire croire à un groupe d'inconnus qu'il est guide touristique ?
fun|Qui pourrait survivre à un dîner très chic en ne sachant pas à quoi servent les couverts ?
fun|Qui pourrait devenir le personnage principal d'un film catastrophe sans rien faire ?
fun|Qui pourrait organiser une chasse au trésor juste pour retrouver ses propres clés ?
fun|Qui pourrait réussir à vendre un objet inutile à quelqu'un qui n'en voulait pas ?
fun|Qui pourrait perdre une partie uniquement parce qu'il parle trop ?
fun|Qui pourrait être convaincant en défendant une opinion complètement absurde ?
fun|Qui pourrait arriver à l'aéroport avec le mauvais passeport de la famille ?
fun|Qui pourrait gagner un concours de danse avec un seul pas ?
fun|Qui pourrait transformer une petite dispute en débat présidentiel ?
fun|Qui pourrait se faire un nouvel ami au milieu d'une file d'attente ?
fun|Qui pourrait organiser une surprise et la révéler sans faire exprès ?
fun|Qui pourrait faire rire toute une salle en restant sérieux ?
fun|Qui pourrait choisir une destination en pointant une carte les yeux fermés ?
fun|Qui pourrait vivre un mois avec une valise improvisée en cinq minutes ?
fun|Qui pourrait improviser un faux slogan de publicité parfait ?
fun|Qui pourrait convaincre les autres de commander à manger alors que tout le monde vient de manger ?
piquant|Qui pourrait tomber amoureux après une conversation de dix minutes ?
piquant|Qui pourrait oublier son propre rendez-vous mais se souvenir de celui des autres ?
piquant|Qui pourrait flirter sans même s'en rendre compte ?
piquant|Qui pourrait envoyer un message romantique à la mauvaise personne ?
piquant|Qui pourrait relire une conversation quinze fois pour comprendre un simple emoji ?
piquant|Qui pourrait tomber sous le charme d'une personne juste à cause de sa voix ?
piquant|Qui pourrait avoir un crush secret pendant des mois sans jamais rien dire ?
piquant|Qui pourrait réussir un premier rendez-vous avec une phrase d'accroche complètement nulle ?
piquant|Qui pourrait faire le plus beau cadeau romantique avec un budget de cinq euros ?
piquant|Qui pourrait demander conseil à tout le groupe avant d'envoyer un seul message ?
piquant|Qui pourrait prétendre ne pas être jaloux alors que son visage dit le contraire ?
piquant|Qui pourrait faire une déclaration d'amour en public sans perdre son courage ?
piquant|Qui pourrait trouver une raison de revoir quelqu'un après un rendez-vous raté ?
piquant|Qui pourrait partir en vacances en amoureux sur un coup de tête ?
piquant|Qui pourrait devenir le meilleur coach sentimental des autres sans suivre ses propres conseils ?
piquant|Qui pourrait avoir le plus de mal à cacher qu'une personne lui plaît ?
`,'who');
const IMPOSTOR=rows(`
fun|Distributeur automatique
fun|Clé USB
fun|Escape game
fun|Mariage
fun|Karaoké
fun|Contrôle de sécurité à l'aéroport
fun|Camping
fun|Météo
fun|Trampoline
fun|Chaussette perdue
fun|Micro-ondes
fun|Restaurant étoilé
fun|Brocante
fun|Tapis roulant
fun|Panne de Wi-Fi
fun|Piscine municipale
fun|Clown
fun|Pyjama
fun|Magnétoscope
fun|Ticket de caisse
fun|Télécommande
fun|Caddie
fun|Fast-food
fun|Champ de maïs
fun|Machine à laver
fun|Ascenseur
fun|Course de karting
fun|Raquette
fun|Parc aquatique
fun|Pop-corn
fun|Bouchon de circulation
fun|Coussin chauffant
fun|Baguette de pain
fun|Robot aspirateur
fun|Cabine photo
fun|Glacière
fun|Fête foraine
fun|Coffre-fort
fun|Montagnes russes
fun|Déguisement
fun|Porte tournante
fun|Gare
fun|Livraison de colis
fun|Pik-nik improvisé
fun|Vente aux enchères
fun|Coupure de courant
fun|Machine à café
fun|Bateau de croisière
fun|Tente
fun|Valise
piquant|Premier rendez-vous
piquant|Crush secret
piquant|Baiser sous la pluie
piquant|Message à minuit
piquant|Dîner aux chandelles
piquant|Coup de foudre
piquant|Déclaration d'amour
piquant|Rendez-vous à l'aveugle
piquant|Playlist romantique
piquant|Lune de miel
piquant|Regard qui en dit long
piquant|Parfum séduisant
piquant|Lettre jamais envoyée
piquant|Danse en tête-à-tête
piquant|Jalousie
piquant|Faux prétexte pour se revoir
`,'imp');
const AUTHOR=rows(`
fun|Quel serait ton surnom de super-héros si ton pouvoir était ton plus grand défaut ?
fun|Invente le pire slogan possible pour te présenter à un entretien.
fun|Quelle habitude bizarre de toi pourrait devenir une discipline olympique ?
fun|Quel mensonge inoffensif racontais-tu quand tu étais enfant ?
fun|Si ton cerveau avait un message d'erreur, lequel apparaîtrait le plus souvent ?
fun|Quelle chose totalement inutile sais-tu faire particulièrement bien ?
fun|Quel objet de ton quotidien porterait plainte contre toi s'il pouvait parler ?
fun|Quel métier improbable ferais-tu si tu devais changer demain ?
fun|Donne le titre d'une autobiographie qui décrirait ton année.
fun|Quelle est la pire excuse que tu pourrais inventer pour être en retard ?
fun|Décris un plat que tu pourrais manger tous les jours sans t'en lasser.
fun|Quelle situation banale te donne une confiance démesurée ?
fun|Quelle invention absurde devrait absolument exister ?
fun|Si tu pouvais supprimer une règle ridicule de la vie quotidienne, laquelle ?
fun|Quelle serait ta phrase de célébrité si tu devenais viral demain ?
fun|Que commanderais-tu si le menu d'un restaurant était complètement illisible ?
fun|Quelle chose te fait rire alors que personne ne comprend pourquoi ?
fun|Quel objet emporterais-tu dans une maison hantée uniquement pour te rassurer ?
fun|Quelle chanson choisirais-tu comme musique d'entrée dans une pièce ? (titre uniquement)
fun|Quelle serait ta stratégie pour survivre seul sur une île avec trois objets ?
fun|Quelles seraient les premières paroles d'un discours totalement improvisé ?
fun|Quel talent inutile aimerais-tu apprendre juste pour impressionner ?
fun|Quelle tradition étrange inventerais-tu pour les repas entre amis ?
fun|Quel est le pire prénom que tu donnerais à un robot aspirateur ?
fun|Quel plat donnerait le meilleur nom de rappeur ?
fun|Imagine une notification que ton frigo pourrait t'envoyer.
fun|À quoi ressemblerait ton excuse si tu étais surpris à parler à un miroir ?
fun|Quel serait le titre du film de ton plus grand fou rire ?
fun|Quel objet achèterais-tu si tu devais dépenser 20 € en moins d'une minute ?
fun|Quelle serait ta seule règle si tu dirigeais le monde pendant un jour ?
fun|Quel bruit bizarre pourrait symboliser ton réveil du matin ?
fun|Quelle activité ferais-tu si les adultes avaient une récréation obligatoire ?
fun|Quelle serait la pire chose à dire en entrant dans un ascenseur silencieux ?
fun|Invente le nom d'un restaurant qui te ressemble.
fun|Quel cadeau insolite te ferait vraiment plaisir ?
fun|Quel petit détail pourrait immédiatement gâcher tes vacances ?
fun|Si tu devais inventer un nouveau sport avec des objets de cuisine, lequel ?
fun|Quelle obsession légère mériterait d'être affichée sur ton tee-shirt ?
fun|Décris ton humeur en trois mots complètement décalés.
fun|Quel aliment défendrais-tu dans un débat comme s'il s'agissait d'une cause nationale ?
piquant|Quelle phrase d'accroche complètement nulle pourrait malgré tout te faire rire ?
piquant|Quel détail peut rendre quelqu'un instantanément charmant à tes yeux ?
piquant|Quel serait ton rendez-vous romantique idéal avec seulement dix euros ?
piquant|Quelle chose innocente peut te faire rougir ?
piquant|Invente un compliment drôle que tu pourrais envoyer à un crush.
piquant|Quel est le signe le plus subtil que quelqu'un te plaît ?
piquant|Quel cliché romantique reconnais-tu trouver adorable ?
piquant|Quelle serait ta pire excuse pour proposer un deuxième rendez-vous ?
piquant|Quel accessoire peut rendre une tenue irrésistible selon toi ?
piquant|Quelle serait ta phrase pour sortir élégamment d'un rendez-vous gênant ?
piquant|Quel emoji décrit le mieux ta façon de flirter ?
piquant|Quel serait le titre du film de ta vie amoureuse, réel ou inventé ?
piquant|Quelle petite attention te touche plus qu'un gros cadeau ?
piquant|Quel lieu improbable pourrait devenir le meilleur rendez-vous du monde ?
piquant|Quelle est la chose la plus maladroite qu'un personnage fictif pourrait faire pour séduire ?
piquant|Quel compliment surprenant te ferait sourire pour le reste de la journée ?
`,'auth');
const RANK=rows(`
fun|Les pires endroits pour se faire enfermer une nuit|Supermarché|Bureau|Gare|Salle de sport|Magasin de meubles
fun|Les meilleurs pouvoirs du quotidien|Téléportation|Mémoire parfaite|Comprendre les animaux|Réparer n'importe quoi|Mettre le temps en pause
fun|Les meilleurs plats de fin de soirée|Pizza|Tacos|Pâtes|Sandwich|Crêpes
fun|Les choses les plus gênantes en public|Trébucher|Oublier un prénom|Rire au mauvais moment|Envoyer un vocal par erreur|Dire bonjour à quelqu'un qui ne te connaît pas
fun|Les meilleurs prétextes pour annuler un plan|Trop fatigué|Autre rendez-vous|Météo|Travail imprévu|Besoin d'une soirée tranquille
fun|Les cadeaux les plus utiles|Carte cadeau|Parfum|Chargeur|Sac de voyage|Album photo
fun|Les meilleurs métiers à essayer une journée|Pilote|Chef cuisinier|Acteur|Détective|Écrivain
fun|Les pires pannes au mauvais moment|Téléphone déchargé|Wi-Fi coupé|Voiture en panne|Ascenseur bloqué|Machine à laver ouverte
fun|Les meilleurs animaux de compagnie imaginaires|Dragon miniature|Renard parlant|Chat invisible|Pingouin danseur|Tortue télépathe
fun|Les meilleures manières de dépenser 100 €|Restaurant|Shopping|Activité entre amis|Petit voyage|Épargne
fun|Les pires réveils|Alarme stridente|Quelqu'un chante|Appel professionnel|Panne de courant|Chat sur ton visage
fun|Les meilleurs lieux pour des vacances improvisées|Montagne|Plage|Grande ville|Campagne|Île
fun|Les meilleures choses à recevoir gratuitement à vie|Billets d'avion|Restaurants|Essence|Vêtements|Logement
fun|Les meilleurs jeux à faire en groupe|Karaoké|Quiz|Escape game|Mime|Jeu d'enquête
fun|Les pires bruits dans une salle silencieuse|Sonnerie|Hoquet|Rire|Chaise qui grince|Notification vocale
fun|Les plus grands petits plaisirs|Lit propre|Douche chaude|Pain frais|Soleil d'hiver|Message inattendu
fun|Les meilleurs pouvoirs pour gagner un débat|Lire les pensées|Mémoire des faits|Calme absolu|Humour parfait|Parler toutes les langues
fun|Les pires objets à oublier avant un voyage|Passeport|Téléphone|Chargeur|Portefeuille|Chaussures
fun|Les meilleurs desserts|Tiramisu|Fondant au chocolat|Cheesecake|Glace|Mille-feuille
fun|Les activités à refaire en vacances|Randonnée|Musée|Balade en bateau|Marché local|Parc d'attractions
fun|Les meilleurs cadeaux surprises|Voyage|Billet de concert|Repas préparé|Lettre manuscrite|Activité insolite
fun|Les meilleurs accessoires inutiles|Mini ventilateur|Chaussettes lumineuses|Mug chauffant|Lunettes fluo|Porte-clés qui parle
fun|Les pires phrases en entretien|J'ai oublié mon CV|Je suis ici par hasard|Je déteste les réveils|Vous payez combien ?|C'est mon frère qui m'a inscrit
fun|Les meilleurs endroits pour se détendre|Bibliothèque|Spa|Jardin|Plage vide|Canapé
fun|Les meilleurs talents à maîtriser|Cuisiner|Danser|Dessiner|Parler en public|Réparer une voiture
fun|Les pires voisins imaginaires|DJ nocturne|Chanteur d'opéra|Bricoleur du dimanche|Propriétaire de vingt perroquets|Comédien qui répète sans arrêt
fun|Les meilleurs objets à enchanter|Portefeuille|Clés|Chaussures|Miroir|Téléphone
fun|Les meilleurs en-cas de cinéma|Pop-corn|Bonbons|Nachos|Chocolat|Glace
fun|Les meilleurs transports en voyage|Train|Avion|Voiture|Bateau|Vélo
fun|Les meilleures raisons de partir plus tôt d'une fête|Fatigue|Travail demain|Envie de tranquillité|Dernier transport|Faim
fun|Les meilleurs styles de soirées|Jeux de salon|Repas chic|Soirée dansante|Cinéma maison|Barbecue
fun|Les petits problèmes les plus énervants|Câble emmêlé|File qui n'avance pas|Mot de passe oublié|Tache de café|Batterie à 1 %
piquant|Les meilleures idées de premier rendez-vous|Café tranquille|Bowling|Balade de nuit|Dîner original|Cours de danse
piquant|Les détails les plus charmants|Sourire|Voix|Humour|Élégance|Attention aux autres
piquant|Les pires maladresses en rendez-vous|Oublier le prénom|Parler uniquement de soi|Arriver trop tard|Regarder son téléphone|Raconter une blague incompréhensible
piquant|Les meilleures attentions romantiques|Message du matin|Fleurs inattendues|Repas préparé|Playlist personnelle|Petit mot écrit à la main
piquant|Les meilleurs cadres pour un baiser de cinéma|Pluie légère|Coucher de soleil|Place illuminée|Balcon|Gare après un long voyage
piquant|Les meilleures qualités chez quelqu'un|Humour|Sincérité|Confiance|Curiosité|Générosité
piquant|Les meilleures manières de dire qu'une personne te plaît|Compliment direct|Invitation à un café|Lettre|Regard complice|Message drôle
piquant|Les pires excuses de rendez-vous raté|Mon chat a mangé mes clés|J'ai changé de fuseau horaire|Mon GPS m'a trahi|Je croyais que c'était demain|Mon téléphone est en grève
piquant|Les meilleures surprises de couple|Week-end improvisé|Petit-déjeuner au lit|Album souvenirs|Soirée à thème|Cadeau fait main
piquant|Les styles de rendez-vous les plus mémorables|Mini-golf|Pique-nique nocturne|Musée insolite|Cours de cuisine|Fête foraine
`,'rank').map(q=>{const [title,...items]=q.text.split('|');return {id:q.id,level:q.level,text:title,items};});
const MATCH=rows(`
fun|Cite un objet qu'on oublie souvent avant de partir.
fun|Cite un aliment qu'on mange avec les doigts.
fun|Cite un métier qu'on imagine dans un film d'action.
fun|Cite un mot qu'on peut crier en gagnant.
fun|Cite un pays qu'on associe au soleil.
fun|Cite quelque chose qu'on trouve sous un lit.
fun|Cite une excuse classique pour arriver en retard.
fun|Cite un animal qu'on ne voudrait pas croiser dans sa cuisine.
fun|Cite quelque chose qu'on fait quand le Wi-Fi ne marche plus.
fun|Cite un objet qu'on prête mais qu'on oublie de récupérer.
fun|Cite un plat qu'on commande à minuit.
fun|Cite un bruit qui réveille tout le monde.
fun|Cite un objet de cuisine inutile pour cuisiner mais drôle.
fun|Cite un vêtement qu'on met quand il fait froid.
fun|Cite un parfum de glace classique.
fun|Cite une activité qu'on fait à la plage.
fun|Cite un personnage qu'on pourrait imiter à une soirée.
fun|Cite une marque qu'on reconnaît sans lire son nom.
fun|Cite un endroit où il faut parler doucement.
fun|Cite un cadeau offert quand on manque d'idées.
fun|Cite un objet qui se casse toujours au pire moment.
fun|Cite un aliment qu'on défendrait dans un débat.
fun|Cite un mot qu'on répète quand on est surpris.
fun|Cite un objet qu'on garde dans la voiture.
fun|Cite une activité que les gens reportent au lendemain.
fun|Cite quelque chose qui colle partout.
fun|Cite une raison de changer de trottoir.
fun|Cite un lieu où on prend trop de photos.
fun|Cite un objet rond qu'on utilise souvent.
fun|Cite un endroit où attendre paraît interminable.
fun|Cite un objet qu'on retrouve toujours au fond d'un sac.
fun|Cite une chose qu'on achète juste avant de voyager.
fun|Cite un prénom qu'on donnerait à un chat.
fun|Cite un son qu'on entend dans une cuisine.
fun|Cite un objet que tout le monde perd régulièrement.
fun|Cite une activité de dimanche pluvieux.
fun|Cite un fruit de couleur jaune.
fun|Cite un jeu qu'on peut faire sans matériel.
fun|Cite une chose qu'on regarde instinctivement en se réveillant.
fun|Cite un accessoire typique de vacances.
fun|Cite un mot qu'on utilise pour éviter de répondre.
fun|Cite un aliment qui met souvent les gens en désaccord.
piquant|Cite un mot qu'on utilise pour complimenter quelqu'un.
piquant|Cite un endroit classique pour un premier rendez-vous.
piquant|Cite un emoji qu'on envoie à un crush.
piquant|Cite un cadeau romantique classique.
piquant|Cite un détail physique qu'on remarque souvent en premier.
piquant|Cite quelque chose qu'on fait quand on est nerveux devant quelqu'un qui nous plaît.
piquant|Cite une phrase qu'on dit après un rendez-vous réussi.
piquant|Cite une chose qu'on partage pendant un dîner romantique.
piquant|Cite une couleur que tu associes à la séduction.
piquant|Cite un accessoire qui donne du style.
piquant|Cite une raison pour laquelle un rendez-vous devient gênant.
piquant|Cite un lieu qu'on associe aux déclarations d'amour.
`,'match');
const PRICE=rows(`
fun|Pour combien accepterais-tu de porter uniquement des vêtements jaunes pendant un mois ?
fun|Pour combien accepterais-tu de n'utiliser que des couverts en bois pendant un an ?
fun|Pour combien accepterais-tu de dormir dans une tente dans ton salon pendant six mois ?
fun|Pour combien accepterais-tu d'échanger ton téléphone contre un téléphone à touches pendant un an ?
fun|Pour combien accepterais-tu de passer tes vacances sans Internet ?
fun|Pour combien accepterais-tu d'arriver une heure en avance à chaque rendez-vous pendant deux ans ?
fun|Pour combien accepterais-tu de parler uniquement en chuchotant pendant une semaine ?
fun|Pour combien accepterais-tu d'offrir tous tes cadeaux d'anniversaire à un proche choisi au hasard pendant cinq ans ?
fun|Pour combien accepterais-tu de ne plus jamais commander de livraison de repas ?
fun|Pour combien accepterais-tu d'écouter le même morceau de musique tous les matins pendant un an ?
fun|Pour combien accepterais-tu de cuisiner chaque repas avec un seul ustensile pendant un mois ?
fun|Pour combien accepterais-tu de porter un chapeau ridicule à chaque sortie pendant six mois ?
fun|Pour combien accepterais-tu de vivre six mois sans télévision ni plateformes de streaming ?
fun|Pour combien accepterais-tu de te lever à cinq heures tous les samedis pendant un an ?
fun|Pour combien accepterais-tu de faire toutes tes courses avec une liste écrite par un ami pendant un mois ?
fun|Pour combien accepterais-tu de ne jamais pouvoir choisir ta place au cinéma ?
fun|Pour combien accepterais-tu de te faire coiffer par un ami chaque semaine pendant six mois ?
fun|Pour combien accepterais-tu d'apprendre une chorégraphie et de la présenter à une fête privée ?
fun|Pour combien accepterais-tu que ton téléphone affiche une phrase ridicule sur son écran de verrouillage pendant un an ?
fun|Pour combien accepterais-tu de ne plus utiliser d'ascenseur pendant cinq ans ?
fun|Pour combien accepterais-tu de faire un discours de dix minutes sur les chaussettes devant tes amis ?
fun|Pour combien accepterais-tu de porter des baskets dépareillées pendant trois mois ?
fun|Pour combien accepterais-tu de ne plus prononcer ton mot préféré pendant un an ?
fun|Pour combien accepterais-tu de laisser tes amis choisir ta prochaine destination de vacances ?
fun|Pour combien accepterais-tu de présenter tous tes repas comme dans une émission de cuisine pendant un mois ?
fun|Pour combien accepterais-tu de déjeuner du même plat tous les jours pendant quatre semaines ?
fun|Pour combien accepterais-tu de laisser un ami choisir ton avatar sur tous tes jeux pendant un an ?
fun|Pour combien accepterais-tu de remplacer toutes tes sonneries par ton propre rire pendant un an ?
fun|Pour combien accepterais-tu de vivre sans miroirs pendant un mois ?
fun|Pour combien accepterais-tu de porter une tenue de super-héros à un barbecue entre amis ?
fun|Pour combien accepterais-tu de passer une semaine à communiquer uniquement par notes écrites ?
fun|Pour combien accepterais-tu de ne plus jamais prendre de photo de nourriture ?
fun|Pour combien accepterais-tu de laisser tes amis choisir ton prochain fond d'écran pour un an ?
fun|Pour combien accepterais-tu de raconter une anecdote inventée à chaque repas de groupe pendant un mois ?
fun|Pour combien accepterais-tu de regarder uniquement des films choisis par tes amis pendant un an ?
fun|Pour combien accepterais-tu d'avoir une voix de robot chaque fois que tu dis bonjour, pendant une semaine ?
fun|Pour combien accepterais-tu de ranger ta chambre selon un ordre alphabétique pendant un an ?
fun|Pour combien accepterais-tu de faire toutes tes courses à pied pendant six mois ?
fun|Pour combien accepterais-tu de choisir ton prochain métier en tirant une option parmi cinq métiers acceptables ?
fun|Pour combien accepterais-tu de commencer chaque conversation en citant une devinette pendant un mois ?
fun|Pour combien accepterais-tu d'utiliser uniquement un sac à dos rose fluo pendant trois mois ?
fun|Pour combien accepterais-tu de n'avoir qu'une paire de chaussures pendant un an, renouvelable si usée ?
piquant|Pour combien accepterais-tu de demander un premier rendez-vous en utilisant une phrase d'accroche choisie par tes amis ?
piquant|Pour combien accepterais-tu de chanter une sérénade à ton partenaire consentant devant des amis ?
piquant|Pour combien accepterais-tu de laisser un ami choisir la tenue de ton prochain rendez-vous ?
piquant|Pour combien accepterais-tu de passer un mois sans envoyer d'emoji à ton crush ou partenaire ?
piquant|Pour combien accepterais-tu de faire une déclaration romantique improvisée dans un karaoke privé ?
piquant|Pour combien accepterais-tu de décrire ton rendez-vous idéal à tout le groupe ?
piquant|Pour combien accepterais-tu de porter une tenue extravagante lors d'un rendez-vous avec quelqu'un qui est d'accord ?
piquant|Pour combien accepterais-tu de laisser le groupe inventer une phrase de présentation romantique fictive pour toi ?
piquant|Pour combien accepterais-tu de jouer le rôle d'un coach en séduction dans un sketch de cinq minutes ?
piquant|Pour combien accepterais-tu d'écrire un poème romantique volontairement ridicule et de le lire au groupe ?
piquant|Pour combien accepterais-tu de raconter ton pire faux pas de flirt, même en version inventée ?
piquant|Pour combien accepterais-tu de faire un rendez-vous à l'aveugle choisi par tes amis, avec une personne volontaire ?
piquant|Pour combien accepterais-tu de recevoir un surnom romantique ridicule pendant tous les repas du groupe durant un mois ?
piquant|Pour combien accepterais-tu de laisser un ami créer une playlist romantique fictive à ton nom ?
`,'price');
export const BANK={who:WHO,impostor:IMPOSTOR,author:AUTHOR,blindrank:RANK,samebrain:MATCH,price:PRICE};
export const getBank=(mode,level='fun')=>BANK[mode].filter(q=>level==='all'||q.level===level);
// 'all' inclut Piquant : l'interface doit le proposer uniquement après consentement de tous les adultes.

// Dilemmes originaux. Séparateur : thème|A|B.
const majorityText = `
Secrets|Que tout le monde sache pour qui tu votes|Que tout le monde connaisse ton salaire
Quotidien|Ne plus jamais dormir dans un lit|Ne plus jamais prendre de douche (tu peux te laver autrement)
Secrets|Lire toutes les conversations où l'on parle de toi|Ne jamais savoir ce que les gens pensent vraiment de toi
Argent|Recevoir 500 000 € mais ton pire rival reçoit 5 millions|Ne rien recevoir tous les deux
Mémoire|Effacer ton pire souvenir|Revivre ta meilleure journée une seule fois
Relations|Savoir pourquoi toutes tes anciennes amitiés se sont terminées|Savoir exactement lesquelles de tes amitiés actuelles dureront
Gêne|Que ton historique de recherche soit projeté à chaque anniversaire|Que tes brouillons de messages soient lus au prochain repas de famille
Quotidien|Être toujours en avance de deux heures|Être toujours en retard de trente minutes
Morale|Dire une vérité douloureuse à quelqu'un qui ne la soupçonne pas|Laisser cette personne heureuse dans son ignorance
Argent|Être riche sans pouvoir offrir quoi que ce soit à tes proches|Avoir un revenu modeste mais pouvoir aider tous tes proches
Relations|Toujours savoir quand on te ment|Toujours savoir pourquoi on te ment
Absurde|Que tes chaussures applaudissent à chaque pas|Que ton téléphone crie ton prénom à chaque notification
Psychologie|Ne plus jamais ressentir de honte|Ne plus jamais ressentir de jalousie
Temps|Recommencer tes 18 ans avec tes souvenirs actuels|Avancer de dix ans avec une vie financièrement assurée
Argent|Être payé 100 € chaque fois que tu dis une vérité gênante|Être payé 1 € chaque fois que tu fais rire quelqu'un
Mémoire|Oublier tous les films et séries pour les redécouvrir|Oublier toute la musique pour la redécouvrir
Gêne|Rire nerveusement à chaque conversation sérieuse|Avoir le hoquet chaque fois que tu essaies de séduire quelqu'un
Social|Être adoré sans être jamais compris|Être parfaitement compris par une seule personne
Argent|Habiter gratuitement où tu veux mais déménager chaque année|Posséder une maison à vie dans une ville que tu détestes
Morale|Gagner une compétition grâce à une erreur d'arbitrage|Perdre alors que tu as réellement été le meilleur
Temps|Connaître la date de tous les grands tournants de ta vie sans connaître leur nature|Connaître leur nature sans savoir quand ils arriveront
Quotidien|Ne pouvoir manger que des plats que tu cuisines toi-même|Ne plus jamais pouvoir cuisiner
Relations|Que tes amis oublient ton anniversaire chaque année|Qu'ils se souviennent de toutes tes erreurs
Gêne|Que tous tes appels téléphoniques soient sur haut-parleur|Que tous tes messages soient lus à voix haute avant envoi
Morale|Être pardonné par quelqu'un sans pouvoir t'expliquer|Pouvoir tout expliquer mais ne jamais être pardonné
Argent|Gagner 200 € pour chaque journée sans téléphone|Gagner 500 € pour chaque journée sans parler
Quotidien|Ne plus jamais écouter de musique seul|Ne plus jamais écouter de musique avec les autres
Absurde|Avoir un générique de sitcom quand tu entres quelque part|Entendre des applaudissements chaque fois que tu mens
Psychologie|Toujours trouver le mot parfait mais trop tard|Toujours parler spontanément et devoir ensuite t'expliquer
Secrets|Voir tout ce que tes amis cachent sur eux-mêmes|Leur laisser voir tout ce que tu caches sur toi-même
Temps|Pouvoir rejouer une conversation par semaine|Pouvoir avancer en accéléré une heure par jour
Quotidien|Avoir toujours trop chaud dans les transports|Avoir toujours froid chez toi
Argent|Avoir un excellent salaire pour un travail dont personne ne comprend l'utilité|Un salaire moyen pour un travail dont tout le monde admire l'utilité
Relations|Perdre le contact avec une personne chaque année|Ne plus jamais rencontrer de nouvelle personne
Gêne|Porter exactement les vêtements choisis par tes amis|Manger exactement ce que tes amis choisissent pour toi
Morale|Tenir une promesse qui te coûte beaucoup|Rompre cette promesse pour aider une autre personne
Temps|Avoir une semaine de vacances supplémentaire chaque mois mais travailler le dimanche|Ne travailler que quatre jours par semaine sans vacances supplémentaires
Absurde|Parler uniquement en rimes en public|Devoir chanter chaque question que tu poses
Psychologie|Ne jamais être impressionné|Être impressionné par tout et n'importe quoi
Quotidien|Ne plus utiliser de GPS|Ne plus utiliser de traducteur
Argent|Recevoir un héritage énorme sans que personne le sache|Gagner ton premier million publiquement à force de travail
Relations|Être entouré d'amis qui te ressemblent parfaitement|Être entouré d'amis qui te contredisent intelligemment
Gêne|Envoyer automatiquement tes notes vocales sans pouvoir les réécouter|Envoyer automatiquement tes photos sans pouvoir les supprimer
Mémoire|Te rappeler de tous les compliments|Te rappeler de toutes les bonnes actions que tu as faites
Argent|Payer moitié prix toute ta vie mais ne rien pouvoir revendre|Toujours payer plein tarif mais revendre selon tes propres conditions
Psychologie|Savoir exactement ce que tu regretteras plus tard|Savoir exactement ce dont tu seras fier plus tard
Morale|Respecter une règle injuste qui te favorise|La dénoncer en perdant ton avantage
Absurde|Entendre une sonnerie chaque fois que quelqu'un pense à toi|Être obligé de dire son prénom chaque fois que tu penses à quelqu'un
Temps|Pouvoir suspendre le temps dix minutes par jour sans bouger toi-même|Pouvoir dormir dix minutes et te sentir reposé deux heures
Social|N'avoir qu'un seul ami proche qui connaît tout de toi|Avoir dix bons amis qui ne connaissent que des parties de toi
Quotidien|Ne jamais pouvoir fermer complètement une porte|Ne jamais pouvoir éteindre complètement la lumière
Argent|Avoir 100 000 € à dépenser aujourd'hui uniquement avec tes amis|Avoir 50 000 € à dépenser seul quand tu veux
Médias|Ne plus jamais regarder de vidéo courte|Ne plus jamais regarder de film ou de série
Gêne|Que ton visage trahisse immédiatement toute jalousie|Que ton visage trahisse immédiatement tout ennui
Morale|Sauver une tradition que tout le monde aime mais qui te déplaît|Lancer une nouvelle tradition que personne ne comprend encore
Temps|Être dix ans plus jeune uniquement dans ton apparence|Être dix ans plus jeune uniquement dans ton énergie
Absurde|Avoir une voix de GPS en colère|Avoir une voix de commentateur sportif à chaque discussion
Relations|Pouvoir revivre la première rencontre avec ton meilleur ami|Pouvoir voir votre dernière conversation dans cinquante ans
Argent|Ne jamais avoir à payer de loyer|Ne jamais avoir à payer nourriture et transports
Psychologie|Toujours savoir quelle est la bonne décision sans savoir pourquoi|Toujours comprendre les conséquences sans savoir quelle décision prendre
Quotidien|Ne plus jamais prendre de photo|Ne plus jamais regarder les photos que tu as prises
Social|Être invité à tous les événements mais ne pouvoir rester qu'une heure|Être rarement invité mais pouvoir rester aussi longtemps que tu veux
Gêne|Que chacun voie combien de fois tu as consulté son profil|Que chacun voie combien de fois tu as relu vos conversations
Argent|Obtenir tout ce que tu demandes à condition de le rendre dans un an|Payer deux fois plus pour tout ce que tu gardes à vie
Mémoire|Ne jamais oublier un visage|Ne jamais oublier un prénom
Morale|Dire à un ami qu'il va probablement échouer|L'encourager sans lui dire ce que tu penses
Absurde|Que chaque repas ait exactement le même goût sauf le dessert|Que chaque boisson ait le même goût sauf l'eau
Temps|Avoir une heure de plus chaque jour mais qu'elle soit toujours à 5 h du matin|Avoir une journée libre de plus par mois mais sans prévenir
Relations|Que tes proches connaissent tous tes projets avant toi|Qu'ils découvrent toujours tes projets après leur réalisation
Quotidien|Ne plus jamais choisir ta place au restaurant ou au cinéma|Ne plus jamais choisir ce que tu commandes
Secrets|Voir une note de confiance au-dessus de chaque tête|Voir une note de sincérité au-dessus de chaque tête
Argent|Pouvoir doubler une fois par an le salaire de quelqu'un que tu choisis|Pouvoir augmenter le tien de 10 % chaque année
Gêne|Être obligé de te présenter avec ton pire surnom|Être obligé de raconter ta dernière erreur à chaque nouvelle rencontre
Psychologie|Être capable de te motiver à tout moment|Être capable de te détendre à tout moment
Temps|Pouvoir vivre une journée de ton futur comme spectateur|Pouvoir revoir une journée oubliée de ton passé
Social|Être celui qui organise toujours les sorties|Être celui qui doit toujours adapter son emploi du temps aux autres
Morale|Donner une seconde chance à quelqu'un qui t'a déçu|Refuser une seconde chance et garder ta tranquillité
Absurde|Devoir porter des lunettes de soleil chaque fois que tu parles d'argent|Devoir porter un chapeau ridicule chaque fois que tu parles d'amour
Argent|Être riche dans un pays où tu ne connais personne|Avoir juste de quoi vivre dans le quartier de tous tes proches
Quotidien|Ne jamais pouvoir écouter une chanson deux fois de suite|Ne jamais pouvoir regarder un épisode deux fois
Psychologie|Connaître ta meilleure qualité selon chaque proche|Connaître ton plus grand défaut selon chaque proche
Relations|Que ton meilleur ami ait exactement ton caractère|Qu'il ait exactement les qualités qui te manquent
Gêne|Arriver à chaque fête avec le mauvais dress code|Arriver à chaque fête en étant la première personne
Temps|Pouvoir revivre une heure de ton enfance chaque année|Pouvoir parler une heure à ton toi du futur chaque année
Morale|Gagner un débat en ayant tort|Perdre un débat en ayant raison
Absurde|Que tous les miroirs te montrent avec une coiffure différente|Que toutes les photos te montrent avec une expression différente
Quotidien|Avoir un frigo toujours plein sans jamais savoir de quoi|Avoir des repas parfaitement planifiés mais identiques chaque semaine
Secrets|Savoir à qui tu manques au quotidien|Savoir qui pense à toi seulement quand il a besoin de quelque chose
Argent|Ne travailler que trois heures par jour mais sur un métier répétitif|Travailler huit heures par jour sur un métier passionnant
Psychologie|Ne plus jamais ressentir de nostalgie|Ne plus jamais ressentir d'impatience
Relations|Retrouver toutes les personnes que tu as perdues de vue|Rencontrer dès demain les personnes importantes de ton futur
Gêne|Avoir une touche pause avant chaque mot embarrassant, visible de tous|Avoir une touche effacer après chaque mot embarrassant mais tout le monde s'en souvient
Morale|Recevoir un cadeau précieux que tu sais avoir été choisi au hasard|Recevoir un petit cadeau choisi avec énormément de soin
Temps|Dormir quatre heures et être en pleine forme mais ne jamais rêver|Dormir huit heures et rêver de choses incroyables chaque nuit
Absurde|Que chaque éternuement déclenche un mini feu d'artifice silencieux|Que chaque bâillement allume les lumières de la pièce
Quotidien|Ne jamais pouvoir changer de place une fois assis|Ne jamais pouvoir rester plus d'une heure au même endroit
Argent|Gagner autant en une année qu'en trois mais sans aucun week-end cette année-là|Gagner normalement tout en gardant tes week-ends
Social|Qu'on te demande toujours un avis mais qu'on ne le suive jamais|Qu'on suive souvent ton avis mais qu'on ne te remercie jamais
Psychologie|Savoir quand quelqu'un t'apprécie sans savoir pourquoi|Savoir pourquoi quelqu'un t'apprécie sans savoir à quel point
Secrets|Publier chaque semaine une pensée aléatoire de ton passé|Publier chaque semaine une photo aléatoire jamais partagée
Relations|Devoir faire confiance à un inconnu pour un grand projet|Devoir faire confiance à un ami qui manque d'expérience
Morale|Être le seul à savoir que ton succès est mérité|Être applaudi pour un succès que tu estimes ne pas mériter
Gêne|Que ton rire soit ton unique sonnerie personnalisée|Que ta voix endormie soit ton unique répondeur
Temps|Pouvoir poser une question par an à ton futur toi|Pouvoir envoyer un conseil par an à ton passé toi
Quotidien|Pouvoir choisir ton voisinage mais pas ton logement|Pouvoir choisir ton logement mais pas ton voisinage
Argent|Avoir un budget illimité pour voyager uniquement seul|Avoir un petit budget pour voyager toujours accompagné
Psychologie|Avoir une mémoire parfaite des faits mais pas des émotions|Avoir une mémoire parfaite des émotions mais pas des faits
Relations|Que tes proches te disent toujours exactement ce qu'ils pensent|Qu'ils choisissent toujours leurs mots pour te préserver
Morale|Défendre une personne que tu n'aimes pas mais qui a raison|Soutenir un ami qui a tort sans mentir sur les faits
Absurde|Que ton prénom change automatiquement chaque lundi|Que ton accent change automatiquement chaque lundi
Quotidien|Ne plus jamais pouvoir manger dehors|Ne plus jamais pouvoir manger chez toi
Secrets|Connaître tous les secrets de ton meilleur ami sans en parler|Savoir qu'il connaît tous les tiens sans connaître les siens
Temps|Ne vivre que dans des journées ensoleillées mais identiques en durée|Vivre toutes les saisons avec des journées de durée imprévisible
Argent|Être propriétaire à 25 ans mais vivre avec des colocataires pendant dix ans|Être locataire jusqu'à 40 ans mais vivre toujours seul
Gêne|Que ton dernier message soit lu à chaque fois que tu présentes ton téléphone|Que ta dernière recherche soit affichée sur ton écran de verrouillage
Social|Être la personne la plus drôle de chaque groupe|Être la personne à qui tout le monde confie ses problèmes
Mémoire|Garder parfaitement les souvenirs de vacances mais oublier les dates|Garder parfaitement les dates mais perdre beaucoup de détails
Morale|Être jugé sur tes intentions|Être jugé uniquement sur les conséquences de tes actions
Argent|Ne plus rien acheter neuf mais acheter autant que tu veux|N'acheter que du neuf mais avec un budget limité
Quotidien|Toujours cuisiner pour deux même quand tu es seul|Toujours manger seul même en présence de monde
Relations|Pouvoir éliminer un malentendu entre deux proches|Pouvoir empêcher un futur malentendu sans savoir lequel
Gêne|Que ton téléphone affiche ton humeur du jour|Que ton téléphone affiche tes heures de sommeil du jour
Absurde|Avoir un double parfait qui fait toutes tes tâches mais donne son avis sur tout|Avoir un assistant silencieux qui se trompe une fois par jour
Psychologie|Ne jamais pouvoir te comparer aux autres|Toujours savoir exactement à quoi tu es meilleur ou moins bon
Temps|Avoir toujours dix minutes pour répondre à une question|Avoir toujours la réponse parfaite dix minutes après
Social|Être respecté par des gens que tu ne fréquentes pas|Être apprécié par des gens qui ne te respectent pas toujours
Argent|Recevoir 500 € par mois à dépenser en expériences seulement|Recevoir 300 € par mois à dépenser librement
Morale|Réparer une injustice ancienne qui ne te concerne plus|Empêcher une injustice future que tu ne verras jamais
Quotidien|Lire tous les menus du restaurant avant de choisir|Commander toujours sans regarder le menu
Secrets|Savoir quand tu as été la première pensée de quelqu'un|Savoir quand tu as été la dernière pensée de quelqu'un
Gêne|Que chaque compliment que tu reçois soit affiché au mur de ta chambre|Que chaque critique que tu reçois soit affichée sur ton téléphone
Temps|Passer un an à apprendre tout ce qui te passionne sans être payé|Travailler un an sans apprendre de nouvelles choses avec un salaire doublé
Relations|Connaître toutes les raisons pour lesquelles on te choisit|Connaître toutes les raisons pour lesquelles on ne te choisit pas
Psychologie|Ne jamais être surpris par une mauvaise nouvelle|Ne jamais être surpris par une bonne nouvelle
Absurde|Avoir toujours un fond musical adapté à tes émotions|Avoir toujours un éclairage adapté à tes émotions
Quotidien|Ne plus utiliser d'ascenseur|Ne plus utiliser d'escaliers mécaniques
Argent|Pouvoir rendre gratuit un abonnement de ton choix pour toute ta vie|Pouvoir obtenir 30 % de réduction sur tous tes abonnements
Social|Que chacun se rappelle le meilleur moment passé avec toi|Que chacun oublie le pire moment passé avec toi
Morale|Pouvoir annuler une décision que tu as prise|Pouvoir annuler une décision que quelqu'un a prise à ta place
Gêne|Être toujours photographié en train de manger|Être toujours photographié en train de danser
Temps|Vivre tous tes week-ends avec la météo parfaite|Vivre tous tes jours de travail avec la météo parfaite
Secrets|Savoir exactement combien de personnes ont déjà eu un crush sur toi|Savoir combien de personnes te considèrent comme un exemple
Argent|Gagner 2000 € par mois sans horaires fixes mais devoir rester disponible|Gagner 1600 € par mois avec des horaires parfaitement fixes
Relations|Choisir tes collègues mais pas ton responsable|Choisir ton responsable mais pas tes collègues
Psychologie|Avoir confiance en tes décisions même lorsqu'elles sont mauvaises|Douter de tes décisions même lorsqu'elles sont excellentes
Quotidien|Avoir accès à toute bibliothèque du monde mais sans Internet|Avoir Internet illimité mais ne jamais entrer dans une bibliothèque
Absurde|Pouvoir parler aux animaux mais ils ne parlent que de nourriture|Pouvoir parler aux plantes mais elles ne parlent que de météo
Social|Toujours connaître les codes d'un groupe|Toujours oser être toi-même même en ignorant les codes
Temps|Avoir un jour de plus pour préparer chaque événement important|Avoir un jour de plus pour profiter de chaque événement réussi
Morale|Faire une bonne action qui sera oubliée|Faire une petite bonne action qui inspirera mille personnes
Argent|Être payé pour chaque idée que tu as|Être payé pour chaque idée que tu concrétises
Secrets|Savoir exactement ce que quelqu'un comprend de tes messages|Savoir exactement quelle émotion tes messages provoquent
Quotidien|Avoir un lit incroyablement confortable dans une chambre minuscule|Avoir une chambre incroyable avec un lit seulement correct
Relations|Avoir beaucoup de points communs avec ton partenaire|Avoir des différences qui vous poussent à découvrir de nouvelles choses
Psychologie|Pouvoir reconnaître immédiatement tes erreurs|Pouvoir reconnaître immédiatement tes réussites
Gêne|Appeler toujours les gens par leur mauvais prénom la première fois|Oublier systématiquement le dernier mot d'une phrase importante
Temps|Pouvoir revivre une fête sans en changer le déroulement|Pouvoir organiser une nouvelle fête sans connaître les invités à l'avance
Argent|Faire un métier très bien payé que tout le monde trouve ennuyeux|Faire un métier moyennement payé que tout le monde trouve génial
Morale|Tenir une promesse même si la situation a changé|Changer d'avis et expliquer honnêtement pourquoi
Absurde|Que ton ombre fasse l'inverse de tes mouvements|Que ton reflet ait toujours une seconde de retard
Quotidien|Ne plus jamais avoir à ranger mais devoir cuisiner chaque repas|Ne plus jamais cuisiner mais devoir ranger chaque jour
Social|Être toujours le premier informé d'une nouvelle sans pouvoir la partager|Être toujours le dernier informé mais libre d'en parler
Temps|Apprendre instantanément un talent et oublier progressivement les autres|Apprendre lentement tous les talents sans jamais les oublier
Secrets|Savoir quand quelqu'un t'évite volontairement|Savoir quand quelqu'un cherche volontairement à te voir
`;

const switchText = `
Argent|Recevoir 10 000 € par mois sans travailler|Gagner 3 000 € par mois dans le métier de tes rêves
Voyage|Voyager gratuitement à vie|Posséder une maison de rêve entièrement payée
Pouvoir|Pouvoir te téléporter n'importe où|Pouvoir apprendre n'importe quelle compétence en un jour
Argent|Obtenir 1 million d'euros maintenant|Recevoir 5 000 € par mois pendant vingt ans
Quotidien|Ne plus jamais avoir besoin de cuisiner|Ne plus jamais avoir besoin de faire le ménage
Temps|Avoir tous tes vendredis libres|Avoir douze semaines de congés par an
Social|Être invité partout gratuitement|Pouvoir organiser autant de fêtes gratuites que tu veux
Argent|Recevoir une voiture de rêve|Recevoir le prix de la voiture en argent avec 30 % de moins
Pouvoir|Pouvoir arrêter le temps quand tu veux|Pouvoir remonter de cinq minutes une fois par jour
Quotidien|Avoir une maison immense|Habiter en plein centre de ta ville préférée
Voyage|Passer six mois par an à l'étranger|Avoir un pied-à-terre gratuit dans trois pays
Argent|Ne plus payer aucun impôt légalement|Avoir tous tes frais de logement payés
Temps|Dormir seulement quatre heures et être reposé|Avoir une journée de vingt-six heures
Pouvoir|Comprendre toutes les langues|Jouer parfaitement de tous les instruments
Vie|Pouvoir changer de métier chaque année sans perdre de salaire|Avoir une carrière stable avec promotion annuelle
Argent|Recevoir 100 € chaque matin|Recevoir 1 000 € chaque mois et un bonus annuel
Quotidien|Avoir un chef personnel|Avoir un chauffeur personnel
Gêne|Pouvoir effacer toute situation gênante|Pouvoir transformer chaque gêne en blague réussie
Secrets|Savoir immédiatement si quelqu'un t'apprécie|Savoir immédiatement si quelqu'un te ment
Loisirs|Avoir des billets gratuits à tous les concerts|Avoir des billets gratuits pour tous les voyages en train
Argent|Manger gratuitement dans tous les restaurants|Manger gratuitement tout ce que tu veux chez toi
Pouvoir|Devenir excellent dans tout sport|Devenir excellent dans tout art
Temps|Pouvoir prolonger chaque bon moment d'une heure|Pouvoir raccourcir chaque moment ennuyeux d'une heure
Vie|Faire le tour du monde pendant un an|Construire la maison de tes rêves
Argent|Être payé pour dormir|Être payé pour apprendre
Quotidien|Avoir toujours une connexion Internet parfaite|Avoir toujours une batterie de téléphone chargée
Pouvoir|Savoir parfaitement négocier|Savoir parfaitement convaincre sans mentir
Social|Pouvoir faire rire n'importe qui|Pouvoir mettre n'importe qui à l'aise
Voyage|Pouvoir réserver gratuitement n'importe quel hôtel|Pouvoir réserver gratuitement n'importe quel vol
Argent|Recevoir un revenu à vie|Recevoir aujourd'hui une somme importante à gérer
Vie|Vivre dans une villa en bord de mer|Vivre dans un penthouse avec une vue incroyable sur ta ville
Quotidien|Avoir une garde-robe renouvelée gratuitement chaque mois|Avoir tout ton matériel technologique renouvelé gratuitement chaque année
Pouvoir|Pouvoir retrouver n'importe quel objet perdu|Pouvoir réparer n'importe quel objet cassé
Temps|Ne plus jamais attendre dans une file|Ne plus jamais être bloqué dans les embouteillages
Loisirs|Accéder gratuitement à tous les parcs d'attractions|Accéder gratuitement à tous les événements sportifs
Argent|Avoir 10 % de réduction sur tout toute ta vie|Avoir 50 % de réduction sur tout pendant cinq ans
Vie|Avoir une petite maison idéale dans tous les détails|Avoir une grande maison que tu pourras transformer lentement
Pouvoir|Pouvoir choisir la météo de chaque week-end|Pouvoir choisir la température de ton environnement immédiat
Voyage|Visiter chaque pays une fois|Visiter sans limite tes dix pays préférés
Quotidien|Avoir une hygiène de sommeil parfaite|Avoir une concentration parfaite quand tu travailles
Argent|Être libre de choisir tous tes horaires|Être libre de choisir tous tes jours de congé
Social|Recevoir une invitation à chaque événement important|Pouvoir réunir tous tes amis quand tu veux
Pouvoir|Pouvoir retenir parfaitement tout ce que tu lis|Pouvoir comprendre parfaitement tout ce que tu écoutes
Temps|Avoir une heure de transport gratuite en téléportation par jour|Pouvoir doubler la vitesse de tous tes déplacements
Vie|Vivre dans ton pays préféré avec un revenu garanti|Vivre près de ta famille avec une maison payée
Quotidien|Ne plus jamais avoir à faire de courses|Ne plus jamais avoir à laver tes vêtements
Argent|Recevoir 5 000 € pour chaque nouvelle compétence maîtrisée|Recevoir 500 € pour chaque nouveau lieu visité
Loisirs|Avoir un cinéma privé à la maison|Avoir une immense salle de jeux à la maison
Pouvoir|Devenir maître de l'organisation|Devenir maître de l'improvisation
Social|Pouvoir rendre chaque rencontre inoubliable|Pouvoir transformer les inconnus en bons amis facilement
Temps|Ne jamais avoir de réveil à régler|Pouvoir choisir exactement quand tu t'endors
Argent|Avoir un budget illimité pour les voyages|Avoir un budget illimité pour aménager ton logement
Voyage|Pouvoir embarquer sur n'importe quel vol en première classe|Pouvoir réserver n'importe quel hôtel de luxe
Quotidien|Avoir un robot qui prépare tes repas|Avoir un robot qui range toutes tes affaires
Vie|Travailler d'où tu veux|Travailler quand tu veux
Pouvoir|Pouvoir avoir une conversation parfaite dans une langue inconnue|Pouvoir comprendre les traditions de chaque culture instinctivement
Loisirs|Participer gratuitement à tous les escape games|Participer gratuitement à tous les festivals
Argent|Gagner 1000 € à chaque anniversaire d'un proche|Gagner 100 € chaque fois que tu rends un service important
Temps|Vivre une journée supplémentaire à chaque voyage|Pouvoir recommencer une journée extraordinaire chaque année
Vie|Avoir une salle de sport et un coach privés à vie|Avoir un atelier et un professeur privés pour tous tes loisirs
`;

function parse(text,prefix) {
  return text.trim().split('\n').filter(Boolean).map((line,i) => {
    const [theme,a,b] = line.split('|');
    if (!theme || !a || !b) throw new Error('Dilemme incomplet : ' + line);
    return {id:prefix+(i+1),theme,a,b};
  });
}
export const MAJORITY = parse(majorityText,'M');
export const SWITCH = parse(switchText,'B');

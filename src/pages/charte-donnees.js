// Contenu des chartes graphiques : une entrée par projet. La page /charte et les PDF se construisent à partir d'ici.

export const PROJETS = [
  {
    id: 'lunaverse',
    nom: 'LunaVerse',
    fond: '#000049', encre: '#FFFFFF', accent: '#5C7CFF', doux: '#C9D2FF',
    idee: [
      'LunaVerse est un univers de projets, de créativité et de communauté. Le site et les visuels le montrent comme un ciel de nuit : chaque projet est un astre, avec sa couleur et son écran.',
      'L’étoile à quatre branches est la signature. Elle scintille, elle ponctue, elle ne décore jamais au hasard.',
    ],
    logo: {
      image: '/charte/fichiers/lunaverse-logo-blanc.png', ratio: 2400 / 500, masque: true,
      sens: 'Le mot LUNAVERSE en escalier : LUNA en haut, VERSE décalé en dessous, le A de LUNA posé contre le V de VERSE.',
      versions: [
        { fond: '#000049', encre: '#FFFFFF', nom: 'Principale : blanc sur nuit' },
        { fond: '#FFFFFF', encre: '#000049', nom: 'Sur fond clair : nuit sur blanc' },
        { fond: '#5C7CFF', encre: '#FFFFFF', nom: 'Sur le ciel : blanc' },
      ],
      icone: { image: '/charte/fichiers/lunaverse-icone.png', nom: 'Icône carrée, pour les avatars et les favicons' },
      regles: [
        'Zone de protection : autour du logo, garde un espace vide égal à la hauteur des lettres de LUNA.',
        'Taille minimale : 120 px de large à l’écran, 30 mm à l’impression. En dessous, utilise l’icône.',
        'Dans le menu, le logo est toujours en haut à gauche.',
      ],
    },
    couleurs: [
      { nom: 'Nuit', hex: '#000049', role: 'Le fond principal, le menu, le texte sur blanc.' },
      { nom: 'Fond', hex: '#000038', role: 'Le fond le plus profond : bas de page, voiles, ombres.' },
      { nom: 'Ciel', hex: '#5C7CFF', role: 'L’accent : liens actifs, éclats, transitions.' },
      { nom: 'Clair', hex: '#C9D2FF', role: 'Le texte secondaire sur la nuit.' },
      { nom: 'Blanc', hex: '#FFFFFF', role: 'Les titres, les boutons, l’écran Luna School.' },
    ],
    couleursProjets: [
      { nom: 'Luna School', hex: '#FFFFFF', encre: '#000049' },
      { nom: 'Roblox', hex: '#1D2B52', encre: '#FFFFFF' },
      { nom: 'Minecraft', hex: '#15864B', encre: '#FFFFFF' },
      { nom: 'Fantasy', hex: '#F2CC45', encre: '#3D2A00' },
      { nom: 'Magie', hex: '#6A3DF0', encre: '#FFFFFF' },
      { nom: 'Tech', hex: '#2BE893', encre: '#053B22' },
      { nom: 'Luna’FM', hex: '#1C2BD6', encre: '#FFFFFF' },
      { nom: 'LEmedia', hex: '#FDFD9A', encre: '#3C35A8' },
      { nom: 'L’hymne', hex: '#2B2170', encre: '#FFFFFF' },
    ],
    polices: [
      { nom: 'Suprapower SE', famille: 'Suprapower SE', poids: 700, role: 'Les titres, toujours très grands. Interlettrage −2 %, interligne 0,9.', exemple: 'Un univers de projets' },
      { nom: 'Switzer', famille: 'Switzer', poids: 600, role: 'Les textes, boutons et menus, en 500, 600 ou 700.', exemple: 'Rejoins-nous sur Discord, on t’attend.' },
    ],
    element: 'etoile',
    elements: [
      'L’étoile à quatre branches : toujours pleine, en blanc ou dans la couleur du texte. Une grande, puis une ou deux petites autour.',
      'Les vagues : deux courbes de nuit, sous le logo et en haut des pages.',
      'Les boutons : des pilules blanches, texte en nuit. Le bouton principal est toujours le premier.',
      'Le menu : une pilule de nuit qui flotte en haut de l’écran.',
    ],
    miseEnPage: [
      'Un écran plein par projet, dans sa couleur. On passe d’un monde à l’autre en faisant défiler.',
      'Le titre énorme en haut à gauche, le texte et les boutons en bas.',
      'De vraies images : captures de la map Roblox, vrais avatars, vrais logos. Jamais d’image qui ressemble à de l’IA.',
    ],
    faire: [
      'Utiliser le logo en escalier, en blanc sur la nuit.',
      'Laisser respirer : de grands aplats, peu d’éléments.',
      'Donner à chaque projet sa couleur, et s’y tenir.',
      'Écrire « LunaVerse » avec un L et un V majuscules.',
    ],
    eviter: [
      'Le monogramme LV et la plume : c’était un essai, ce n’est pas le logo.',
      'La couleur prune #470047 : elle ne fait plus partie de la DA.',
      'L’ancien nom « Magical School ».',
      'Les dégradés multicolores, le verre dépoli et les ombres colorées.',
      'Une autre police pour les titres.',
    ],
    fichiers: [
      { nom: 'Logo blanc (PNG)', href: '/charte/fichiers/lunaverse-logo-blanc.png' },
      { nom: 'Icône (PNG)', href: '/charte/fichiers/lunaverse-icone.png' },
    ],
  },
  {
    id: 'lunafm',
    nom: 'Luna’FM',
    fond: '#1C2BD6', encre: '#FFFFFF', accent: '#96AAFF', doux: '#D5DCFF',
    idee: [
      'Luna’FM est la radio de LunaVerse, faite par la communauté. Son symbole est l’hexagone, pour deux raisons.',
      'L’hexagone, c’est la France : la radio est d’ici et parle français. Et des hexagones en contour, emboîtés les uns dans les autres, dessinent des ondes : celles de la radio et de la musique. Elles partent du « FM » du logo et battent avec les graves.',
    ],
    logo: {
      image: '/charte/fichiers/lunafm-logo-blanc.png', ratio: 5514 / 1060,
      sens: 'LUNA en Suprapower, suivi d’un badge : un hexagone blanc aux coins arrondis, avec FM en nuit. Le badge est la source des ondes.',
      versions: [
        { fond: '#1C2BD6', encre: '#FFFFFF', nom: 'Principale : sur le bleu Luna’FM' },
        { fond: '#000049', encre: '#FFFFFF', nom: 'Sur la nuit' },
      ],
      icone: { image: '/charte/jingles.jpg', nom: 'Le badge FM seul, dans ses ondes : avatar et icône' },
      regles: [
        'Zone de protection : la largeur du badge FM tout autour du logo.',
        'Taille minimale : 140 px de large. En dessous, garde seulement le badge FM.',
        'Les ondes partent toujours du centre du badge FM, ou de la pochette à l’antenne.',
      ],
    },
    couleurs: [
      { nom: 'Bleu Luna’FM', hex: '#1C2BD6', role: 'Le fond de la radio, partout.' },
      { nom: 'Nuit', hex: '#000049', role: 'Le FM du badge, les textes sur blanc, l’intro.' },
      { nom: 'Onde', hex: '#96AAFF', role: 'Le trait des ondes hexagonales.' },
      { nom: 'Blanc', hex: '#FFFFFF', role: 'Le logo, les titres, les boutons.' },
    ],
    couleursProjets: [
      { nom: 'Jingles', hex: '#2F3FE0', encre: '#FFFFFF', sur: '#000049' },
      { nom: 'Bumpers', hex: '#FF5FA8', encre: '#2E0730', sur: '#2E0730' },
      { nom: 'Effets', hex: '#1FD1BE', encre: '#00303A', sur: '#00303A' },
      { nom: 'Musique sans pochette', hex: '#FFC933', encre: '#000049', sur: '#000049' },
    ],
    titreProjets: 'Une couleur par type de son',
    polices: [
      { nom: 'Suprapower SE', famille: 'Suprapower SE', poids: 700, role: 'Les titres des morceaux, des émissions et des pochettes.', exemple: 'Sur la piste' },
      { nom: 'Switzer', famille: 'Switzer', poids: 600, role: 'Les infos : artiste, horaires, « À l’antenne », « À suivre ».', exemple: 'À suivre : Hymne de LunaVerse, par LunaVerse' },
    ],
    element: 'ondes',
    elements: [
      'Les ondes : des hexagones en contour seulement, pointe en haut, emboîtés à intervalles réguliers. Le trait fait environ un dixième de l’écart entre deux ondes.',
      'Elles s’effacent en s’éloignant du centre et avancent doucement ; quand la radio joue, elles battent avec les graves.',
      'En direct, elles prennent les couleurs de la pochette à l’antenne.',
      'Les pochettes de sons : badge FM au centre, ondes dans la couleur du type de son.',
    ],
    pochettes: {
      images: ['/charte/swing-sous-la-neige.webp', '/charte/pepites-underground.webp'],
      regles: [
        'Un carré de 1080 × 1080 px, dans la couleur propre à l’émission.',
        'Une illustration à plat : formes simples, pas de relief, pas de photo retouchée.',
        'Le titre en Suprapower blanc, en bas à gauche, avec une marge de 64 px. Le nom en grand, le complément plus petit dessous.',
        'Un rappel du thème en fond : hexagones en contour, flocons, pépites…',
      ],
    },
    miseEnPage: [
      'La pochette à gauche, le titre et les commandes à droite. Sur téléphone, la pochette passe au-dessus.',
      'Le logo en haut à gauche, les liens en haut à droite.',
      'Rien ne vient couvrir la pochette ou le titre en cours : pas de bandeau ni de fenêtre par-dessus.',
    ],
    faire: [
      'Faire partir les ondes d’un seul point.',
      'Garder le bleu #1C2BD6 comme fond principal.',
      'Donner une pochette à chaque son : la sienne, ou celle de son type.',
      'Des transitions douces : les couleurs fondent l’une dans l’autre.',
    ],
    eviter: [
      'Des hexagones pleins pour décorer : chez Luna’FM, un hexagone est une onde, donc un contour.',
      'Des ondes qui tournent, se croisent ou partent de plusieurs endroits.',
      'Des couleurs criardes ou des changements brusques.',
      'Le style 8-bit, dans les visuels comme dans les sons.',
      'Écrire « Luna FM » ou « LunaFM » : c’est « Luna’FM », avec l’apostrophe.',
    ],
    fichiers: [
      { nom: 'Logo blanc (PNG)', href: '/charte/fichiers/lunafm-logo-blanc.png' },
      { nom: 'Pochettes de sons (JPG)', href: '/charte/jingles.jpg' },
    ],
  },
  {
    id: 'lemedia',
    nom: 'LEmedia',
    fond: '#FFE01B', encre: '#26066B', accent: '#5B16E8', doux: '#5B16E8',
    idee: [
      'LEmedia est la webtélé de LunaVerse : tout le monde regarde la même chose, au même moment. Son style est celui d’une chaîne de télé : franc, rapide à lire, en duos de couleurs.',
      'Chaque soirée choisit un duo : une couleur claire pour le fond, une couleur vive pour l’encre, et une nuit assortie pour les textes.',
    ],
    logo: {
      image: '/charte/fichiers/lemedia-logo.svg', ratio: 1074 / 216, masque: true,
      sens: 'LEmedia : le L et le E s’emboîtent en grand, suivis de « media ». À l’ouverture, les lettres arrivent une à une, dans l’ordre de lecture.',
      versions: [
        { fond: '#FFE01B', encre: '#5B16E8', nom: 'Duo par défaut : violet sur jaune' },
        { fond: '#FDFD9A', encre: '#3C35A8', nom: 'Sur lunaverse.fr : violet sur jaune pâle' },
        { fond: '#26066B', encre: '#FFFFFF', nom: 'Sur l’image : blanc' },
      ],
      regles: [
        'Zone de protection : la hauteur du E tout autour.',
        'Taille minimale : 110 px de large.',
        'À l’antenne, le logo blanc à 85 % d’opacité se place dans un coin, en haut à droite par défaut.',
      ],
    },
    couleurs: [
      { nom: 'Jaune', hex: '#FFE01B', role: 'Le fond du duo par défaut.' },
      { nom: 'Violet', hex: '#5B16E8', role: 'L’encre : logo, boutons, titres.' },
      { nom: 'Nuit violette', hex: '#26066B', role: 'Les textes.' },
      { nom: 'LEprogramme', hex: '#D8DD72', role: 'L’onglet des bannières de programme.' },
    ],
    couleursProjets: [
      { nom: 'Jaune et violet', hex: '#FFE01B', encre: '#5B16E8' },
      { nom: 'Abricot et bleu', hex: '#FFA94D', encre: '#1230C9' },
      { nom: 'Menthe et framboise', hex: '#A8F5C6', encre: '#B3095F' },
      { nom: 'Glacier et rouge', hex: '#B4F0F5', encre: '#C4122F' },
      { nom: 'Corail et pétrole', hex: '#FF9C8A', encre: '#00505A' },
      { nom: 'Citron vert et prune', hex: '#E2F36B', encre: '#6B1FA0' },
      { nom: 'Ciel et rouille', hex: '#A5D8FF', encre: '#9C3508' },
      { nom: 'Rose et sapin', hex: '#FFB3D1', encre: '#0A5C3C' },
      { nom: 'Lilas et olive', hex: '#D8C7FF', encre: '#4A5500' },
      { nom: 'Pêche et océan', hex: '#FFD2B0', encre: '#0C4A86' },
      { nom: 'Turquoise et grenat', hex: '#5FE3CF', encre: '#8C1440' },
      { nom: 'Givre et braise', hex: '#DDF3FF', encre: '#CC320D' },
    ],
    titreProjets: 'Les douze duos',
    polices: [
      { nom: 'Suprapower SE', famille: 'Suprapower SE', poids: 700, role: 'Les titres des films et des annonces.', exemple: 'Rien à l’antenne pour l’instant' },
      { nom: 'Switzer', famille: 'Switzer', poids: 600, role: 'Les infos, les sous-titres et l’horloge.', exemple: 'Il y a tout sur LEmedia.' },
    ],
    element: 'duos',
    elements: [
      'Les duos : un fond clair, une encre vive. Jamais plus de deux couleurs, plus la nuit du duo pour les textes.',
      'Les transitions entre deux programmes se dessinent dans les couleurs du duo, toujours en douceur.',
      'Les sons de transition : des souffles, jamais de notes ni de chocs.',
    ],
    banniere: [
      'L’affiche officielle du film en plein cadre.',
      'L’onglet « LEprogramme » sur le bord droit, en #D8DD72 avec le texte en violet.',
      'Le logo LEmedia blanc en haut à droite.',
      'L’horaire en capitales en bas à gauche : « DE 20H00 À 21H25 ».',
    ],
    miseEnPage: [
      'L’écran d’abord : la vidéo prend toute la largeur, le reste vient dessous.',
      'Les titres en très grand, alignés à gauche.',
      'Les logos officiels des films, posés sur leur affiche très floutée.',
    ],
    faire: [
      'Choisir un duo par soirée et le garder du début à la fin.',
      'Utiliser les vraies affiches et les vrais logos des films.',
      'Écrire « LEmedia » : L et E majuscules, « media » sans accent.',
    ],
    eviter: [
      'Les illustrations maison qui font IA : on utilise les vraies images.',
      'Mélanger deux duos sur le même écran.',
      'Les tons jaune et lavande de lunaverse.fr sur la webtélé : ils sont réservés à la carte LEmedia du site.',
      'Les coupes sèches entre deux programmes.',
    ],
    fichiers: [
      { nom: 'Logo (SVG)', href: '/charte/fichiers/lemedia-logo.svg' },
      { nom: 'Logo (PNG)', href: '/charte/fichiers/lemedia-logo.png' },
    ],
  },
  {
    id: 'school',
    nom: 'Luna School',
    fond: '#0B0B10', encre: '#E8E8EE', accent: '#3346FF', doux: '#A9B4FF',
    idee: [
      'Luna School est l’école en roleplay sur Discord : élèves, profs, personnel, emploi du temps et notes. Son ENT doit faire penser à un vrai outil de lycée, et se sentir proche de Discord, où vit l’école.',
      'C’est le seul projet qui garde un style à part : sombre, calme, fonctionnel. Sur lunaverse.fr, l’écran Luna School est blanc, avec la liste des salons.',
    ],
    logo: {
      image: '/charte/fichiers/luna-school-icone.png', ratio: 1, carre: true,
      sens: 'Le carré LUNA : le mot LUNA en blanc sur un carré noir. C’est l’icône de l’ENT et de l’application.',
      versions: [
        { fond: '#0B0B10', encre: '#FFFFFF', nom: 'Dans l’ENT' },
        { fond: '#FFFFFF', encre: '#000049', nom: 'Sur lunaverse.fr' },
      ],
      regles: [
        'Le carré garde ses coins droits : c’est le système (téléphone, navigateur) qui les arrondit.',
        'Taille minimale : 32 px.',
      ],
    },
    couleurs: [
      { nom: 'Fond', hex: '#0B0B10', role: 'Le fond de l’ENT.' },
      { nom: 'Panneau', hex: '#14141B', role: 'Les barres latérales et les panneaux.' },
      { nom: 'Carte', hex: '#1C1C25', role: 'Les cartes ; #24242E au survol.' },
      { nom: 'Ligne', hex: '#26262F', role: 'Les séparations et les bordures.' },
      { nom: 'Texte', hex: '#E8E8EE', role: 'Le texte principal ; #8B8C99 pour le texte discret.' },
      { nom: 'Accent', hex: '#3346FF', role: 'Le bouton principal et la sélection ; #A9B4FF pour le texte accentué.' },
      { nom: 'Positif', hex: '#7EE0A8', role: 'Réussites, présences, bonnes notes.' },
      { nom: 'Négatif', hex: '#FF8A8A', role: 'Erreurs, absences, alertes.' },
    ],
    degrade: 'linear-gradient(135deg, #000044 0%, #0A1590 55%, #3346FF 100%)',
    polices: [
      { nom: 'SN Pro', famille: 'SN Pro', poids: 600, role: 'La seule police de l’ENT, titres compris. C’est celle de l’application Papillon.', exemple: 'Lundi 5 janvier : Histoire, salle B12' },
    ],
    element: 'ent',
    elements: [
      'Des cartes arrondies : 22 px pour les cartes, 24 px pour les panneaux, 14 px pour les champs et les boutons.',
      'Un seul dégradé, de la nuit à l’accent, réservé aux en-têtes.',
      'Des animations courtes : 150 à 220 ms. Elles disparaissent si l’élève a réduit les animations.',
    ],
    miseEnPage: [
      'Une barre latérale à gauche sur ordinateur, une barre d’onglets en bas sur téléphone.',
      'Le contenu en cartes, l’information la plus utile en premier (le cours suivant, les dernières notes).',
    ],
    faire: [
      'Garder l’ENT sombre et sobre, comme un outil.',
      'Utiliser le vert et le rouge seulement pour dire quelque chose : réussi, raté.',
    ],
    eviter: [
      'Mettre le style LunaVerse dans l’ENT : pas de Suprapower, pas d’étoiles, pas de grands aplats de couleur.',
      'Le monogramme LV et la plume : ce n’est pas le logo de l’école.',
      'Plusieurs couleurs d’accent dans un même écran.',
    ],
    fichiers: [
      { nom: 'Icône LUNA (PNG)', href: '/charte/fichiers/luna-school-icone.png' },
    ],
  },
]

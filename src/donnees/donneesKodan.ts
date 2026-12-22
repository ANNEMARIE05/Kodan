import type {
  EtudeDeCas,
  PoleActivite,
  ProduitCatalogue,
  ServiceKodan,
  SlideHero,
  TemoignageClient,
} from '../modeles/kodan.types';

export const LOGO_KODAN = '/assets/aistudio/logo_kodan.png';

/**
 * Coordonnées officielles KODAN & configuration WhatsApp
 * (issues des informations Côte d'Ivoire / agence immobilière).
 * Remplacez `whatsappNumero` par le numéro officiel au format international sans + ni espaces.
 */
export const INFOS_CONTACT_KODAN = {
  pays: 'Côte d’Ivoire',
  localisation: 'Abidjan · Bingerville, Côte d’Ivoire',
  adresse: 'Centre Opérationnel KODAN — Abidjan / Bingerville, Côte d’Ivoire',
  whatsappNumero: '2250140393015',
  telephoneAffiche: '+225 01 40 39 30 15',
  email: 'contact@kodan-groupe.com',
  horaires: 'Astreinte intervention et supervision 24h/24, 7j/7',
  accrocheContact:
    'Vous recherchez une villa, souhaitez mettre un bien en location, sécuriser un site ou lancer un projet ? Écrivez-nous ou contactez-nous directement sur WhatsApp.',
  engagements: [
    'Un interlocuteur à votre écoute',
    'Des conseils adaptés à votre projet',
    'Un suivi à chaque étape',
  ],
  piliersConfiance: [
    { titre: 'À vos côtés', sousTitre: 'Un accompagnement dédié' },
    { titre: 'En toute confiance', sousTitre: 'Conseil & transparence' },
    { titre: 'De beaux projets', sousTitre: 'Des solutions sur mesure' },
  ],
} as const;

export const IMAGES_KODAN = {
  heroSecurite: '/src/assets/images/kodan_hero_securite_1797322779303.jpg',
  poleSecurite: '/src/assets/images/kodan_pole_securite_1797322776703.jpg',
  maritimeOffshore: '/src/assets/images/kodan_maritime_offshore_1797322778371.jpg',
  poleImmobilier: '/src/assets/images/kodan_pole_immobilier_1797322779540.jpg',
  chantierMateriel: '/src/assets/images/kodan_chantier_materiel_1797322778667.jpg',
  poleDistribution: '/src/assets/images/kodan_pole_distribution_1797322781232.jpg',
} as const;

export const IMAGES_PROMO_VILLAS = {
  facade: '/src/assets/images/kodan_villa_duplex_bingerville_1797959258827.jpg',
  perspectiveHd: '/src/assets/images/kodan_pole_immobilier_1797322779540.jpg',
} as const;

export const SLIDES_HERO: SlideHero[] = [
  {
    id: 'slide-securite',
    pole: 'securite',
    indexEditorial: '01 / 03',
    surTitre: 'KODAN — Pôle Sécurité & Intervention',
    titre: 'Les professionnels de la sécurité et de l’intervention.',
    sousTitre:
      'Protection électronique, gardiennage stratégique, patrouilles rapides 24/7 et opérations maritimes offshore conçues selon des protocoles d’ingénierie rigoureux.',
    image: IMAGES_KODAN.heroSecurite,
    metriqueValeur: '< 8 min',
    metriqueLibelle: 'Temps moyen d’intervention urbaine',
    libelleAction: 'Explorer le Pôle Sécurité',
  },
  {
    id: 'slide-immobilier',
    pole: 'immobilier',
    indexEditorial: '02 / 03',
    surTitre: 'KODAN — Pôle Immobilier & Ingénierie BTP',
    titre: 'Concevoir, bâtir et valoriser vos actifs immobiliers.',
    sousTitre:
      'De l’expertise foncière et la promotion immobilière à la construction clé en main et la fourniture d’équipements de chantier haute performance.',
    image: IMAGES_KODAN.poleImmobilier,
    metriqueValeur: '42 projets',
    metriqueLibelle: 'Livrés dans les délais contractuels',
    libelleAction: 'Explorer le Pôle Immobilier',
  },
  {
    id: 'slide-distribution',
    pole: 'distribution',
    indexEditorial: '03 / 03',
    surTitre: 'KODAN — Pôle Distribution & Import-Export',
    titre: 'Fluidifier vos flux logistiques et votre commerce international.',
    sousTitre:
      'Transport sécurisé, location de flottes et matériels, distribution e-commerce B2B et opérations d’import-export maîtrisées de bout en bout.',
    image: IMAGES_KODAN.poleDistribution,
    metriqueValeur: '99,4 %',
    metriqueLibelle: 'Taux de conformité douanière & livraison',
    libelleAction: 'Explorer le Pôle Distribution',
  },
];

export const POLES_ACTIVITE: PoleActivite[] = [
  {
    id: 'securite',
    numero: '01',
    code: 'DAS-SEC',
    nom: 'Pôle Sécurité',
    accroche: 'Sûreté électronique, présence humaine qualifiée et opérations maritimes.',
    description:
      'Cœur de métier historique de KODAN, notre pôle Sécurité associe technologies de détection avancées, unités d’intervention rapide, gardiennage haute discipline, main-d’œuvre maritime offshore et conseil stratégique.',
    imagePrincipale: IMAGES_KODAN.poleSecurite,
    imageSecondaire: IMAGES_KODAN.maritimeOffshore,
    indicateurCle: '24/7',
    indicateurDetail: 'Centre de commandement & patrouilles actives',
    sousDomaines: [
      'Vidéosurveillance, clôtures électriques & contrôle d’accès',
      'Géolocalisation de flottes et solutions informatiques',
      'Agents de sécurité, gardiennage & interventions rapides',
      'Main-d’œuvre maritime et sûreté offshore',
      'Audits de sûreté, conseil, formation et R&D',
    ],
  },
  {
    id: 'immobilier',
    numero: '02',
    code: 'DAS-IMM',
    nom: 'Pôle Immobilier',
    accroche: 'Expertise patrimoniale, construction clé en main et équipements BTP.',
    description:
      'KODAN pilote l’ensemble du cycle de vie immobilier : évaluation d’actifs, transactions commerciales et résidentielles, travaux d’aménagement, rénovation, promotion immobilière et négoce de matériel de construction.',
    imagePrincipale: IMAGES_KODAN.poleImmobilier,
    imageSecondaire: IMAGES_KODAN.chantierMateriel,
    indicateurCle: '100 %',
    indicateurDetail: 'Maîtrise d’œuvre suivie par ingénieurs',
    sousDomaines: [
      'Expertises immobilières et évaluations foncières',
      'Transactions commerciales : achat, vente et location',
      'Construction, rénovation et aménagement intégral',
      'Conception de programmes et promotion immobilière',
      'Achat, vente et location de matériel de construction',
    ],
  },
  {
    id: 'distribution',
    numero: '03',
    code: 'DAS-DIS',
    nom: 'Pôle Distribution',
    accroche: 'Logistique intégrée, e-commerce professionnel et import-export.',
    description:
      'Une infrastructure commerciale et logistique dédiée à la continuité de votre chaîne d’approvisionnement : fret national et international, location de véhicules, distribution de marchandises et vente en ligne.',
    imagePrincipale: IMAGES_KODAN.poleDistribution,
    imageSecondaire: IMAGES_KODAN.chantierMateriel,
    indicateurCle: '18 corridors',
    indicateurDetail: 'Liaisons maritimes, routières et aériennes',
    sousDomaines: [
      'Transport de marchandises et distribution sécurisée',
      'Location de véhicules utilitaires et matériels logistiques',
      'Plateforme e-commerce et approvisionnement direct',
      'Opérations d’import-export et transit international',
    ],
  },
];

export const SERVICES_KODAN: ServiceKodan[] = [
  {
    id: 'sec-electronique',
    codeReference: 'KDN-SEC-01',
    pole: 'securite',
    categorie: 'Sécurité Électronique & Physique',
    titre: 'Vidéosurveillance, Clôtures Électriques & Contrôle d’Accès',
    resume:
      'Architecture périmétrique complète : caméras thermiques et IP 4K, clôtures électrifiées haute sécurité, barbelés concertina et terminaux biométriques.',
    descriptionComplete:
      'Nos ingénieurs sûreté conçoivent et déploient des barrières électroniques et physiques redondantes adaptées aux sièges sociaux, sites industriels, résidences et entrepôts. Chaque installation est raccordée en option au centre de télésurveillance KODAN avec maintenance préventive trimestrielle.',
    image: IMAGES_KODAN.poleSecurite,
    delaiDeploiement: '5 à 12 jours ouvrés',
    zoneCouverture: 'Nationale & sous-régionale',
    tarifIndicatifXof: 1450000,
    uniteTarif: 'par installation standard',
    livrables: [
      'Étude de vulnérabilité périmétrique et plan d’implantation CAO',
      'Fourniture et pose certifiée caméras IP 4K, clôtures électriques et barbelés',
      'Paramétrage du contrôle d’accès biométrique & badges chiffrés',
      'Formation des opérateurs internes et carnet de maintenance',
    ],
    specifications: [
      { libelle: 'Indice de protection', valeur: 'IP67 / IK10 anti-vandalisme' },
      { libelle: 'Autonomie électrique', valeur: 'Secours onduleur 48 h' },
      { libelle: 'Tension clôture', valeur: '8 000 V impulsionnels normés' },
      { libelle: 'Archivage vidéo', valeur: '30 à 90 jours chiffrés AES-256' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Audit sur site & relevé géométrique',
        description: 'Analyse des angles morts, points d’accès et risques d’intrusion.',
      },
      {
        numero: '02',
        titre: 'Ingénierie & déploiement matériel',
        description: 'Câblage structuré, pose périmétrique et tests de résistance.',
      },
      {
        numero: '03',
        titre: 'Raccordement & maintenance SLA',
        description: 'Supervision 24/7 et visites préventives trimestrielles.',
      },
    ],
  },
  {
    id: 'sec-geoloc-it',
    codeReference: 'KDN-SEC-02',
    pole: 'securite',
    categorie: 'Solutions Informatiques & Tracking',
    titre: 'Géolocalisation GPS, Équipements & Systèmes de Sûreté IT',
    resume:
      'Suivi temps réel des véhicules et cargaisons sensibles, coupure moteur à distance, fourniture d’équipements et sécurisation d’infrastructures informatiques.',
    descriptionComplete:
      'KODAN équipe vos flottes commerciales, engins de chantier et convois stratégiques de balises GPS/GSM redondantes couplées à une plateforme de géorepérage. Notre cellule informatique fournit et installe également vos serveurs de supervision, réseaux sécurisés et matériels de contrôle.',
    image: IMAGES_KODAN.heroSecurite,
    delaiDeploiement: '48 à 72 heures',
    zoneCouverture: 'Couverture multi-opérateurs & satellite',
    tarifIndicatifXof: 380000,
    uniteTarif: 'pack 5 véhicules / an',
    livrables: [
      'Pose discrète de balises GPS avec batterie interne anti-arrachement',
      'Accès au portail de suivi cartographique et alertes de sortie de zone',
      'Rapports mensuels de kilométrage, carburant et comportement routier',
      'Intégration matériel informatique et réseaux de sûreté',
    ],
    specifications: [
      { libelle: 'Précision GNSS', valeur: '< 2,5 mètres (GPS + Galileo)' },
      { libelle: 'Rafraîchissement', valeur: 'Intervalle 5 secondes temps réel' },
      { libelle: 'Immobilisation', valeur: 'Commande sécurisée à distance' },
      { libelle: 'Support technique', valeur: 'Astreinte 24/7 dédiée' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Inventaire de flotte & architecture IT',
        description: 'Recensement des actifs mobiles et définition des zones géographiques.',
      },
      {
        numero: '02',
        titre: 'Installation embarquée certifiée',
        description: 'Montage discret sans altération de la garantie constructeur.',
      },
      {
        numero: '03',
        titre: 'Supervision & alertes proactives',
        description: 'Liaison directe avec le centre d’intervention KODAN en cas d’alerte.',
      },
    ],
  },
  {
    id: 'sec-agents-intervention',
    codeReference: 'KDN-SEC-03',
    pole: 'securite',
    categorie: 'Protection Humaine & Intervention',
    titre: 'Agents de Sécurité, Gardiennage & Interventions Rapides',
    resume:
      'Mise à disposition d’agents rigoureusement formés, protection physique des biens et personnes, et brigades d’intervention rapide mobilisables 24h/24.',
    descriptionComplete:
      'Chaque agent KODAN suit un cursus strict en gestion de crise, contrôle filtrant, secourisme et déontologie opérationnelle. En complément du gardiennage posté, nos unités motorisées assurent des rondes aléatoires et des levées de doute physiques en moins de 8 minutes en zone urbaine.',
    image: IMAGES_KODAN.heroSecurite,
    delaiDeploiement: '24 à 48 heures',
    zoneCouverture: 'Sites urbains, industriels et résidentiels',
    tarifIndicatifXof: 520000,
    uniteTarif: 'par poste 24/7 mensuel',
    livrables: [
      'Déploiement d’agents assermentés en tenue réglementaire KODAN',
      'Système de pointage rondier électronique horodaté',
      'Main courante numérique et rapports quotidiens d’incidents',
      'Appui systématique de la brigade mobile d’intervention rapide',
    ],
    specifications: [
      { libelle: 'Disponibilité', valeur: 'Continuité de service 365 j/an' },
      { libelle: 'Temps d’intervention', valeur: 'Cible < 8 min en zone couverte' },
      { libelle: 'Contrôle qualité', valeur: 'Supervision inopinée jour et nuit' },
      { libelle: 'Assurance RC Pro', valeur: 'Couverture intégrale des missions' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Rédaction des consignes de poste',
        description: 'Cahier des charges sur mesure validé avec votre direction.',
      },
      {
        numero: '02',
        titre: 'Affectation et briefing terrain',
        description: 'Prise de poste encadrée par un chef de secteur KODAN.',
      },
      {
        numero: '03',
        titre: 'Pilotage & audits mensuels',
        description: 'Revue des indicateurs de performance et exercices d’alerte.',
      },
    ],
  },
  {
    id: 'sec-maritime',
    codeReference: 'KDN-SEC-04',
    pole: 'securite',
    categorie: 'Prestations Maritimes Offshore',
    titre: 'Main-d’Œuvre Maritime & Opérations de Sûreté en Mer',
    resume:
      'Mise à disposition d’équipes maritimes qualifiées, sûreté portuaire, protection des navires au mouillage et accompagnement d’opérations offshore.',
    descriptionComplete:
      'KODAN dispose d’une division maritime spécialisée conforme aux standards internationaux ISPS et STCW. Nous fournissons une main-d’œuvre maritime entraînée pour la surveillance en mer, la sécurisation des zones portuaires, le contrôle d’embarquement et la logistique de sûreté offshore.',
    image: IMAGES_KODAN.maritimeOffshore,
    delaiDeploiement: '72 heures à 7 jours',
    zoneCouverture: 'Zones portuaires, côtières & offshore',
    tarifIndicatifXof: 2800000,
    uniteTarif: 'par mission maritime / mois',
    livrables: [
      'Personnel maritime certifié STCW et habilité sûreté ISPS',
      'Coordination avec les autorités portuaires et armateurs',
      'Équipements individuels de sécurité maritime et communications VHF',
      'Journal de quart et traçabilité complète des opérations en mer',
    ],
    specifications: [
      { libelle: 'Conformité', valeur: 'Code ISPS & certifications STCW' },
      { libelle: 'Rotations équipages', valeur: 'Relèves planifiées 14/14 ou 28/28' },
      { libelle: 'Communications', valeur: 'VHF marine & liaison satellite' },
      { libelle: 'Type de sites', valeur: 'Terminaux, navires, plateformes' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Analyse du plan de sûreté navire/port',
        description: 'Évaluation des zones d’approche et des exigences de l’armateur.',
      },
      {
        numero: '02',
        titre: 'Mobilisation des équipes certifiées',
        description: 'Vérification des brevets, aptitudes médicales et équipements.',
      },
      {
        numero: '03',
        titre: 'Exécution & reporting de quart',
        description: 'Suivi continu des relèves et compte rendu de fin d’escale.',
      },
    ],
  },
  {
    id: 'sec-conseil-rd',
    codeReference: 'KDN-SEC-05',
    pole: 'securite',
    categorie: 'Conseil, Audits & R&D',
    titre: 'Audits de Sécurité, Formation Professionnelle & Études R&D',
    resume:
      'Diagnostics de sûreté conformes aux normes internationales, conseil stratégique aux directions, formation certifiante et recherche commerciale sectorielle.',
    descriptionComplete:
      'Notre cabinet interne d’ingénierie de la sécurité accompagne les dirigeants et responsables HSE dans l’élaboration de schémas directeurs de sûreté, plans de continuité d’activité (PCA), formations pratiques de leurs équipes et études de développement sur mesure.',
    image: IMAGES_KODAN.poleSecurite,
    delaiDeploiement: '1 à 3 semaines',
    zoneCouverture: 'Intervention sur site ou multi-sites',
    tarifIndicatifXof: 950000,
    uniteTarif: 'par mission d’audit',
    livrables: [
      'Rapport d’audit complet avec matrice des risques hiérarchisée',
      'Schéma directeur pluriannuel et budget d’investissement optimisé',
      'Sessions de formation pratique avec attestations individuelles',
      'Veille réglementaire et études R&D appliquées à votre secteur',
    ],
    specifications: [
      { libelle: 'Méthodologie', valeur: 'ISO 31000 & référentiel sûreté' },
      { libelle: 'Format formation', valeur: 'Présentiel, simulation & terrain' },
      { libelle: 'Confidentialité', valeur: 'Accord NDA strict systématique' },
      { libelle: 'Restitution', valeur: 'Comité de direction & dossier technique' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Collecte documentaire & entretiens',
        description: 'Immersion opérationnelle et analyse des procédures existantes.',
      },
      {
        numero: '02',
        titre: 'Tests de vulnérabilité & modélisation',
        description: 'Cartographie précise des menaces physiques et organisationnelles.',
      },
      {
        numero: '03',
        titre: 'Plan d’action & transfert de compétences',
        description: 'Feuille de route chiffrée et formation de vos collaborateurs.',
      },
    ],
  },
  {
    id: 'imm-transactions',
    codeReference: 'KDN-IMM-01',
    pole: 'immobilier',
    categorie: 'Transactions & Expertises',
    titre: 'Expertises Immobilières & Transactions Commerciales',
    resume:
      'Évaluation technique et vénale de vos biens, sécurisation juridique, achat, vente et location d’actifs résidentiels, bureaux et locaux industriels.',
    descriptionComplete:
      'Le département Transactions & Expertises de KODAN sécurise chaque étape de vos opérations immobilières. Nos experts réalisent des diagnostics techniques et financiers rigoureux pour déterminer la juste valeur de marché et conduire vos négociations en toute transparence.',
    image: IMAGES_KODAN.poleImmobilier,
    delaiDeploiement: '48 h pour estimation initiale',
    zoneCouverture: 'Pôles urbains, zones d’affaires & industrielles',
    tarifIndicatifXof: 650000,
    uniteTarif: 'par rapport d’expertise',
    livrables: [
      'Rapport d’expertise vénale et locative opposable',
      'Vérification foncière, technique et conformité documentaire',
      'Commercialisation ciblée et sélection rigoureuse des acquéreurs/locataires',
      'Accompagnement jusqu’à la signature notariale et remise des clés',
    ],
    specifications: [
      { libelle: 'Typologie d’actifs', valeur: 'Bureaux, entrepôts, résidentiel, terrains' },
      { libelle: 'Délai d’expertise', valeur: '5 jours ouvrés après visite' },
      { libelle: 'Audit technique', valeur: 'Structure, réseaux, sécurité incendie' },
      { libelle: 'Suivi juridique', valeur: 'Coordination notariale intégrée' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Visite technique & audit documentaire',
        description: 'Inspection complète de l’actif et contrôle des titres.',
      },
      {
        numero: '02',
        titre: 'Valorisation & stratégie de mise en marché',
        description: 'Étude comparative et dossier de présentation investisseur.',
      },
      {
        numero: '03',
        titre: 'Négociation & clôture sécurisée',
        description: 'Encadrement contractuel jusqu’à la cession ou prise à bail.',
      },
    ],
  },
  {
    id: 'imm-construction',
    codeReference: 'KDN-IMM-02',
    pole: 'immobilier',
    categorie: 'Construction, Rénovation & Promotion',
    titre: 'Conception, Construction Clé en Main & Promotion Immobilière',
    resume:
      'Pilotage intégral de projets immobiliers : architecture, gros œuvre, aménagement intérieur, réhabilitation technique et programmes de promotion.',
    descriptionComplete:
      'KODAN réunit ingénieurs génie civil, architectes partenaires et conducteurs de travaux pour livrer des bâtiments durables, sécurisés dès la conception et conformes aux budgets convenus. Nous intervenons sur la construction neuve, la rénovation lourde et la promotion immobilière.',
    image: IMAGES_KODAN.poleImmobilier,
    delaiDeploiement: 'Démarrage sous 15 à 30 jours',
    zoneCouverture: 'Projets résidentiels, tertiaires & industriels',
    tarifIndicatifXof: 12500000,
    uniteTarif: 'à partir de / lot aménagement',
    livrables: [
      'Avant-projet sommaire et détaillé (APS / APD) + plans d’exécution',
      'Planning directeur GANTT et contrôle qualité à chaque phase',
      'Exécution tous corps d’état et intégration sûreté native',
      'Procès-verbal de réception et garantie parfait achèvement',
    ],
    specifications: [
      { libelle: 'Conduite de travaux', valeur: 'Ingénieur dédié + rapports hebdo' },
      { libelle: 'Normes structure', valeur: 'Eurocodes & normes parasismiques' },
      { libelle: 'Engagement délai', valeur: 'Jalons contractuels suivis' },
      { libelle: 'Garantie', valeur: 'Décennale & parfait achèvement' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Études géotechniques & conception',
        description: 'Dimensionnement structurel, chiffrage précis et permis.',
      },
      {
        numero: '02',
        titre: 'Exécution contrôlée sur chantier',
        description: 'Coordination des lots techniques et réunions hebdomadaires.',
      },
      {
        numero: '03',
        titre: 'Livraison clé en main & DOE',
        description: 'Remise du dossier des ouvrages exécutés et mise en service.',
      },
    ],
  },
  {
    id: 'imm-materiel',
    codeReference: 'KDN-IMM-03',
    pole: 'immobilier',
    categorie: 'Matériel & Équipements BTP',
    titre: 'Achat, Vente & Location de Matériel de Construction',
    resume:
      'Mise à disposition rapide d’engins de chantier, groupes électrogènes, échafaudages, outillage industriel et équipements pour biens immobiliers.',
    descriptionComplete:
      'Optimisez vos coûts d’exploitation chantier grâce au parc matériel KODAN. Tous nos engins et équipements sont contrôlés avant chaque sortie, livrés sur site avec option opérateur qualifié et maintenus en conditions opérationnelles pendant toute la durée de vos travaux.',
    image: IMAGES_KODAN.chantierMateriel,
    delaiDeploiement: '24 à 72 heures',
    zoneCouverture: 'Livraison directe sur chantier',
    tarifIndicatifXof: 780000,
    uniteTarif: 'par forfait location / semaine',
    livrables: [
      'Matériel révisé avec certificat de contrôle sécurité à jour',
      'Acheminement sur site et mise en route par nos techniciens',
      'Dépannage ou remplacement sous 24 h en cas d’immobilisation',
      'Option vente neuve/reconditionnée avec garantie constructeur',
    ],
    specifications: [
      { libelle: 'Disponibilité parc', valeur: 'Engins, énergie, levage, topographie' },
      { libelle: 'Maintenance', valeur: 'Carnet d’entretien suivi au compteur' },
      { libelle: 'Formules', valeur: 'Location jour/mois ou achat direct' },
      { libelle: 'Assistance', valeur: 'Atelier mobile d’intervention chantier' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Dimensionnement du besoin chantier',
        description: 'Sélection des capacités techniques adaptées au terrain.',
      },
      {
        numero: '02',
        titre: 'Contrôle pré-départ & livraison',
        description: 'Inspection mécanique complète et transport sécurisé.',
      },
      {
        numero: '03',
        titre: 'Suivi technique & reprise',
        description: 'Maintenance sur site et enlèvement planifié en fin de lot.',
      },
    ],
  },
  {
    id: 'dis-logistique',
    codeReference: 'KDN-DIS-01',
    pole: 'distribution',
    categorie: 'Logistique & Transport',
    titre: 'Transport de Marchandises, Location de Flotte & Distribution',
    resume:
      'Acheminement sécurisé de fret, distribution dernier kilomètre, location de véhicules utilitaires et matériels logistiques avec traçabilité GPS.',
    descriptionComplete:
      'KODAN exploite une chaîne logistique fiable intégrant la sécurité dès le chargement. Que vous ayez besoin d’affréter des véhicules pour une distribution récurrente, de louer une flotte utilitaire ou de sécuriser un transport de valeur, nos équipes garantissent ponctualité et intégrité.',
    image: IMAGES_KODAN.poleDistribution,
    delaiDeploiement: '24 heures',
    zoneCouverture: 'Réseau national & corridors régionaux',
    tarifIndicatifXof: 490000,
    uniteTarif: 'par tournée / contrat mensuel',
    livrables: [
      'Flotte de véhicules entretenus et géolocalisés en temps réel',
      'Bordereaux de livraison numériques avec preuve de réception',
      'Location flexible de véhicules avec ou sans chauffeur',
      'Assurance marchandise transportée et escorte sécurisée sur option',
    ],
    specifications: [
      { libelle: 'Capacité flotte', valeur: 'Utilitaires 3,5 T à porteurs 30 T' },
      { libelle: 'Traçabilité', valeur: 'Suivi GPS temps réel + horodatage' },
      { libelle: 'Ponctualité', valeur: '99,4 % de livraisons dans le créneau' },
      { libelle: 'Entreposage', valeur: 'Zones tampon sécurisées 24/7' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Planification des flux & tournées',
        description: 'Optimisation des itinéraires, volumes et fenêtres horaires.',
      },
      {
        numero: '02',
        titre: 'Chargement contrôlé & expédition',
        description: 'Scellés de sécurité et suivi continu par notre dispatching.',
      },
      {
        numero: '03',
        titre: 'Livraison certifiée & reporting',
        description: 'Preuve de dépôt signée et tableau de bord mensuel.',
      },
    ],
  },
  {
    id: 'dis-ecommerce',
    codeReference: 'KDN-DIS-02',
    pole: 'distribution',
    categorie: 'Digital & Vente Directe',
    titre: 'Distribution E-Commerce & Approvisionnement Professionnel',
    resume:
      'Commande en ligne d’équipements, gestion des stocks déportés, préparation de commandes B2B/B2C et expédition express suivie.',
    descriptionComplete:
      'Notre branche e-commerce permet aux entreprises et particuliers de commander directement équipements techniques, consommables professionnels et marchandises distribuées par KODAN, avec gestion rigoureuse des stocks et livraison rapide.',
    image: IMAGES_KODAN.poleDistribution,
    delaiDeploiement: 'Expédition sous 24 à 48 h',
    zoneCouverture: 'Livraison urbaine express & nationale',
    tarifIndicatifXof: 320000,
    uniteTarif: 'par contrat fulfillment / mois',
    livrables: [
      'Catalogue digital structuré avec prix et disponibilités actualisés',
      'Préparation de commandes, conditionnement renforcé et facturation',
      'Suivi client automatisé de la validation jusqu’à la réception',
      'Service après-vente réactif et gestion des retours encadrée',
    ],
    specifications: [
      { libelle: 'Traitement commande', valeur: 'Cut-off jour même avant 15 h' },
      { libelle: 'Précision inventaire', valeur: '99,8 % taux de fiabilité stock' },
      { libelle: 'Facturation', valeur: 'B2B multi-devises (XOF / EUR)' },
      { libelle: 'Conditionnement', valeur: 'Emballage industriel sécurisé' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Référencement ou sélection catalogue',
        description: 'Définition des volumes récurrents et seuils d’alerte.',
      },
      {
        numero: '02',
        titre: 'Préparation & contrôle qualité',
        description: 'Double vérification des références avant expédition.',
      },
      {
        numero: '03',
        titre: 'Acheminement & suivi SAV',
        description: 'Livraison directe et assistance technique post-livraison.',
      },
    ],
  },
  {
    id: 'dis-import-export',
    codeReference: 'KDN-DIS-03',
    pole: 'distribution',
    categorie: 'Commerce International',
    titre: 'Opérations d’Import-Export, Fret & Transit International',
    resume:
      'Sourcing international, fret maritime et aérien, gestion documentaire douanière et acheminement sécurisé jusqu’à vos entrepôts.',
    descriptionComplete:
      'KODAN accompagne vos échanges internationaux avec une maîtrise complète des incoterms, du dédouanement et de la sécurisation du fret. Nous prenons en charge l’importation d’équipements industriels, matériaux de construction, systèmes de sécurité et l’exportation de marchandises.',
    image: IMAGES_KODAN.maritimeOffshore,
    delaiDeploiement: 'Selon corridor (aérien 5 j / maritime 21-35 j)',
    zoneCouverture: 'Afrique, Europe, Asie & Moyen-Orient',
    tarifIndicatifXof: 1850000,
    uniteTarif: 'par opération conteneur / fret',
    livrables: [
      'Sourcing fournisseurs vérifiés et inspection avant embarquement',
      'Gestion complète des incoterms (FOB, CIF, DDP) et assurances',
      'Formalités douanières, connaissements et certificats d’origine',
      'Post-acheminement sécurisé du port jusqu’au site final',
    ],
    specifications: [
      { libelle: 'Modes de fret', valeur: 'FCL / LCL Maritime & Fret Aérien' },
      { libelle: 'Conformité', valeur: 'Dédouanement réglementaire intégral' },
      { libelle: 'Traçabilité', valeur: 'Jalons d’escale mis à jour en continu' },
      { libelle: 'Inspection', valeur: 'Contrôle qualité pré-expédition' },
    ],
    protocole: [
      {
        numero: '01',
        titre: 'Cotation internationale & incoterms',
        description: 'Calcul transparent du coût rendu entrepôt droits acquittés.',
      },
      {
        numero: '02',
        titre: 'Embarquement & transit douanier',
        description: 'Suivi documentaire strict pour éviter toute surestarie.',
      },
      {
        numero: '03',
        titre: 'Dépotage & livraison finale',
        description: 'Réception sécurisée et remise du dossier d’importation.',
      },
    ],
  },
];

export const PRODUITS_CATALOGUE: ProduitCatalogue[] = [
  {
    id: 'prod-cam-4k',
    reference: 'KDN-EQ-101',
    pole: 'securite',
    categorie: 'Sécurité Électronique',
    nom: 'Pack Vidéosurveillance IA 4K Périmétrique (8 Caméras)',
    resume: 'Dômes IP67 vision nocturne couleur 40 m, enregistreur NVR 8 To et accès mobile chiffré.',
    description:
      'Conçu pour les sites professionnels, entrepôts et résidences de standing, ce pack complet intègre la détection intelligente véhicule/intrusion avec réduction des fausses alertes et installation certifiée KODAN.',
    image: IMAGES_KODAN.poleSecurite,
    prixXof: 1650000,
    modeAcquisition: 'Achat',
    unite: 'pack complet',
    disponibilite: 'En stock',
    garantie: '24 mois matériel + pose',
    specifications: [
      { libelle: 'Résolution', valeur: '8 MP Ultra HD 4K / 30 ips' },
      { libelle: 'Stockage NVR', valeur: '8 To RAID prêt pour 45 jours' },
      { libelle: 'Étanchéité', valeur: 'IP67 + anti-choc IK10' },
      { libelle: 'Alimentation', valeur: 'PoE+ avec onduleur inclus' },
    ],
    pointsForts: [
      'Détection périmétrique intelligente humaine & véhicule',
      'Vision nocturne longue portée sans éblouissement',
      'Compatible télésurveillance KODAN 24/7',
    ],
  },
  {
    id: 'prod-cloture-elec',
    reference: 'KDN-EQ-102',
    pole: 'securite',
    categorie: 'Sécurité Périmétrique',
    nom: 'Système Clôture Électrique Haute Sécurité (100 ml)',
    resume: 'Électrificateur double zone normé, 8 fils inox tendus, sirène anti-sabotage et batterie secours.',
    description:
      'Barrière dissuasive et détectrice haute fiabilité pour enceintes industrielles, villas et bases logistiques. Déclenchement immédiat d’alerte en cas de coupure, mise à la terre ou tentative d’escalade.',
    image: IMAGES_KODAN.heroSecurite,
    prixXof: 1280000,
    modeAcquisition: 'Achat',
    unite: 'forfait 100 mètres linéaires',
    disponibilite: 'Déploiement 48h',
    garantie: '24 mois',
    specifications: [
      { libelle: 'Longueur base', valeur: '100 ml extensible jusqu’à 2 km' },
      { libelle: 'Poteaux', valeur: 'Acier galvanisé thermolaqué' },
      { libelle: 'Alerte', valeur: 'Sirène 115 dB + module GSM' },
      { libelle: 'Autonomie', valeur: '36 heures sur batterie secours' },
    ],
    pointsForts: [
      'Signalisation réglementaire et conformité sécurité',
      'Zonage intelligent pour localiser l’intrusion au mètre près',
      'Installation complète par nos équipes techniques',
    ],
  },
  {
    id: 'prod-biometrie',
    reference: 'KDN-EQ-103',
    pole: 'securite',
    categorie: 'Contrôle d’Accès',
    nom: 'Terminal Biométrique & Badge RFID Pro Séries',
    resume: 'Reconnaissance faciale anti-fraude, empreinte optique, badges cryptés et journal d’accès.',
    description:
      'Pilotez avec précision les entrées et sorties de vos bureaux, salles serveurs et zones sensibles. Journalisation complète exportable pour la gestion des temps et la conformité sûreté.',
    image: IMAGES_KODAN.poleSecurite,
    prixXof: 590000,
    modeAcquisition: 'Achat',
    unite: 'unité installée',
    disponibilite: 'En stock',
    garantie: '24 mois',
    specifications: [
      { libelle: 'Capacité', valeur: '10 000 profils / 200 000 journaux' },
      { libelle: 'Vitesse lecture', valeur: '< 0,3 seconde' },
      { libelle: 'Serrurerie', valeur: 'Ventouse électromagnétique 300 kg' },
      { libelle: 'Interface', valeur: 'TCP/IP, Wiegand, relais alarme' },
    ],
    pointsForts: [
      'Détection anti-usurpation 3D sur photo ou écran',
      'Déverrouillage sécurité incendie automatique intégré',
      'Logiciel d’administration multi-sites fourni',
    ],
  },
  {
    id: 'prod-gps-flotte',
    reference: 'KDN-EQ-104',
    pole: 'securite',
    categorie: 'Géolocalisation',
    nom: 'Pack Géolocalisation Flotte GPS (5 Véhicules + 12 Mois)',
    resume: '5 balises GNSS pro, coupure moteur à distance, alertes géofencing et portail temps réel.',
    description:
      'Sécurisez vos véhicules de service, camions de distribution et engins mobiles contre le vol et les dérives d’itinéraires grâce au suivi continu KODAN.',
    image: IMAGES_KODAN.heroSecurite,
    prixXof: 450000,
    modeAcquisition: 'Forfait',
    unite: 'pack 5 balises / 1 an',
    disponibilite: 'En stock',
    garantie: '12 mois échange standard',
    specifications: [
      { libelle: 'Connectivité', valeur: 'Carte SIM M2M multi-réseaux' },
      { libelle: 'Batterie interne', valeur: 'Alerte débranchement instantanée' },
      { libelle: 'Historique', valeur: '12 mois de trajets exportables' },
      { libelle: 'Application', valeur: 'Web & mobile iOS/Android' },
    ],
    pointsForts: [
      'Montage discret sur site ou en atelier KODAN',
      'Liaison optionnelle avec la brigade d’intervention rapide',
      'Réduction constatée des coûts de carburant jusqu’à 18 %',
    ],
  },
  {
    id: 'prod-groupe-elec',
    reference: 'KDN-BT-201',
    pole: 'immobilier',
    categorie: 'Matériel BTP & Immobilier',
    nom: 'Location Groupe Électrogène Insonorisé 65 kVA',
    resume: 'Énergie continue pour chantiers, immeubles commerciaux et sites critiques. Maintenance incluse.',
    description:
      'Groupe électrogène industriel capoté insonorisé à démarrage automatique (ATS), livré sur site avec câblage de puissance et suivi préventif par nos électromécaniciens.',
    image: IMAGES_KODAN.chantierMateriel,
    prixXof: 890000,
    modeAcquisition: 'Location',
    unite: 'forfait mensuel',
    disponibilite: 'Déploiement 48h',
    garantie: 'Astreinte dépannage 24/7',
    specifications: [
      { libelle: 'Puissance', valeur: '65 kVA secours / 60 kVA continu' },
      { libelle: 'Niveau sonore', valeur: '68 dB(A) à 7 mètres' },
      { libelle: 'Réservoir', valeur: '180 litres (autonomie 14 h à 75 %)' },
      { libelle: 'Inverseur', valeur: 'Coffret ATS automatique en option' },
    ],
    pointsForts: [
      'Livraison par camion grue et raccordement sécurisé',
      'Vidange et contrôles techniques pris en charge par KODAN',
      'Remplacement garanti sous 24 h en cas de panne',
    ],
  },
  {
    id: 'prod-echafaudage',
    reference: 'KDN-BT-202',
    pole: 'immobilier',
    categorie: 'Équipement Construction',
    nom: 'Lot Échafaudage Modulaire Acier Galvanisé (120 m²)',
    resume: 'Structure multidirectionnelle certifiée EN 12810 avec planchers antidérapants et garde-corps.',
    description:
      'Idéal pour les chantiers de façade, rénovation d’immeubles et travaux industriels. Disponible à l’achat direct pour les entreprises du BTP ou en location longue durée.',
    image: IMAGES_KODAN.chantierMateriel,
    prixXof: 2450000,
    modeAcquisition: 'Achat',
    unite: 'lot complet 120 m²',
    disponibilite: 'En stock',
    garantie: '36 mois structure',
    specifications: [
      { libelle: 'Surface couverte', valeur: '120 m² de travail (H max 12 m)' },
      { libelle: 'Charge utile', valeur: 'Classe 4 (300 kg/m²)' },
      { libelle: 'Traitement', valeur: 'Galvanisation à chaud anticorrosion' },
      { libelle: 'Sécurité', valeur: 'Plinthes, échelles et garde-corps MDS' },
    ],
    pointsForts: [
      'Montage rapide sans outil complexe par clavettes',
      'Conformité réglementaire pour chantiers tertiaires et ERP',
      'Livraison directe sur site par KODAN Distribution',
    ],
  },
  {
    id: 'prod-audit-immo',
    reference: 'KDN-BT-203',
    pole: 'immobilier',
    categorie: 'Expertise Immobilière',
    nom: 'Forfait Expertise Technique & Valorisation Immobilière',
    resume: 'Inspection complète avant acquisition ou mise en vente : structure, réseaux, valeur vénale.',
    description:
      'Sécurisez votre investissement immobilier grâce à un dossier d’expertise indépendant réalisé par les ingénieurs et évaluateurs du Pôle Immobilier KODAN.',
    image: IMAGES_KODAN.poleImmobilier,
    prixXof: 650000,
    modeAcquisition: 'Forfait',
    unite: 'par bien évalué',
    disponibilite: 'Déploiement 48h',
    garantie: 'Rapport certifié sous 5 jours',
    specifications: [
      { libelle: 'Inspection', valeur: 'Gros œuvre, étanchéité, électricité, sécurité' },
      { libelle: 'Analyse marché', valeur: 'Comparables récents & rendement locatif' },
      { libelle: 'Livrable', valeur: 'Dossier PDF + exemplaire relié signé' },
      { libelle: 'Restitution', valeur: 'Entretien conseil 1 h avec expert' },
    ],
    pointsForts: [
      'Estimation chiffrée des éventuels travaux de mise à niveau',
      'Vérification de la cohérence documentaire et foncière',
      'Indispensable pour négociations et dossiers bancaires',
    ],
  },
  {
    id: 'prod-fourgon-loc',
    reference: 'KDN-LG-301',
    pole: 'distribution',
    categorie: 'Location & Logistique',
    nom: 'Location Utilitaire Logistique 14 m³ Géolocalisé',
    resume: 'Fourgon grand volume climatisé, suivi GPS inclus, assurance tous risques et option chauffeur.',
    description:
      'Renforcez instantanément votre capacité de livraison et de transport de matériel sans immobiliser votre trésorerie. Entretien complet et assistance routière pris en charge.',
    image: IMAGES_KODAN.poleDistribution,
    prixXof: 720000,
    modeAcquisition: 'Location',
    unite: 'forfait mensuel',
    disponibilite: 'En stock',
    garantie: 'Véhicule relais garanti',
    specifications: [
      { libelle: 'Volume utile', valeur: '14 m³ / Charge utile 1 450 kg' },
      { libelle: 'Sécurité', valeur: 'Traceur GPS + verrouillage renforcé' },
      { libelle: 'Kilométrage', valeur: '3 500 km inclus / mois' },
      { libelle: 'Option', valeur: 'Chauffeur-livreur qualifié KODAN' },
    ],
    pointsForts: [
      'Flotte récente contrôlée tous les 10 000 km',
      'Accès au portail de géolocalisation pendant la location',
      'Facturation mensuelle claire sans frais cachés',
    ],
  },
  {
    id: 'prod-pack-import',
    reference: 'KDN-LG-302',
    pole: 'distribution',
    categorie: 'Import-Export',
    nom: 'Forfait Fret & Dédouanement Conteneur 20 Pieds (Clé en Main)',
    resume: 'Prise en charge complète import-export : coordination portuaire, transit douanier et livraison finale.',
    description:
      'Confiez l’acheminement de vos équipements et marchandises à la cellule Commerce International KODAN. Suivi documentaire rigoureux et post-acheminement sécurisé jusqu’à vos locaux.',
    image: IMAGES_KODAN.maritimeOffshore,
    prixXof: 1950000,
    modeAcquisition: 'Forfait',
    unite: 'par conteneur 20 pieds',
    disponibilite: 'Sur commande',
    garantie: 'Suivi jalon par jalon',
    specifications: [
      { libelle: 'Capacité', valeur: 'Conteneur 20’ Dry (33 m³ / 21 T max)' },
      { libelle: 'Prestations', valeur: 'Manutention, transit, livraison 50 km' },
      { libelle: 'Suivi', valeur: 'Interlocuteur transit dédié' },
      { libelle: 'Assurance', valeur: 'Couverture Ad Valorem optionnelle' },
    ],
    pointsForts: [
      'Anticipation documentaire pour zéro frais de magasinage',
      'Escorte sécurisée disponible pour cargaisons haute valeur',
      'Intégration directe avec nos entrepôts de distribution',
    ],
  },
];

export const ETUDES_DE_CAS: EtudeDeCas[] = [
  {
    id: 'cas-portuaire',
    pole: 'securite',
    client: 'Terminal Maritime Atlantique',
    secteur: 'Infrastructures Portuaires & Offshore',
    titre: 'Sécurisation périmétrique & brigade maritime 24/7 sur terminal conteneurs',
    contexte:
      'Besoin de mettre aux normes ISPS un quai de 14 hectares exposé aux intrusions nocturnes et d’encadrer les relèves d’équipages en rade.',
    solution:
      'Déploiement de 36 caméras thermiques, 1 200 ml de clôture électrique zonée, contrôle biométrique aux guérites et équipes maritimes certifiées STCW.',
    resultatChiffre: '0 incident majeur sur 18 mois',
    periode: '2025 — 2026',
    image: IMAGES_KODAN.maritimeOffshore,
  },
  {
    id: 'cas-residence',
    pole: 'immobilier',
    client: 'Complexe Horizon Affaires',
    secteur: 'Promotion & Immobilier Tertiaire',
    titre: 'Réalisation clé en main d’un ensemble mixte bureaux et résidences de 4 800 m²',
    contexte:
      'Pilotage complet depuis l’étude technique foncière jusqu’à la livraison des plateaux équipés et la sécurisation native du bâtiment.',
    solution:
      'Conduite tous corps d’état par nos ingénieurs, mobilisation du parc matériel BTP KODAN et intégration directe du contrôle d’accès.',
    resultatChiffre: 'Livré 12 jours avant échéance',
    periode: '2024 — 2026',
    image: IMAGES_KODAN.poleImmobilier,
  },
  {
    id: 'cas-corridor',
    pole: 'distribution',
    client: 'Consortium Agro-Industriel Ouest',
    secteur: 'Import-Export & Distribution',
    titre: 'Importation de lignes industrielles et distribution multi-sites géolocalisée',
    contexte:
      'Acheminement de 18 conteneurs d’équipements sensibles depuis l’Europe et redistribution sécurisée vers 6 usines régionales.',
    solution:
      'Coordination fret maritime, dédouanement prioritaire, flotte porteurs géolocalisée KODAN et escorte d’intervention sur les axes sensibles.',
    resultatChiffre: '-22 % de délais de transit',
    periode: '2025 — 2026',
    image: IMAGES_KODAN.poleDistribution,
  },
];

export const TEMOIGNAGES_KODAN: TemoignageClient[] = [
  {
    id: 'tem-1',
    auteur: 'Sébastien K. Mensah',
    fonction: 'Directeur des Opérations Portuaires',
    organisation: 'Sogemar Logistics SA',
    pole: 'securite',
    citation:
      'Avant notre partenariat avec KODAN, nous subissions des retards de contrôle aux accès poids lourds et des angles morts critiques sur nos quais. En six semaines, leur équipe a déployé la vidéosurveillance thermique, la biométrie et des agents remarquablement disciplinés.',
    impact: 'Temps d’accès réduit de 40 % et conformité d’audit ISPS obtenue sans réserve.',
  },
  {
    id: 'tem-2',
    auteur: 'Nadia B. Traoré',
    fonction: 'Directrice Patrimoine & Investissements',
    organisation: 'Foncière Émeraude',
    pole: 'immobilier',
    citation:
      'KODAN a assuré l’expertise technique préalable, la réhabilitation complète de notre siège de 2 400 m² et la fourniture de l’énergie de secours. La rigueur de leurs rapports hebdomadaires d’ingénierie nous a permis de maîtriser chaque ligne budgétaire.',
    impact: 'Respect intégral du budget voté à 0,8 % près et livraison clé en main.',
  },
  {
    id: 'tem-3',
    auteur: 'Olivier D. Kouassi',
    fonction: 'Responsable Supply Chain',
    organisation: 'IndusTech Distribution',
    pole: 'distribution',
    citation:
      'Regrouper l’import-export, le transport géolocalisé et la sécurisation des convois auprès d’un seul partenaire opérationnel a transformé notre fiabilité logistique sur l’ensemble de la sous-région.',
    impact: '99,6 % de commandes livrées intactes dans les délais contractuels sur 12 mois.',
  },
];

export const CHIFFRES_CLES_KODAN = [
  {
    valeurCible: 3,
    suffixe: ' Pôles',
    libelle: 'Synergie opérationnelle',
    detail: 'Sécurité, Immobilier et Distribution intégrés',
  },
  {
    valeurCible: 8,
    prefixe: '< ',
    suffixe: ' min',
    libelle: 'Réactivité d’intervention',
    detail: 'Délai moyen constaté en zone urbaine couverte',
  },
  {
    valeurCible: 145,
    suffixe: '+',
    libelle: 'Sites & chantiers accompagnés',
    detail: 'Entreprises, terminaux maritimes et programmes immobiliers',
  },
  {
    valeurCible: 99,
    suffixe: ',4 %',
    libelle: 'Conformité contractuelle',
    detail: 'Mesurée sur les audits SLA et livraisons 2025-2026',
  },
];

export const TAUX_CONVERSION_EUR = 655.957;

export function formaterMontant(montantXof: number, devise: 'XOF' | 'EUR'): string {
  if (devise === 'EUR') {
    const montantEur = Math.round(montantXof / TAUX_CONVERSION_EUR);
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(montantEur);
  }
  return `${new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(Math.round(montantXof))} FCFA`;
}

export const PROGRAMME_12_VILLAS = {
  code: 'KDN-PROMO-01',
  surtitre: 'KODAN Immobilier · Promotion Résidentielle Privée',
  nom: 'Résidence KODAN I — 12 Villas Duplex d’Exception',
  localisation: 'Bingerville — Village Anan',
  district: 'Commune de Bingerville · District autonome d’Abidjan',
  accroche:
    'Investissez dans un patrimoine architectural durable à Bingerville — Village Anan : un domaine privé, sécurisé par KODAN et limité à douze villas duplex contemporaines.',
  chiffres: {
    unites: '12',
    unitesDetail: 'Une collection résidentielle confidentielle à taille humaine',
    superficieTotale: '2 272,96 m²',
    superficieTotaleDetail: 'Un ensemble organisé sur un foncier sécurisé de plus de 2 200 m²',
    parcelles: '208 à 282 m²',
    parcellesDetail: 'Des formats de lots différenciés selon l’implantation dans le domaine',
    surfaceUtile: '145,92 m²',
    surfaceUtileDetail: 'Surface utile moyenne conçue pour la vie familiale et la lumière naturelle',
    tempsAcces: '5 min',
    tempsAccesDetail: 'Du centre-ville de Bingerville avec accès direct par voie goudronnée',
  },
  piliers: [
    {
      numero: '01',
      titre: 'Sécurité',
      description: 'Domaine privé, clôturé et sécurisé 24/7 par l’ingénierie KODAN.',
    },
    {
      numero: '02',
      titre: 'Accessibilité',
      description: 'Accès direct par voie goudronnée à 5 minutes de Bingerville Centre.',
    },
    {
      numero: '03',
      titre: 'Confort',
      description: 'Des volumes généreux et lumineux pensés pour la vie familiale.',
    },
    {
      numero: '04',
      titre: 'Échelle humaine',
      description: 'Une résidence intimiste strictement limitée à 12 villas duplex.',
    },
  ],
  materiaux: [
    { numero: '01', libelle: 'Blanc pierre architecturale' },
    { numero: '02', libelle: 'Parement pierre & bois naturel' },
    { numero: '03', libelle: 'Baies vitrées en verre fumé' },
    { numero: '04', libelle: 'Lignes contemporaines épurées' },
  ],
  distribution: [
    '3 chambres autonomes avec salles d’eau privatives',
    'Suite parentale à l’étage avec balcon privatif',
    'Grand séjour traversant et salle à manger lumineuse',
    'Cuisine indépendante fonctionnelle avec accès cour',
    'Terrasses avant et arrière + stationnement privatif',
    'Vue dégagée dominante pour les lots d’angle',
  ],
  strategiesPatrimoniales: [
    {
      numero: '01',
      titre: 'Résidence familiale',
      horizon: 'Usage direct · Qualité de vie',
      description:
        'Acquérir pour habiter, loger ses proches ou préparer un ancrage résidentiel durable dans un secteur calme et recherché de Bingerville.',
    },
    {
      numero: '02',
      titre: 'Location résidentielle',
      horizon: 'Revenus locatifs · Forte demande',
      description:
        'Envisager une mise en location longue durée auprès de cadres et familles recherchant un domaine sécurisé proche d’Abidjan.',
    },
    {
      numero: '03',
      titre: 'Conservation / Revente',
      horizon: 'Actif tangible · Valorisation',
      description:
        'Conserver un actif foncier et bâti rare sur un axe urbain en plein essor pour consolider et transmettre un patrimoine pérenne.',
    },
  ],
  cinqRaisons: [
    { numero: '01', titre: 'Rareté', detail: '12 villas seulement dans le domaine.' },
    { numero: '02', titre: 'Emplacement', detail: 'Bingerville — Village Anan, proche lagune.' },
    { numero: '03', titre: 'Sécurité', detail: 'Domaine privé et dispositif KODAN intégré.' },
    { numero: '04', titre: 'Design', detail: 'Architecture duplex contemporaine soignée.' },
    { numero: '05', titre: 'Patrimoine', detail: 'Un actif conçu pour être conservé et transmis.' },
  ],
  lotsTypes: [
    {
      id: 'lot-standard',
      nom: 'Villa Duplex — Lot Standard',
      parcelle: '208 m²',
      surfaceUtile: '145,92 m²',
      disponibilite: '4 lots disponibles',
      atout: 'Cour privative + 2 stationnements',
    },
    {
      id: 'lot-confort',
      nom: 'Villa Duplex — Lot Intermédiaire',
      parcelle: '245 m²',
      surfaceUtile: '145,92 m²',
      disponibilite: '3 lots disponibles',
      atout: 'Jardin latéral élargi + terrasse arrière',
    },
    {
      id: 'lot-privilege',
      nom: 'Villa Duplex — Lot d’Angle Privilège',
      parcelle: '282 m²',
      surfaceUtile: '152,00 m²',
      disponibilite: '2 lots disponibles',
      atout: 'Double orientation + vue dominante',
    },
  ],
} as const;

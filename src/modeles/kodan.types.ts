export type IdentifiantPole = 'securite' | 'immobilier' | 'distribution';

export type PageActive =
  | 'accueil'
  | 'expertises'
  | 'catalogue'
  | 'devis'
  | 'groupe'
  | 'contact'
  | 'detail-service'
  | 'detail-produit'
  | 'promo-villas'
  | 'panier'
  | 'connexion';

export type DeviseActive = 'XOF' | 'EUR';

export interface SpecificationTechnique {
  libelle: string;
  valeur: string;
}

export interface EtapeProtocole {
  numero: string;
  titre: string;
  description: string;
}

export interface ServiceKodan {
  id: string;
  codeReference: string;
  pole: IdentifiantPole;
  categorie: string;
  titre: string;
  resume: string;
  descriptionComplete: string;
  image: string;
  delaiDeploiement: string;
  zoneCouverture: string;
  tarifIndicatifXof: number;
  uniteTarif: string;
  livrables: string[];
  specifications: SpecificationTechnique[];
  protocole: EtapeProtocole[];
}

export interface PoleActivite {
  id: IdentifiantPole;
  numero: string;
  code: string;
  nom: string;
  accroche: string;
  description: string;
  imagePrincipale: string;
  imageSecondaire: string;
  indicateurCle: string;
  indicateurDetail: string;
  sousDomaines: string[];
}

export interface ProduitCatalogue {
  id: string;
  reference: string;
  pole: IdentifiantPole;
  categorie: string;
  nom: string;
  resume: string;
  description: string;
  image: string;
  prixXof: number;
  modeAcquisition: 'Achat' | 'Location' | 'Forfait';
  unite: string;
  disponibilite: 'En stock' | 'Sur commande' | 'Déploiement 48h';
  garantie: string;
  specifications: SpecificationTechnique[];
  pointsForts: string[];
}

export interface LignePanier {
  produit: ProduitCatalogue;
  quantite: number;
}

export interface CoordonneesClient {
  nomComplet: string;
  entreprise: string;
  email: string;
  telephone: string;
  ville: string;
  notes: string;
}

export type StatutCommande =
  | 'Confirmée'
  | 'En préparation'
  | 'Planifiée'
  | 'Livrée'
  | 'Annulée';

export interface CommandeClient {
  id: string;
  reference: string;
  dateCreation: string;
  statut: StatutCommande;
  lignes: LignePanier[];
  sousTotalXof: number;
  tvaXof: number;
  totalTtcXof: number;
  client: CoordonneesClient;
  modeLivraison: 'Livraison sur site' | 'Retrait dépôt KODAN' | 'Installation clé en main';
}

export interface ParametresDevis {
  polesSelectionnes: IdentifiantPole[];
  servicesIds: string[];
  envergure: 'standard' | 'entreprise' | 'industriel';
  urgence: 'planifie' | 'prioritaire' | 'immediat';
  dureeMois: number;
  surfaceOuEffectif: number;
  zoneOperation: 'urbaine' | 'nationale' | 'offshore_international';
  descriptionProjet: string;
}

export type StatutDevis =
  | 'Étude en cours'
  | 'Pré-validé'
  | 'Envoyé au client'
  | 'Accepté'
  | 'Refusé';

export interface DemandeDevisEnregistree {
  id: string;
  reference: string;
  dateSoumission: string;
  statut: StatutDevis;
  parametres: ParametresDevis;
  estimationMinXof: number;
  estimationMaxXof: number;
  client: CoordonneesClient;
}

export interface LotVillaDuplex {
  id: string;
  nom: string;
  parcelle: string;
  surfaceUtile: string;
  lotsDisponibles: number;
  lotsTotaux: number;
  atout: string;
  prixIndicatifXof: number;
}

export type StatutReservationVilla =
  | 'Nouvelle'
  | 'Visite planifiée'
  | 'Dossier envoyé'
  | 'Option posée'
  | 'Clôturée';

export interface ReservationVilla {
  id: string;
  reference: string;
  dateCreation: string;
  lotId: string;
  lotNom: string;
  objectif: string;
  nomComplet: string;
  telephone: string;
  email: string;
  message: string;
  statut: StatutReservationVilla;
}

export type StatutMessageContact = 'Nouveau' | 'En cours' | 'Traité';

export interface MessageContact {
  id: string;
  reference: string;
  dateCreation: string;
  nom: string;
  telephone: string;
  email: string;
  besoin: string;
  message: string;
  statut: StatutMessageContact;
}

export interface ParametresSiteKodan {
  telephoneAffiche: string;
  whatsappNumero: string;
  email: string;
  adresse: string;
  horaires: string;
}

export type SectionBackoffice =
  | 'tableau-de-bord'
  | 'commandes'
  | 'devis'
  | 'villas'
  | 'produits'
  | 'services'
  | 'messages'
  | 'parametres'
  | 'profil';

export interface SlideHero {
  id: string;
  pole: IdentifiantPole;
  indexEditorial: string;
  surTitre: string;
  titre: string;
  sousTitre: string;
  image: string;
  metriqueValeur: string;
  metriqueLibelle: string;
  libelleAction: string;
}

export interface EtudeDeCas {
  id: string;
  pole: IdentifiantPole;
  client: string;
  secteur: string;
  titre: string;
  contexte: string;
  solution: string;
  resultatChiffre: string;
  periode: string;
  image: string;
}

export interface TemoignageClient {
  id: string;
  auteur: string;
  fonction: string;
  organisation: string;
  pole: IdentifiantPole;
  citation: string;
  impact: string;
}

export interface InfosContactEditorial {
  pays: string;
  localisation: string;
  accrocheContact: string;
  engagements: string[];
  piliersConfiance: { titre: string; sousTitre: string }[];
}

export interface ChiffreCleKodan {
  valeurCible: number;
  prefixe?: string;
  suffixe: string;
  libelle: string;
  detail: string;
}

export interface Programme12Villas {
  code: string;
  surtitre: string;
  nom: string;
  localisation: string;
  district: string;
  accroche: string;
  chiffres: {
    unites: string;
    unitesDetail: string;
    superficieTotale: string;
    superficieTotaleDetail: string;
    parcelles: string;
    parcellesDetail: string;
    surfaceUtile: string;
    surfaceUtileDetail: string;
    tempsAcces: string;
    tempsAccesDetail: string;
  };
  piliers: { numero: string; titre: string; description: string }[];
  materiaux: { numero: string; libelle: string }[];
  distribution: string[];
  strategiesPatrimoniales: {
    numero: string;
    titre: string;
    horizon: string;
    description: string;
  }[];
  cinqRaisons: { numero: string; titre: string; detail: string }[];
  lotsTypes: {
    id: string;
    nom: string;
    parcelle: string;
    surfaceUtile: string;
    disponibilite: string;
    atout: string;
  }[];
}

export interface ContenuEditorialKodan {
  infosContact: InfosContactEditorial;
  slidesHero: SlideHero[];
  polesActivite: PoleActivite[];
  etudesDeCas: EtudeDeCas[];
  temoignages: TemoignageClient[];
  chiffresCles: ChiffreCleKodan[];
  programme12Villas: Programme12Villas;
}

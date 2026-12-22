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

export interface CommandeClient {
  id: string;
  reference: string;
  dateCreation: string;
  statut: 'Confirmée' | 'En préparation' | 'Planifiée';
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

export interface DemandeDevisEnregistree {
  id: string;
  reference: string;
  dateSoumission: string;
  statut: 'Étude en cours' | 'Pré-validé';
  parametres: ParametresDevis;
  estimationMinXof: number;
  estimationMaxXof: number;
  client: CoordonneesClient;
}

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

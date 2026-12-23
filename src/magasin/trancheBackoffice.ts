import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  CommandeClient,
  ContenuEditorialKodan,
  DemandeDevisEnregistree,
  LotVillaDuplex,
  MessageContact,
  ParametresSiteKodan,
  ProduitCatalogue,
  ReservationVilla,
  ServiceKodan,
  StatutCommande,
  StatutDevis,
  StatutMessageContact,
  StatutReservationVilla,
} from '../modeles/kodan.types';

export interface EtatBackoffice {
  produits: ProduitCatalogue[];
  services: ServiceKodan[];
  lotsVillas: LotVillaDuplex[];
  commandes: CommandeClient[];
  devis: DemandeDevisEnregistree[];
  reservationsVillas: ReservationVilla[];
  messagesContact: MessageContact[];
  parametresSite: ParametresSiteKodan;
  contenuEditorial: ContenuEditorialKodan | null;
  donneesPubliquesChargees: boolean;
  erreurApiPublique: string | null;
}

const etatInitialBackoffice: EtatBackoffice = {
  produits: [],
  services: [],
  lotsVillas: [],
  commandes: [],
  devis: [],
  reservationsVillas: [],
  messagesContact: [],
  parametresSite: {
    telephoneAffiche: '',
    whatsappNumero: '',
    email: '',
    adresse: '',
    horaires: '',
  },
  contenuEditorial: null,
  donneesPubliquesChargees: false,
  erreurApiPublique: null,
};

const trancheBackoffice = createSlice({
  name: 'backoffice',
  initialState: etatInitialBackoffice,
  reducers: {
    // Produits CRUD (cache en mémoire synchronisé avec l'API)
    ajouterProduit(etat, action: PayloadAction<ProduitCatalogue>) {
      etat.produits.unshift(action.payload);
    },
    modifierProduit(etat, action: PayloadAction<ProduitCatalogue>) {
      const idx = etat.produits.findIndex((p) => p.id === action.payload.id);
      if (idx !== -1) {
        etat.produits[idx] = action.payload;
      }
    },
    supprimerProduit(etat, action: PayloadAction<string>) {
      etat.produits = etat.produits.filter((p) => p.id !== action.payload);
    },

    // Services CRUD
    ajouterService(etat, action: PayloadAction<ServiceKodan>) {
      etat.services.unshift(action.payload);
    },
    modifierService(etat, action: PayloadAction<ServiceKodan>) {
      const idx = etat.services.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) {
        etat.services[idx] = action.payload;
      }
    },
    supprimerService(etat, action: PayloadAction<string>) {
      etat.services = etat.services.filter((s) => s.id !== action.payload);
    },

    // Commandes CRUD
    ajouterCommande(etat, action: PayloadAction<CommandeClient>) {
      etat.commandes.unshift(action.payload);
    },
    modifierCommande(etat, action: PayloadAction<CommandeClient>) {
      const idx = etat.commandes.findIndex((c) => c.id === action.payload.id);
      if (idx !== -1) {
        etat.commandes[idx] = action.payload;
      }
    },
    mettreAJourStatutCommande(
      etat,
      action: PayloadAction<{ id: string; statut: StatutCommande }>
    ) {
      const cmd = etat.commandes.find((c) => c.id === action.payload.id);
      if (cmd) {
        cmd.statut = action.payload.statut;
      }
    },
    supprimerCommande(etat, action: PayloadAction<string>) {
      etat.commandes = etat.commandes.filter((c) => c.id !== action.payload);
    },

    // Devis CRUD
    ajouterDevis(etat, action: PayloadAction<DemandeDevisEnregistree>) {
      etat.devis.unshift(action.payload);
    },
    modifierDevis(etat, action: PayloadAction<DemandeDevisEnregistree>) {
      const idx = etat.devis.findIndex((d) => d.id === action.payload.id);
      if (idx !== -1) {
        etat.devis[idx] = action.payload;
      }
    },
    mettreAJourStatutDevis(
      etat,
      action: PayloadAction<{ id: string; statut: StatutDevis }>
    ) {
      const devis = etat.devis.find((d) => d.id === action.payload.id);
      if (devis) {
        devis.statut = action.payload.statut;
      }
    },
    supprimerDevis(etat, action: PayloadAction<string>) {
      etat.devis = etat.devis.filter((d) => d.id !== action.payload);
    },

    // Programme 12 Villas — Lots & Réservations
    ajouterLotVilla(etat, action: PayloadAction<LotVillaDuplex>) {
      etat.lotsVillas.push(action.payload);
    },
    modifierLotVilla(etat, action: PayloadAction<LotVillaDuplex>) {
      const idx = etat.lotsVillas.findIndex((l) => l.id === action.payload.id);
      if (idx !== -1) {
        etat.lotsVillas[idx] = action.payload;
      }
    },
    supprimerLotVilla(etat, action: PayloadAction<string>) {
      etat.lotsVillas = etat.lotsVillas.filter((l) => l.id !== action.payload);
    },
    ajouterReservationVilla(etat, action: PayloadAction<ReservationVilla>) {
      etat.reservationsVillas.unshift(action.payload);
    },
    modifierReservationVilla(etat, action: PayloadAction<ReservationVilla>) {
      const idx = etat.reservationsVillas.findIndex(
        (r) => r.id === action.payload.id
      );
      if (idx !== -1) {
        etat.reservationsVillas[idx] = action.payload;
      }
    },
    mettreAJourStatutReservationVilla(
      etat,
      action: PayloadAction<{ id: string; statut: StatutReservationVilla }>
    ) {
      const res = etat.reservationsVillas.find((r) => r.id === action.payload.id);
      if (res) {
        res.statut = action.payload.statut;
      }
    },
    supprimerReservationVilla(etat, action: PayloadAction<string>) {
      etat.reservationsVillas = etat.reservationsVillas.filter(
        (r) => r.id !== action.payload
      );
    },

    // Messages Contact
    ajouterMessageContact(etat, action: PayloadAction<MessageContact>) {
      etat.messagesContact.unshift(action.payload);
    },
    modifierMessageContact(etat, action: PayloadAction<MessageContact>) {
      const idx = etat.messagesContact.findIndex(
        (m) => m.id === action.payload.id
      );
      if (idx !== -1) {
        etat.messagesContact[idx] = action.payload;
      }
    },
    mettreAJourStatutMessage(
      etat,
      action: PayloadAction<{ id: string; statut: StatutMessageContact }>
    ) {
      const msg = etat.messagesContact.find((m) => m.id === action.payload.id);
      if (msg) {
        msg.statut = action.payload.statut;
      }
    },
    supprimerMessageContact(etat, action: PayloadAction<string>) {
      etat.messagesContact = etat.messagesContact.filter(
        (m) => m.id !== action.payload
      );
    },

    // Paramètres site
    mettreAJourParametresSite(
      etat,
      action: PayloadAction<Partial<ParametresSiteKodan>>
    ) {
      etat.parametresSite = { ...etat.parametresSite, ...action.payload };
    },

    // Hydratation depuis l'API REST
    hydraterDonneesPubliquesBackend(
      etat,
      action: PayloadAction<{
        produits?: ProduitCatalogue[];
        services?: ServiceKodan[];
        lotsVillas?: LotVillaDuplex[];
        parametresSite?: ParametresSiteKodan;
        contenuEditorial?: ContenuEditorialKodan;
      }>
    ) {
      if (action.payload.produits) etat.produits = action.payload.produits;
      if (action.payload.services) etat.services = action.payload.services;
      if (action.payload.lotsVillas) etat.lotsVillas = action.payload.lotsVillas;
      if (action.payload.parametresSite) {
        etat.parametresSite = action.payload.parametresSite;
      }
      if (action.payload.contenuEditorial) {
        etat.contenuEditorial = action.payload.contenuEditorial;
      }
      etat.donneesPubliquesChargees = true;
      etat.erreurApiPublique = null;
    },
    definirErreurApiPublique(etat, action: PayloadAction<string | null>) {
      etat.erreurApiPublique = action.payload;
    },
    hydraterDashboardBackend(
      etat,
      action: PayloadAction<{
        produits: ProduitCatalogue[];
        services: ServiceKodan[];
        lotsVillas: LotVillaDuplex[];
        commandes: CommandeClient[];
        devis: DemandeDevisEnregistree[];
        reservationsVillas: ReservationVilla[];
        messagesContact: MessageContact[];
        parametresSite: ParametresSiteKodan;
      }>
    ) {
      etat.produits = action.payload.produits;
      etat.services = action.payload.services;
      etat.lotsVillas = action.payload.lotsVillas;
      etat.commandes = action.payload.commandes;
      etat.devis = action.payload.devis;
      etat.reservationsVillas = action.payload.reservationsVillas;
      etat.messagesContact = action.payload.messagesContact;
      etat.parametresSite = action.payload.parametresSite;
      etat.donneesPubliquesChargees = true;
      etat.erreurApiPublique = null;
    },
  },
});

export const {
  ajouterProduit,
  modifierProduit,
  supprimerProduit,
  ajouterService,
  modifierService,
  supprimerService,
  ajouterCommande,
  modifierCommande,
  mettreAJourStatutCommande,
  supprimerCommande,
  ajouterDevis,
  modifierDevis,
  mettreAJourStatutDevis,
  supprimerDevis,
  ajouterLotVilla,
  modifierLotVilla,
  supprimerLotVilla,
  ajouterReservationVilla,
  modifierReservationVilla,
  mettreAJourStatutReservationVilla,
  supprimerReservationVilla,
  ajouterMessageContact,
  modifierMessageContact,
  mettreAJourStatutMessage,
  supprimerMessageContact,
  mettreAJourParametresSite,
  hydraterDonneesPubliquesBackend,
  definirErreurApiPublique,
  hydraterDashboardBackend,
} = trancheBackoffice.actions;

export default trancheBackoffice.reducer;

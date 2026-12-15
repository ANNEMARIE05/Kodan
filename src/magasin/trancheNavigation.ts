import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { IdentifiantPole, PageActive } from '../modeles/kodan.types';

export interface EtatNavigation {
  pageActive: PageActive;
  pagePrecedente: PageActive;
  filtrePoleExpertises: IdentifiantPole | 'tous';
  filtrePoleCatalogue: IdentifiantPole | 'tous';
  serviceSelectionneId: string | null;
  produitSelectionneId: string | null;
}

const etatInitialNavigation: EtatNavigation = {
  pageActive: 'accueil',
  pagePrecedente: 'accueil',
  filtrePoleExpertises: 'tous',
  filtrePoleCatalogue: 'tous',
  serviceSelectionneId: null,
  produitSelectionneId: null,
};

const trancheNavigation = createSlice({
  name: 'navigation',
  initialState: etatInitialNavigation,
  reducers: {
    naviguerVers(etat, action: PayloadAction<PageActive>) {
      if (
        etat.pageActive !== 'detail-service' &&
        etat.pageActive !== 'detail-produit' &&
        etat.pageActive !== 'connexion'
      ) {
        etat.pagePrecedente = etat.pageActive;
      }
      etat.pageActive = action.payload;
      if (action.payload !== 'detail-service') {
        etat.serviceSelectionneId = null;
      }
      if (action.payload !== 'detail-produit') {
        etat.produitSelectionneId = null;
      }
    },
    ouvrirPoleDansExpertises(etat, action: PayloadAction<IdentifiantPole | 'tous'>) {
      etat.filtrePoleExpertises = action.payload;
      etat.pagePrecedente = etat.pageActive;
      etat.pageActive = 'expertises';
      etat.serviceSelectionneId = null;
    },
    definirFiltrePoleExpertises(etat, action: PayloadAction<IdentifiantPole | 'tous'>) {
      etat.filtrePoleExpertises = action.payload;
    },
    definirFiltrePoleCatalogue(etat, action: PayloadAction<IdentifiantPole | 'tous'>) {
      etat.filtrePoleCatalogue = action.payload;
    },
    ouvrirDetailService(etat, action: PayloadAction<string | null>) {
      if (action.payload) {
        if (
          etat.pageActive !== 'detail-service' &&
          etat.pageActive !== 'detail-produit' &&
          etat.pageActive !== 'connexion'
        ) {
          etat.pagePrecedente = etat.pageActive;
        }
        etat.serviceSelectionneId = action.payload;
        etat.produitSelectionneId = null;
        etat.pageActive = 'detail-service';
      } else {
        etat.serviceSelectionneId = null;
        etat.pageActive = 'expertises';
      }
    },
    ouvrirDetailProduit(etat, action: PayloadAction<string | null>) {
      if (action.payload) {
        if (
          etat.pageActive !== 'detail-service' &&
          etat.pageActive !== 'detail-produit' &&
          etat.pageActive !== 'connexion'
        ) {
          etat.pagePrecedente = etat.pageActive;
        }
        etat.produitSelectionneId = action.payload;
        etat.serviceSelectionneId = null;
        etat.pageActive = 'detail-produit';
      } else {
        etat.produitSelectionneId = null;
        etat.pageActive = 'catalogue';
      }
    },
    revenirPagePrecedente(etat) {
      const cible =
        etat.pagePrecedente === 'detail-service' ||
        etat.pagePrecedente === 'detail-produit' ||
        etat.pagePrecedente === 'connexion'
          ? 'accueil'
          : etat.pagePrecedente;
      etat.pageActive = cible;
      etat.serviceSelectionneId = null;
      etat.produitSelectionneId = null;
    },
  },
});

export const {
  naviguerVers,
  ouvrirPoleDansExpertises,
  definirFiltrePoleExpertises,
  definirFiltrePoleCatalogue,
  ouvrirDetailService,
  ouvrirDetailProduit,
  revenirPagePrecedente,
} = trancheNavigation.actions;

export default trancheNavigation.reducer;

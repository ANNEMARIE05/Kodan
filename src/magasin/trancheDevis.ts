import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  DemandeDevisEnregistree,
  IdentifiantPole,
  ParametresDevis,
} from '../modeles/kodan.types';

export interface EtatDevis {
  brouillon: ParametresDevis;
  historiqueDevis: DemandeDevisEnregistree[];
  dernierDevisId: string | null;
}

export const brouillonInitialDevis: ParametresDevis = {
  polesSelectionnes: ['securite'],
  servicesIds: ['sec-electronique'],
  envergure: 'entreprise',
  urgence: 'planifie',
  dureeMois: 12,
  surfaceOuEffectif: 40,
  zoneOperation: 'urbaine',
  descriptionProjet: '',
};

const etatInitialDevis: EtatDevis = {
  brouillon: brouillonInitialDevis,
  historiqueDevis: [],
  dernierDevisId: null,
};

const trancheDevis = createSlice({
  name: 'devis',
  initialState: etatInitialDevis,
  reducers: {
    basculerPoleDevis(etat, action: PayloadAction<IdentifiantPole>) {
      const pole = action.payload;
      const present = etat.brouillon.polesSelectionnes.includes(pole);
      if (present && etat.brouillon.polesSelectionnes.length > 1) {
        etat.brouillon.polesSelectionnes = etat.brouillon.polesSelectionnes.filter(
          (p) => p !== pole
        );
      } else if (!present) {
        etat.brouillon.polesSelectionnes.push(pole);
      }
    },
    basculerServiceDevis(etat, action: PayloadAction<string>) {
      const id = action.payload;
      if (etat.brouillon.servicesIds.includes(id)) {
        etat.brouillon.servicesIds = etat.brouillon.servicesIds.filter((s) => s !== id);
      } else {
        etat.brouillon.servicesIds.push(id);
      }
    },
    preremplirDepuisService(
      etat,
      action: PayloadAction<{ pole: IdentifiantPole; serviceId: string }>
    ) {
      const { pole, serviceId } = action.payload;
      if (!etat.brouillon.polesSelectionnes.includes(pole)) {
        etat.brouillon.polesSelectionnes.push(pole);
      }
      if (!etat.brouillon.servicesIds.includes(serviceId)) {
        etat.brouillon.servicesIds.push(serviceId);
      }
    },
    mettreAJourParametresDevis(etat, action: PayloadAction<Partial<ParametresDevis>>) {
      etat.brouillon = { ...etat.brouillon, ...action.payload };
    },
    enregistrerDevisSoumis(etat, action: PayloadAction<DemandeDevisEnregistree>) {
      etat.historiqueDevis.unshift(action.payload);
      etat.dernierDevisId = action.payload.id;
    },
    reinitialiserBrouillonDevis(etat) {
      etat.brouillon = { ...brouillonInitialDevis };
    },
  },
});

export const {
  basculerPoleDevis,
  basculerServiceDevis,
  preremplirDepuisService,
  mettreAJourParametresDevis,
  enregistrerDevisSoumis,
  reinitialiserBrouillonDevis,
} = trancheDevis.actions;

export default trancheDevis.reducer;

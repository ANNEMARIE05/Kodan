import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';
import type { Storage } from 'redux-persist';
import reducteurAuthentification from './trancheAuthentification';
import reducteurBackoffice from './trancheBackoffice';
import reducteurDevis from './trancheDevis';
import reducteurNavigation from './trancheNavigation';
import reducteurPanier from './tranchePanier';

const memoireSecours = new Map<string, string>();

const stockageLocalKodan: Storage = {
  getItem(cle: string): Promise<string | null> {
    try {
      return Promise.resolve(window.localStorage.getItem(cle));
    } catch {
      return Promise.resolve(memoireSecours.get(cle) ?? null);
    }
  },
  setItem(cle: string, valeur: string): Promise<void> {
    try {
      window.localStorage.setItem(cle, valeur);
    } catch {
      memoireSecours.set(cle, valeur);
    }
    return Promise.resolve();
  },
  removeItem(cle: string): Promise<void> {
    try {
      window.localStorage.removeItem(cle);
    } catch {
      memoireSecours.delete(cle);
    }
    return Promise.resolve();
  },
};

const reducteurRacine = combineReducers({
  panier: reducteurPanier,
  devis: reducteurDevis,
  navigation: reducteurNavigation,
  authentification: reducteurAuthentification,
  backoffice: reducteurBackoffice,
});

const configurationPersistance = {
  key: 'kodan_groupe_etat_v2',
  version: 2,
  storage: stockageLocalKodan,
  // Les données métier (produits, services, lots, dossiers) proviennent exclusivement de l'API.
  // Seuls le panier en cours, le brouillon de devis et la session client sont conservés localement.
  whitelist: ['panier', 'devis', 'authentification'],
};

const reducteurPersistant = persistReducer(configurationPersistance, reducteurRacine);

export const magasinKodan = configureStore({
  reducer: reducteurPersistant,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistorKodan = persistStore(magasinKodan);

export type EtatRacine = ReturnType<typeof magasinKodan.getState>;
export type DispatchKodan = typeof magasinKodan.dispatch;

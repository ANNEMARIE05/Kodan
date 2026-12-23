import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface UtilisateurKodan {
  id: string;
  nomComplet: string;
  entreprise: string;
  email: string;
  telephone: string;
  dateConnexion: string;
}

export interface EtatAuthentification {
  utilisateur: UtilisateurKodan | null;
  jetonBearer: string | null;
}

const etatInitialAuth: EtatAuthentification = {
  utilisateur: null,
  jetonBearer: null,
};

const trancheAuthentification = createSlice({
  name: 'authentification',
  initialState: etatInitialAuth,
  reducers: {
    connecterUtilisateur(
      etat,
      action: PayloadAction<{ utilisateur: UtilisateurKodan; jetonBearer: string }>
    ) {
      etat.utilisateur = action.payload.utilisateur;
      etat.jetonBearer = action.payload.jetonBearer;
    },
    mettreAJourUtilisateur(etat, action: PayloadAction<UtilisateurKodan>) {
      etat.utilisateur = action.payload;
    },
    deconnecterUtilisateur(etat) {
      etat.utilisateur = null;
      etat.jetonBearer = null;
    },
  },
});

export const {
  connecterUtilisateur,
  mettreAJourUtilisateur,
  deconnecterUtilisateur,
} = trancheAuthentification.actions;

export default trancheAuthentification.reducer;

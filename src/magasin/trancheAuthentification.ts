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
}

const etatInitialAuth: EtatAuthentification = {
  utilisateur: null,
};

const trancheAuthentification = createSlice({
  name: 'authentification',
  initialState: etatInitialAuth,
  reducers: {
    connecterUtilisateur(etat, action: PayloadAction<UtilisateurKodan>) {
      etat.utilisateur = action.payload;
    },
    deconnecterUtilisateur(etat) {
      etat.utilisateur = null;
    },
  },
});

export const { connecterUtilisateur, deconnecterUtilisateur } =
  trancheAuthentification.actions;

export default trancheAuthentification.reducer;

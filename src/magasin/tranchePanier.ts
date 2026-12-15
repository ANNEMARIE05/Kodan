import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  CommandeClient,
  DeviseActive,
  LignePanier,
  ProduitCatalogue,
} from '../modeles/kodan.types';

export interface EtatPanier {
  lignes: LignePanier[];
  devise: DeviseActive;
  historiqueCommandes: CommandeClient[];
  tiroirOuvert: boolean;
  derniereCommandeId: string | null;
}

const etatInitialPanier: EtatPanier = {
  lignes: [],
  devise: 'XOF',
  historiqueCommandes: [],
  tiroirOuvert: false,
  derniereCommandeId: null,
};

const tranchePanier = createSlice({
  name: 'panier',
  initialState: etatInitialPanier,
  reducers: {
    ajouterAuPanier(
      etat,
      action: PayloadAction<{ produit: ProduitCatalogue; quantite?: number }>
    ) {
      const { produit, quantite = 1 } = action.payload;
      const existant = etat.lignes.find((l) => l.produit.id === produit.id);
      if (existant) {
        existant.quantite += quantite;
      } else {
        etat.lignes.push({ produit, quantite });
      }
    },
    modifierQuantite(
      etat,
      action: PayloadAction<{ produitId: string; quantite: number }>
    ) {
      const { produitId, quantite } = action.payload;
      if (quantite <= 0) {
        etat.lignes = etat.lignes.filter((l) => l.produit.id !== produitId);
        return;
      }
      const ligne = etat.lignes.find((l) => l.produit.id === produitId);
      if (ligne) {
        ligne.quantite = quantite;
      }
    },
    retirerDuPanier(etat, action: PayloadAction<string>) {
      etat.lignes = etat.lignes.filter((l) => l.produit.id !== action.payload);
    },
    viderPanier(etat) {
      etat.lignes = [];
    },
    changerDevise(etat, action: PayloadAction<DeviseActive>) {
      etat.devise = action.payload;
    },
    basculerTiroirPanier(etat, action: PayloadAction<boolean>) {
      etat.tiroirOuvert = action.payload;
    },
    enregistrerCommande(etat, action: PayloadAction<CommandeClient>) {
      etat.historiqueCommandes.unshift(action.payload);
      etat.derniereCommandeId = action.payload.id;
      etat.lignes = [];
    },
  },
});

export const {
  ajouterAuPanier,
  modifierQuantite,
  retirerDuPanier,
  viderPanier,
  changerDevise,
  basculerTiroirPanier,
  enregistrerCommande,
} = tranchePanier.actions;

export default tranchePanier.reducer;

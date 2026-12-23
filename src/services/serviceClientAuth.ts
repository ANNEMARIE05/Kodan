import axios from 'axios';
import type {
  CommandeClient,
  DemandeDevisEnregistree,
  MessageContact,
  ReservationVilla,
} from '../modeles/kodan.types';
import { obtenirUrlApiBase } from './clientApi';

export interface ProfilClientApi {
  id: string;
  nomComplet: string;
  entreprise: string;
  email: string;
  telephone: string;
  dateCreation: string;
}

export interface ReponseAuthClient {
  token: string;
  client: ProfilClientApi;
}

export interface HistoriqueClientApi {
  commandes: CommandeClient[];
  devis: DemandeDevisEnregistree[];
  reservationsVillas: ReservationVilla[];
  messagesContact: MessageContact[];
}

function creerClientHttp(token?: string) {
  return axios.create({
    baseURL: `${obtenirUrlApiBase()}/api/clients`,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      'X-Client-Application': 'KODAN-Espace-Client',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

export const serviceClientAuth = {
  async inscrire(donnees: {
    nomComplet: string;
    entreprise?: string;
    email: string;
    telephone?: string;
    motDePasse: string;
  }): Promise<ReponseAuthClient> {
    const res = await creerClientHttp().post<ReponseAuthClient>('/inscription', donnees);
    return res.data;
  },

  async connecter(donnees: {
    email: string;
    motDePasse: string;
  }): Promise<ReponseAuthClient> {
    const res = await creerClientHttp().post<ReponseAuthClient>('/connexion', donnees);
    return res.data;
  },

  async recupererProfil(token: string): Promise<ProfilClientApi> {
    const res = await creerClientHttp(token).get<{ client: ProfilClientApi }>('/moi');
    return res.data.client;
  },

  async mettreAJourProfil(
    token: string,
    donnees: {
      nomComplet?: string;
      entreprise?: string;
      telephone?: string;
    }
  ): Promise<ProfilClientApi> {
    const res = await creerClientHttp(token).put<{ client: ProfilClientApi }>(
      '/moi',
      donnees
    );
    return res.data.client;
  },

  async recupererHistorique(token: string): Promise<HistoriqueClientApi> {
    const res = await creerClientHttp(token).get<HistoriqueClientApi>('/moi/historique');
    return res.data;
  },
};

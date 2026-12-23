import axios from 'axios';
import type {
  CommandeClient,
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
import { obtenirUrlApiBackend } from './securiteBackoffice';

export interface ReponseDashboardAdmin {
  produits: ProduitCatalogue[];
  services: ServiceKodan[];
  lotsVillas: LotVillaDuplex[];
  commandes: CommandeClient[];
  devis: DemandeDevisEnregistree[];
  reservationsVillas: ReservationVilla[];
  messagesContact: MessageContact[];
  parametresSite: ParametresSiteKodan;
}

function creerClientAdmin(token: string) {
  const base = obtenirUrlApiBackend();
  return axios.create({
    baseURL: `${base}/api/admin`,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'X-Client-Application': 'KODAN-Backoffice',
    },
  });
}

export const serviceAdminApi = {
  async recupererDashboard(token: string): Promise<ReponseDashboardAdmin> {
    const res = await creerClientAdmin(token).get<ReponseDashboardAdmin>('/dashboard');
    return res.data;
  },

  // Produits
  async creerProduit(token: string, produit: ProduitCatalogue): Promise<ProduitCatalogue> {
    const res = await creerClientAdmin(token).post<ProduitCatalogue>('/produits', produit);
    return res.data;
  },
  async modifierProduit(token: string, produit: ProduitCatalogue): Promise<ProduitCatalogue> {
    const res = await creerClientAdmin(token).put<ProduitCatalogue>(
      `/produits/${encodeURIComponent(produit.id)}`,
      produit
    );
    return res.data;
  },
  async supprimerProduit(token: string, id: string): Promise<void> {
    await creerClientAdmin(token).delete(`/produits/${encodeURIComponent(id)}`);
  },

  // Services
  async creerService(token: string, service: ServiceKodan): Promise<ServiceKodan> {
    const res = await creerClientAdmin(token).post<ServiceKodan>('/services', service);
    return res.data;
  },
  async modifierService(token: string, service: ServiceKodan): Promise<ServiceKodan> {
    const res = await creerClientAdmin(token).put<ServiceKodan>(
      `/services/${encodeURIComponent(service.id)}`,
      service
    );
    return res.data;
  },
  async supprimerService(token: string, id: string): Promise<void> {
    await creerClientAdmin(token).delete(`/services/${encodeURIComponent(id)}`);
  },

  // Commandes
  async creerCommande(token: string, commande: CommandeClient): Promise<CommandeClient> {
    const res = await creerClientAdmin(token).post<CommandeClient>('/commandes', commande);
    return res.data;
  },
  async modifierCommande(token: string, commande: CommandeClient): Promise<CommandeClient> {
    const res = await creerClientAdmin(token).put<CommandeClient>(
      `/commandes/${encodeURIComponent(commande.id)}`,
      commande
    );
    return res.data;
  },
  async changerStatutCommande(
    token: string,
    id: string,
    statut: StatutCommande
  ): Promise<CommandeClient> {
    const res = await creerClientAdmin(token).patch<CommandeClient>(
      `/commandes/${encodeURIComponent(id)}/statut`,
      { statut }
    );
    return res.data;
  },
  async supprimerCommande(token: string, id: string): Promise<void> {
    await creerClientAdmin(token).delete(`/commandes/${encodeURIComponent(id)}`);
  },

  // Devis
  async creerDevis(
    token: string,
    devis: DemandeDevisEnregistree
  ): Promise<DemandeDevisEnregistree> {
    const res = await creerClientAdmin(token).post<DemandeDevisEnregistree>('/devis', devis);
    return res.data;
  },
  async modifierDevis(
    token: string,
    devis: DemandeDevisEnregistree
  ): Promise<DemandeDevisEnregistree> {
    const res = await creerClientAdmin(token).put<DemandeDevisEnregistree>(
      `/devis/${encodeURIComponent(devis.id)}`,
      devis
    );
    return res.data;
  },
  async changerStatutDevis(
    token: string,
    id: string,
    statut: StatutDevis
  ): Promise<DemandeDevisEnregistree> {
    const res = await creerClientAdmin(token).patch<DemandeDevisEnregistree>(
      `/devis/${encodeURIComponent(id)}/statut`,
      { statut }
    );
    return res.data;
  },
  async supprimerDevis(token: string, id: string): Promise<void> {
    await creerClientAdmin(token).delete(`/devis/${encodeURIComponent(id)}`);
  },

  // Lots Villas
  async creerLotVilla(token: string, lot: LotVillaDuplex): Promise<LotVillaDuplex> {
    const res = await creerClientAdmin(token).post<LotVillaDuplex>('/villas/lots', lot);
    return res.data;
  },
  async modifierLotVilla(token: string, lot: LotVillaDuplex): Promise<LotVillaDuplex> {
    const res = await creerClientAdmin(token).put<LotVillaDuplex>(
      `/villas/lots/${encodeURIComponent(lot.id)}`,
      lot
    );
    return res.data;
  },
  async supprimerLotVilla(token: string, id: string): Promise<void> {
    await creerClientAdmin(token).delete(`/villas/lots/${encodeURIComponent(id)}`);
  },

  // Réservations Villas
  async creerReservationVilla(
    token: string,
    reservation: ReservationVilla
  ): Promise<ReservationVilla> {
    const res = await creerClientAdmin(token).post<ReservationVilla>(
      '/villas/reservations',
      reservation
    );
    return res.data;
  },
  async modifierReservationVilla(
    token: string,
    reservation: ReservationVilla
  ): Promise<ReservationVilla> {
    const res = await creerClientAdmin(token).put<ReservationVilla>(
      `/villas/reservations/${encodeURIComponent(reservation.id)}`,
      reservation
    );
    return res.data;
  },
  async changerStatutReservationVilla(
    token: string,
    id: string,
    statut: StatutReservationVilla
  ): Promise<ReservationVilla> {
    const res = await creerClientAdmin(token).patch<ReservationVilla>(
      `/villas/reservations/${encodeURIComponent(id)}/statut`,
      { statut }
    );
    return res.data;
  },
  async supprimerReservationVilla(token: string, id: string): Promise<void> {
    await creerClientAdmin(token).delete(
      `/villas/reservations/${encodeURIComponent(id)}`
    );
  },

  // Messages Contact
  async creerMessage(token: string, message: MessageContact): Promise<MessageContact> {
    const res = await creerClientAdmin(token).post<MessageContact>('/messages', message);
    return res.data;
  },
  async modifierMessage(token: string, message: MessageContact): Promise<MessageContact> {
    const res = await creerClientAdmin(token).put<MessageContact>(
      `/messages/${encodeURIComponent(message.id)}`,
      message
    );
    return res.data;
  },
  async changerStatutMessage(
    token: string,
    id: string,
    statut: StatutMessageContact
  ): Promise<MessageContact> {
    const res = await creerClientAdmin(token).patch<MessageContact>(
      `/messages/${encodeURIComponent(id)}/statut`,
      { statut }
    );
    return res.data;
  },
  async supprimerMessage(token: string, id: string): Promise<void> {
    await creerClientAdmin(token).delete(`/messages/${encodeURIComponent(id)}`);
  },

  // Paramètres du site
  async sauvegarderParametres(
    token: string,
    parametres: Partial<ParametresSiteKodan>
  ): Promise<ParametresSiteKodan> {
    const res = await creerClientAdmin(token).put<ParametresSiteKodan>(
      '/parametres',
      parametres
    );
    return res.data;
  },
};

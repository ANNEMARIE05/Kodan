import type {
  CommandeClient,
  ContenuEditorialKodan,
  CoordonneesClient,
  DemandeDevisEnregistree,
  IdentifiantPole,
  LignePanier,
  LotVillaDuplex,
  MessageContact,
  ParametresDevis,
  ParametresSiteKodan,
  PoleActivite,
  ProduitCatalogue,
  ReservationVilla,
  ServiceKodan,
} from '../modeles/kodan.types';
import { clientApiKodan } from './clientApi';

export interface DonneesReservationVillaPayload {
  lotId: string;
  lotNom: string;
  objectif: string;
  nomComplet: string;
  telephone: string;
  email: string;
  message?: string;
}

export interface DonneesMessageContactPayload {
  nom: string;
  telephone: string;
  email?: string;
  besoin: string;
  message?: string;
}

/**
 * Interface de contrat métier (Principe d'Inversion de Dépendance - SOLID).
 * Toutes les lectures et écritures métier passent exclusivement par l'API REST backend.
 */
export interface IServiceKodan {
  recupererPoles(): Promise<PoleActivite[]>;
  recupererContenuEditorial(): Promise<ContenuEditorialKodan>;
  recupererServices(pole?: IdentifiantPole | 'tous'): Promise<ServiceKodan[]>;
  recupererCatalogue(pole?: IdentifiantPole | 'tous'): Promise<ProduitCatalogue[]>;
  recupererLotsVillas(): Promise<LotVillaDuplex[]>;
  recupererParametresSite(): Promise<ParametresSiteKodan>;
  calculerEstimationDevis(
    parametres: ParametresDevis,
    services?: ServiceKodan[]
  ): {
    minXof: number;
    maxXof: number;
  };
  soumettreDemandeDevis(
    parametres: ParametresDevis,
    client: CoordonneesClient
  ): Promise<DemandeDevisEnregistree>;
  validerCommande(
    lignes: LignePanier[],
    client: CoordonneesClient,
    modeLivraison: CommandeClient['modeLivraison']
  ): Promise<CommandeClient>;
  soumettreReservationVilla(
    donnees: DonneesReservationVillaPayload
  ): Promise<ReservationVilla>;
  envoyerMessageContact(
    donnees: DonneesMessageContactPayload
  ): Promise<MessageContact>;
}

/**
 * Calcule une fourchette indicative en temps réel côté interface à partir des services reçus de l'API
 * (le montant officiel est recalculé côté serveur lors de POST /api/kodan/devis).
 */
export function calculerEstimationLocale(
  parametres: ParametresDevis,
  services: ServiceKodan[] = []
): {
  minXof: number;
  maxXof: number;
} {
  const servicesChoisis = services.filter((s) =>
    parametres.servicesIds.includes(s.id)
  );

  let baseXof = servicesChoisis.reduce(
    (somme, service) => somme + service.tarifIndicatifXof,
    0
  );

  if (baseXof === 0) {
    baseXof = Math.max(1, parametres.polesSelectionnes.length) * 850000;
  }

  const coeffEnvergure =
    parametres.envergure === 'industriel'
      ? 2.15
      : parametres.envergure === 'entreprise'
        ? 1.45
        : 1;

  const coeffUrgence =
    parametres.urgence === 'immediat'
      ? 1.25
      : parametres.urgence === 'prioritaire'
        ? 1.12
        : 1;

  const coeffZone =
    parametres.zoneOperation === 'offshore_international'
      ? 1.35
      : parametres.zoneOperation === 'nationale'
        ? 1.1
        : 1;

  const facteurVolume = 1 + Math.min(parametres.surfaceOuEffectif, 500) * 0.0025;
  const facteurDuree = 1 + Math.max(0, parametres.dureeMois - 1) * 0.14;

  const estimationCentrale =
    baseXof * coeffEnvergure * coeffUrgence * coeffZone * facteurVolume * facteurDuree;

  const minXof = Math.round((estimationCentrale * 0.9) / 10000) * 10000;
  const maxXof = Math.round((estimationCentrale * 1.15) / 10000) * 10000;

  return { minXof, maxXof };
}

class ServiceKodanAxios implements IServiceKodan {
  async recupererPoles(): Promise<PoleActivite[]> {
    const reponse = await clientApiKodan.get<PoleActivite[]>('/poles');
    return reponse.data;
  }

  async recupererContenuEditorial(): Promise<ContenuEditorialKodan> {
    const reponse = await clientApiKodan.get<ContenuEditorialKodan>('/contenu');
    return reponse.data;
  }

  async recupererServices(pole: IdentifiantPole | 'tous' = 'tous'): Promise<ServiceKodan[]> {
    const reponse = await clientApiKodan.get<ServiceKodan[]>('/services', {
      params: { pole },
    });
    return reponse.data;
  }

  async recupererCatalogue(
    pole: IdentifiantPole | 'tous' = 'tous'
  ): Promise<ProduitCatalogue[]> {
    const reponse = await clientApiKodan.get<ProduitCatalogue[]>('/catalogue', {
      params: { pole },
    });
    return reponse.data;
  }

  async recupererLotsVillas(): Promise<LotVillaDuplex[]> {
    const reponse = await clientApiKodan.get<LotVillaDuplex[]>('/villas/lots');
    return reponse.data;
  }

  async recupererParametresSite(): Promise<ParametresSiteKodan> {
    const reponse = await clientApiKodan.get<ParametresSiteKodan>('/parametres');
    return reponse.data;
  }

  calculerEstimationDevis(parametres: ParametresDevis, services: ServiceKodan[] = []) {
    return calculerEstimationLocale(parametres, services);
  }

  async soumettreDemandeDevis(
    parametres: ParametresDevis,
    client: CoordonneesClient
  ): Promise<DemandeDevisEnregistree> {
    const reponse = await clientApiKodan.post<DemandeDevisEnregistree>('/devis', {
      parametres,
      client,
    });
    return reponse.data;
  }

  async validerCommande(
    lignes: LignePanier[],
    client: CoordonneesClient,
    modeLivraison: CommandeClient['modeLivraison']
  ): Promise<CommandeClient> {
    const reponse = await clientApiKodan.post<CommandeClient>('/commandes', {
      lignes,
      client,
      modeLivraison,
    });
    return reponse.data;
  }

  async soumettreReservationVilla(
    donnees: DonneesReservationVillaPayload
  ): Promise<ReservationVilla> {
    const reponse = await clientApiKodan.post<ReservationVilla>(
      '/villas/reservations',
      donnees
    );
    return reponse.data;
  }

  async envoyerMessageContact(
    donnees: DonneesMessageContactPayload
  ): Promise<MessageContact> {
    const reponse = await clientApiKodan.post<MessageContact>('/messages', donnees);
    return reponse.data;
  }
}

export const serviceKodan: IServiceKodan = new ServiceKodanAxios();

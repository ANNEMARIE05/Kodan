import type { AxiosAdapter, AxiosResponse } from 'axios';
import {
  POLES_ACTIVITE,
  PRODUITS_CATALOGUE,
  SERVICES_KODAN,
} from '../donnees/donneesKodan';
import type {
  CommandeClient,
  CoordonneesClient,
  DemandeDevisEnregistree,
  IdentifiantPole,
  LignePanier,
  ParametresDevis,
  PoleActivite,
  ProduitCatalogue,
  ServiceKodan,
} from '../modeles/kodan.types';
import { clientApiKodan } from './clientApi';

/**
 * Interface de contrat métier (Principe d'Inversion de Dépendance - SOLID)
 */
export interface IServiceKodan {
  recupererPoles(): Promise<PoleActivite[]>;
  recupererServices(pole?: IdentifiantPole | 'tous'): Promise<ServiceKodan[]>;
  recupererCatalogue(pole?: IdentifiantPole | 'tous'): Promise<ProduitCatalogue[]>;
  calculerEstimationDevis(parametres: ParametresDevis): {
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
}

const delaiSimule = (ms: number) =>
  new Promise((resoudre) => {
    window.setTimeout(resoudre, ms);
  });

/**
 * Adaptateur Axios local permettant d'exécuter de véritables flux Axios (requête, intercepteurs,
 * statut HTTP, réponse typée) sans nécessiter de backend actif.
 */
const adaptateurLocalKodan: AxiosAdapter = async (config) => {
  await delaiSimule(240);

  const construireReponse = <T,>(donnees: T, status = 200): AxiosResponse<T> => ({
    data: donnees,
    status,
    statusText: status === 201 ? 'Created' : 'OK',
    headers: { 'content-type': 'application/json' },
    config,
  });

  const url = config.url ?? '';

  if (config.method === 'get' && url === '/poles') {
    return construireReponse(POLES_ACTIVITE);
  }

  if (config.method === 'get' && url.startsWith('/services')) {
    const pole = config.params?.pole as IdentifiantPole | 'tous' | undefined;
    const resultats =
      !pole || pole === 'tous'
        ? SERVICES_KODAN
        : SERVICES_KODAN.filter((s) => s.pole === pole);
    return construireReponse(resultats);
  }

  if (config.method === 'get' && url.startsWith('/catalogue')) {
    const pole = config.params?.pole as IdentifiantPole | 'tous' | undefined;
    const resultats =
      !pole || pole === 'tous'
        ? PRODUITS_CATALOGUE
        : PRODUITS_CATALOGUE.filter((p) => p.pole === pole);
    return construireReponse(resultats);
  }

  if (config.method === 'post' && url === '/devis') {
    const corps = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    const estimation = calculerEstimationLocale(corps.parametres);
    const numeroAleatoire = Math.floor(1000 + Math.random() * 9000);
    const dossierDevis: DemandeDevisEnregistree = {
      id: `devis-${Date.now()}`,
      reference: `KDV-2026-${numeroAleatoire}`,
      dateSoumission: new Date().toISOString(),
      statut: 'Étude en cours',
      parametres: corps.parametres,
      estimationMinXof: estimation.minXof,
      estimationMaxXof: estimation.maxXof,
      client: corps.client,
    };
    return construireReponse(dossierDevis, 201);
  }

  if (config.method === 'post' && url === '/commandes') {
    const corps = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    const lignes: LignePanier[] = corps.lignes ?? [];
    const sousTotalXof = lignes.reduce(
      (acc, ligne) => acc + ligne.produit.prixXof * ligne.quantite,
      0
    );
    const tvaXof = Math.round(sousTotalXof * 0.18);
    const totalTtcXof = sousTotalXof + tvaXof;
    const numeroAleatoire = Math.floor(10000 + Math.random() * 89999);
    const commande: CommandeClient = {
      id: `cmd-${Date.now()}`,
      reference: `KCM-2026-${numeroAleatoire}`,
      dateCreation: new Date().toISOString(),
      statut: 'Confirmée',
      lignes,
      sousTotalXof,
      tvaXof,
      totalTtcXof,
      client: corps.client,
      modeLivraison: corps.modeLivraison,
    };
    return construireReponse(commande, 201);
  }

  return construireReponse({ message: 'Ressource introuvable' }, 404);
};

clientApiKodan.defaults.adapter = adaptateurLocalKodan;

export function calculerEstimationLocale(parametres: ParametresDevis): {
  minXof: number;
  maxXof: number;
} {
  const servicesChoisis = SERVICES_KODAN.filter((s) =>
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

  calculerEstimationDevis(parametres: ParametresDevis) {
    return calculerEstimationLocale(parametres);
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
}

export const serviceKodan: IServiceKodan = new ServiceKodanAxios();

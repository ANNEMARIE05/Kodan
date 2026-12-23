import axios, { type AxiosInstance } from 'axios';

/**
 * URL de base du serveur backend REST KODAN (configurée via VITE_API_URL).
 */
export function obtenirUrlApiBase(): string {
  const brut = import.meta.env.VITE_API_URL;
  if (typeof brut !== 'string') return '';
  return brut.trim().replace(/\/+$/, '');
}

let jetonClientCourant: string | null = null;

/** Synchronise le jeton Bearer du client connecté pour lier ses commandes/devis/messages à son compte. */
export function definirJetonClientApi(jeton: string | null): void {
  jetonClientCourant = jeton;
}

export function obtenirJetonClientApi(): string | null {
  return jetonClientCourant;
}

/**
 * Instance Axios centralisée pour les endpoints publics /api/kodan/*.
 * Toutes les données transitent exclusivement par le backend REST.
 */
export const clientApiKodan: AxiosInstance = axios.create({
  baseURL: `${obtenirUrlApiBase()}/api/kodan`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Application': 'KODAN-Portail-Web',
  },
});

clientApiKodan.interceptors.request.use((configuration) => {
  configuration.headers.set('X-Horodatage-Requete', new Date().toISOString());
  if (jetonClientCourant) {
    configuration.headers.set('Authorization', `Bearer ${jetonClientCourant}`);
  }
  return configuration;
});

clientApiKodan.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => Promise.reject(erreur)
);

/** Extrait un message lisible depuis une erreur Axios ou générique. */
export function extraireMessageErreurApi(
  erreur: unknown,
  messageParDefaut = 'Impossible de joindre le serveur API KODAN.'
): string {
  if (axios.isAxiosError(erreur)) {
    const msgServeur = erreur.response?.data?.message;
    if (typeof msgServeur === 'string' && msgServeur.trim()) {
      return msgServeur;
    }
    if (erreur.code === 'ECONNABORTED') {
      return 'Le serveur API met trop de temps à répondre.';
    }
    if (!erreur.response) {
      return 'Serveur API KODAN injoignable. Vérifiez que le backend est démarré.';
    }
  }
  if (erreur instanceof Error && erreur.message.trim()) {
    return erreur.message;
  }
  return messageParDefaut;
}

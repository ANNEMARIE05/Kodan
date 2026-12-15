import axios, { type AxiosInstance } from 'axios';

/**
 * Instance Axios centralisée de l'application KODAN (principe de responsabilité unique).
 * Prête à basculer vers un serveur REST en production tout en fonctionnant avec un adaptateur local
 * déterministe sans dépendance backend pour cette version interactive.
 */
export const clientApiKodan: AxiosInstance = axios.create({
  baseURL: '/api/kodan',
  timeout: 6000,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Application': 'KODAN-Portail-Web',
  },
});

clientApiKodan.interceptors.request.use((configuration) => {
  configuration.headers.set('X-Horodatage-Requete', new Date().toISOString());
  return configuration;
});

clientApiKodan.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => Promise.reject(erreur)
);

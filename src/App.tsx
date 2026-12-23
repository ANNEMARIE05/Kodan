import { useCallback, useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { BarreNavigation } from './composants/BarreNavigation';
import { BoutonWhatsAppFlottant } from './composants/BoutonWhatsAppFlottant';
import { PiedDePage } from './composants/PiedDePage';
import { RideauTransitionGsap } from './composants/RideauTransitionGsap';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from './magasin/crochets';
import { magasinKodan, persistorKodan } from './magasin/magasin';
import {
  definirErreurApiPublique,
  hydraterDonneesPubliquesBackend,
} from './magasin/trancheBackoffice';
import {
  deconnecterUtilisateur,
  mettreAJourUtilisateur,
} from './magasin/trancheAuthentification';
import { definirHistoriqueDevis } from './magasin/trancheDevis';
import { definirHistoriqueCommandes } from './magasin/tranchePanier';
import type { PageActive } from './modeles/kodan.types';
import {
  definirJetonClientApi,
  extraireMessageErreurApi,
} from './services/clientApi';
import { serviceClientAuth } from './services/serviceClientAuth';
import { serviceKodan } from './services/serviceKodan';
import { definirNumeroWhatsAppActif } from './services/whatsapp';
import { PageAccueil } from './pages/PageAccueil';
import { PageBackoffice } from './pages/PageBackoffice';
import { PageCatalogue } from './pages/PageCatalogue';
import { PageConnexion } from './pages/PageConnexion';
import { PageContact } from './pages/PageContact';
import { PageDetailProduit } from './pages/PageDetailProduit';
import { PageDetailService } from './pages/PageDetailService';
import { PageDevis } from './pages/PageDevis';
import { PageExpertises } from './pages/PageExpertises';
import { PageGroupe } from './pages/PageGroupe';
import { PagePanier } from './pages/PagePanier';
import { PagePromoVillas } from './pages/PagePromoVillas';

const CHEMIN_BACKOFFICE = '/backoffice-kodan';

function detecterRouteBackoffice(): boolean {
  if (typeof window === 'undefined') return false;
  const chemin = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase().replace(/\/+$/, '');
  const params = new URLSearchParams(window.location.search);
  return (
    chemin === CHEMIN_BACKOFFICE ||
    chemin.startsWith(`${CHEMIN_BACKOFFICE}/`) ||
    hash === `#${CHEMIN_BACKOFFICE}` ||
    hash === '#backoffice-kodan' ||
    params.get('acces') === 'backoffice-kodan'
  );
}

interface VueAffichee {
  page: PageActive;
  serviceId: string | null;
  produitId: string | null;
}

function CoquilleApplicationKodan() {
  const dispatch = utiliserDispatchKodan();
  const { pageActive, serviceSelectionneId, produitSelectionneId } =
    utiliserSelecteurKodan((e) => e.navigation);
  const servicesActifs = utiliserSelecteurKodan((e) => e.backoffice.services);
  const produitsActifs = utiliserSelecteurKodan((e) => e.backoffice.produits);
  const erreurApiPublique = utiliserSelecteurKodan(
    (e) => e.backoffice.erreurApiPublique
  );
  const jetonClient = utiliserSelecteurKodan(
    (e) => e.authentification.jetonBearer
  );

  // Hydratation initiale des données publiques exclusivement depuis le backend REST
  useEffect(() => {
    let actif = true;
    Promise.all([
      serviceKodan.recupererServices('tous'),
      serviceKodan.recupererCatalogue('tous'),
      serviceKodan.recupererLotsVillas(),
      serviceKodan.recupererParametresSite(),
      serviceKodan.recupererContenuEditorial(),
    ])
      .then(
        ([
          services,
          produits,
          lotsVillas,
          parametresSite,
          contenuEditorial,
        ]) => {
          if (!actif) return;
          definirNumeroWhatsAppActif(parametresSite.whatsappNumero);
          dispatch(
            hydraterDonneesPubliquesBackend({
              services,
              produits,
              lotsVillas,
              parametresSite,
              contenuEditorial,
            })
          );
        }
      )
      .catch((err) => {
        if (!actif) return;
        dispatch(definirErreurApiPublique(extraireMessageErreurApi(err)));
      });
    return () => {
      actif = false;
    };
  }, [dispatch]);

  // Synchronisation du jeton Bearer client et vérification de la session via l'API
  useEffect(() => {
    definirJetonClientApi(jetonClient);
    if (!jetonClient) return;
    let actif = true;
    Promise.all([
      serviceClientAuth.recupererProfil(jetonClient),
      serviceClientAuth.recupererHistorique(jetonClient),
    ])
      .then(([client, historique]) => {
        if (!actif) return;
        dispatch(
          mettreAJourUtilisateur({
            id: client.id,
            nomComplet: client.nomComplet,
            entreprise: client.entreprise || 'Client KODAN',
            email: client.email,
            telephone: client.telephone,
            dateConnexion: client.dateCreation,
          })
        );
        dispatch(definirHistoriqueCommandes(historique.commandes));
        dispatch(definirHistoriqueDevis(historique.devis));
      })
      .catch(() => {
        if (!actif) return;
        definirJetonClientApi(null);
        dispatch(deconnecterUtilisateur());
        dispatch(definirHistoriqueCommandes([]));
        dispatch(definirHistoriqueDevis([]));
      });
    return () => {
      actif = false;
    };
  }, [jetonClient, dispatch]);

  const [estDansBackoffice, definirEstDansBackoffice] = useState<boolean>(() =>
    detecterRouteBackoffice()
  );

  const ouvrirBackoffice = useCallback(() => {
    try {
      window.history.pushState({}, '', CHEMIN_BACKOFFICE);
    } catch {
      window.location.hash = CHEMIN_BACKOFFICE;
    }
    definirEstDansBackoffice(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const synchroniserRoute = () => {
      definirEstDansBackoffice(detecterRouteBackoffice());
    };
    const gererRaccourciClavier = (evenement: KeyboardEvent) => {
      if (
        (evenement.ctrlKey || evenement.metaKey) &&
        evenement.shiftKey &&
        evenement.key.toLowerCase() === 'k'
      ) {
        const cible = evenement.target as HTMLElement | null;
        const estChampSaisie =
          cible?.tagName === 'INPUT' ||
          cible?.tagName === 'TEXTAREA' ||
          cible?.isContentEditable;
        if (estChampSaisie) return;

        evenement.preventDefault();
        ouvrirBackoffice();
      }
    };
    window.addEventListener('popstate', synchroniserRoute);
    window.addEventListener('hashchange', synchroniserRoute);
    window.addEventListener('keydown', gererRaccourciClavier);
    return () => {
      window.removeEventListener('popstate', synchroniserRoute);
      window.removeEventListener('hashchange', synchroniserRoute);
      window.removeEventListener('keydown', gererRaccourciClavier);
    };
  }, [ouvrirBackoffice]);

  const quitterBackoffice = useCallback(() => {
    try {
      window.history.pushState({}, '', '/');
    } catch {
      window.location.hash = '';
    }
    definirEstDansBackoffice(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const [vueAffichee, definirVueAffichee] = useState<VueAffichee>({
    page: pageActive,
    serviceId: serviceSelectionneId,
    produitId: produitSelectionneId,
  });

  const cleRoute = `${pageActive}::${serviceSelectionneId ?? ''}::${produitSelectionneId ?? ''}`;

  // Carreaux mosaïque vers les pages détaillées, le panier, la promo 12 villas et le catalogue
  const modeRideau =
    pageActive === 'detail-service' ||
    pageActive === 'detail-produit' ||
    pageActive === 'promo-villas' ||
    pageActive === 'panier' ||
    pageActive === 'catalogue'
      ? 'carreaux'
      : 'barres';

  const basculerVueSousRideau = useCallback(() => {
    definirVueAffichee({
      page: pageActive,
      serviceId: serviceSelectionneId,
      produitId: produitSelectionneId,
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pageActive, serviceSelectionneId, produitSelectionneId]);

  if (estDansBackoffice) {
    return <PageBackoffice surQuitterSitePublic={quitterBackoffice} />;
  }

  const serviceActif = vueAffichee.serviceId
    ? servicesActifs.find((s) => s.id === vueAffichee.serviceId) ?? null
    : null;

  const produitActif = vueAffichee.produitId
    ? produitsActifs.find((p) => p.id === vueAffichee.produitId) ?? null
    : null;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#f7f5ef] text-[#17231f]">
      <BarreNavigation />

      {erreurApiPublique && (
        <div
          role="alert"
          className="border-b border-[#DC2626]/25 bg-[#DC2626]/10 px-4 py-2 text-center text-xs font-medium text-[#991B1B]"
        >
          {erreurApiPublique}
        </div>
      )}

      <main className="flex-1">
        {vueAffichee.page === 'accueil' && <PageAccueil />}
        {vueAffichee.page === 'expertises' && <PageExpertises />}
        {vueAffichee.page === 'catalogue' && <PageCatalogue />}
        {vueAffichee.page === 'devis' && <PageDevis />}
        {vueAffichee.page === 'groupe' && <PageGroupe />}
        {vueAffichee.page === 'contact' && <PageContact />}
        {vueAffichee.page === 'promo-villas' && <PagePromoVillas />}
        {vueAffichee.page === 'panier' && <PagePanier />}
        {vueAffichee.page === 'connexion' && <PageConnexion />}
        {vueAffichee.page === 'detail-service' &&
          (serviceActif ? (
            <PageDetailService service={serviceActif} />
          ) : (
            <PageExpertises />
          ))}
        {vueAffichee.page === 'detail-produit' &&
          (produitActif ? (
            <PageDetailProduit produit={produitActif} />
          ) : (
            <PageCatalogue />
          ))}
      </main>

      <PiedDePage surOuvrirBackoffice={ouvrirBackoffice} />

      <BoutonWhatsAppFlottant />

      <RideauTransitionGsap
        cleRoute={cleRoute}
        mode={modeRideau}
        auMilieuTransition={basculerVueSousRideau}
      />
    </div>
  );
}

export default function App() {
  return (
    <Provider store={magasinKodan}>
      <PersistGate loading={null} persistor={persistorKodan}>
        <CoquilleApplicationKodan />
      </PersistGate>
    </Provider>
  );
}

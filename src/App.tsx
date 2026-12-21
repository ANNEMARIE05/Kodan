import { useCallback, useState } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { BarreNavigation } from './composants/BarreNavigation';
import { PiedDePage } from './composants/PiedDePage';
import { RideauTransitionGsap } from './composants/RideauTransitionGsap';
import { TiroirPanier } from './composants/TiroirPanier';
import { PRODUITS_CATALOGUE, SERVICES_KODAN } from './donnees/donneesKodan';
import { utiliserSelecteurKodan } from './magasin/crochets';
import { magasinKodan, persistorKodan } from './magasin/magasin';
import type { PageActive } from './modeles/kodan.types';
import { PageAccueil } from './pages/PageAccueil';
import { PageCatalogue } from './pages/PageCatalogue';
import { PageConnexion } from './pages/PageConnexion';
import { PageDetailProduit } from './pages/PageDetailProduit';
import { PageDetailService } from './pages/PageDetailService';
import { PageDevis } from './pages/PageDevis';
import { PageExpertises } from './pages/PageExpertises';
import { PageGroupe } from './pages/PageGroupe';

interface VueAffichee {
  page: PageActive;
  serviceId: string | null;
  produitId: string | null;
}

function CoquilleApplicationKodan() {
  const { pageActive, serviceSelectionneId, produitSelectionneId } =
    utiliserSelecteurKodan((e) => e.navigation);

  const [vueAffichee, definirVueAffichee] = useState<VueAffichee>({
    page: pageActive,
    serviceId: serviceSelectionneId,
    produitId: produitSelectionneId,
  });

  const cleRoute = `${pageActive}::${serviceSelectionneId ?? ''}::${produitSelectionneId ?? ''}`;

  // Carreaux mosaïque vers les pages détaillées et le catalogue, barres verticales pour les autres pages
  const modeRideau =
    pageActive === 'detail-service' ||
    pageActive === 'detail-produit' ||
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

  const serviceActif = vueAffichee.serviceId
    ? SERVICES_KODAN.find((s) => s.id === vueAffichee.serviceId) ?? null
    : null;

  const produitActif = vueAffichee.produitId
    ? PRODUITS_CATALOGUE.find((p) => p.id === vueAffichee.produitId) ?? null
    : null;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#F4F1EA] text-[#141715]">
      <BarreNavigation />

      <main className="flex-1">
        {vueAffichee.page === 'accueil' && <PageAccueil />}
        {vueAffichee.page === 'expertises' && <PageExpertises />}
        {vueAffichee.page === 'catalogue' && <PageCatalogue />}
        {vueAffichee.page === 'devis' && <PageDevis />}
        {vueAffichee.page === 'groupe' && <PageGroupe />}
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

      <PiedDePage />

      <RideauTransitionGsap
        cleRoute={cleRoute}
        mode={modeRideau}
        auMilieuTransition={basculerVueSousRideau}
      />

      <TiroirPanier />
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

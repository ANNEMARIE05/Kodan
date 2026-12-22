import { useCallback, useState } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { BarreNavigation } from './composants/BarreNavigation';
import { BoutonWhatsAppFlottant } from './composants/BoutonWhatsAppFlottant';
import { PiedDePage } from './composants/PiedDePage';
import { RideauTransitionGsap } from './composants/RideauTransitionGsap';
import { PRODUITS_CATALOGUE, SERVICES_KODAN } from './donnees/donneesKodan';
import { utiliserSelecteurKodan } from './magasin/crochets';
import { magasinKodan, persistorKodan } from './magasin/magasin';
import type { PageActive } from './modeles/kodan.types';
import { PageAccueil } from './pages/PageAccueil';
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

  const serviceActif = vueAffichee.serviceId
    ? SERVICES_KODAN.find((s) => s.id === vueAffichee.serviceId) ?? null
    : null;

  const produitActif = vueAffichee.produitId
    ? PRODUITS_CATALOGUE.find((p) => p.id === vueAffichee.produitId) ?? null
    : null;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#f7f5ef] text-[#17231f]">
      <BarreNavigation />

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

      <PiedDePage />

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

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, FileText } from 'lucide-react';
import { animerVagueCartesAnimeJs } from '../animations/moteurAnimations';
import { formaterMontant } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import { preremplirDepuisService } from '../magasin/trancheDevis';
import {
  definirFiltrePoleExpertises,
  naviguerVers,
  ouvrirDetailService,
} from '../magasin/trancheNavigation';
import type { IdentifiantPole, ServiceKodan } from '../modeles/kodan.types';
import { serviceKodan } from '../services/serviceKodan';
import { CarteAnimeeGsap } from '../composants/CarteAnimeeGsap';
import { ImageResiliente } from '../composants/ImageResiliente';
import { LucarnePromoVillas } from '../composants/LucarnePromoVillas';

const FILTRES_POLES: { id: IdentifiantPole | 'tous'; libelle: string }[] = [
  { id: 'tous', libelle: 'Tous les pôles' },
  { id: 'securite', libelle: '01. Pôle Sécurité' },
  { id: 'immobilier', libelle: '02. Pôle Immobilier' },
  { id: 'distribution', libelle: '03. Pôle Distribution' },
];

export function PageExpertises() {
  const dispatch = utiliserDispatchKodan();
  const filtreActif = utiliserSelecteurKodan((e) => e.navigation.filtrePoleExpertises);
  const devise = utiliserSelecteurKodan((e) => e.panier.devise);
  const servicesStore = utiliserSelecteurKodan((e) => e.backoffice.services);
  const polesActivite = utiliserSelecteurKodan(
    (e) => e.backoffice.contenuEditorial?.polesActivite ?? []
  );

  const [services, definirServices] = useState<ServiceKodan[]>(servicesStore);
  const [chargement, definirChargement] = useState(false);
  const grilleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let actif = true;
    definirChargement(true);
    serviceKodan
      .recupererServices(filtreActif)
      .then((donnees) => {
        if (!actif) return;
        definirServices(donnees);
        definirChargement(false);
      })
      .catch(() => {
        if (!actif) return;
        const filtres =
          filtreActif === 'tous'
            ? servicesStore
            : servicesStore.filter((s) => s.pole === filtreActif);
        definirServices(filtres);
        definirChargement(false);
      });

    return () => {
      actif = false;
    };
  }, [filtreActif, servicesStore]);

  useEffect(() => {
    if (!chargement && services.length > 0) {
      const anim = animerVagueCartesAnimeJs(grilleRef.current, '[data-carte-service]');
      return () => {
        anim?.revert();
      };
    }
  }, [chargement, services]);

  const poleCourant =
    filtreActif === 'tous'
      ? null
      : polesActivite.find((p) => p.id === filtreActif) ?? null;

  return (
    <div className="bg-[#f7f5ef]">
      {/* En-tête de page */}
      <section className="trame-ingenierie-sombre bg-[#102820] py-10 text-white sm:py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#c5a46d]">
            KODAN — Domaines d’activité stratégiques
          </p>
          <h1 className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Nos pôles d’expertise et protocoles d’intervention
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:mt-4 sm:text-base tracking-[0.01em]">
            Consultez le détail technique de chaque prestation KODAN, ses livrables contractuels et ses délais de déploiement, ou lancez directement un chiffrage personnalisé.
          </p>

          {/* Barre de filtres segmentée */}
          <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-lg bg-white/10 p-1.5 sm:mt-8 sm:inline-flex sm:flex-wrap sm:items-center sm:gap-1 sm:p-1">
            {FILTRES_POLES.map((filtre) => {
              const actif = filtreActif === filtre.id;
              return (
                <button
                  key={filtre.id}
                  type="button"
                  onClick={() => dispatch(definirFiltrePoleExpertises(filtre.id))}
                  className={`min-h-[42px] cursor-pointer rounded-md px-3 py-2 text-center text-xs font-medium transition-colors sm:min-h-0 sm:px-4 sm:whitespace-nowrap sm:shrink-0 ${
                    actif
                      ? 'bg-white text-[#17231f]'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {filtre.libelle}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mise en avant du pôle sélectionné */}
      {poleCourant && (
        <section className="border-b border-[#e8e8e2] bg-white py-10">
          <div className="mx-auto grid max-w-[1320px] items-stretch gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="flex items-center gap-2 text-xs text-[#69736e]">
                <span className="chiffres-tabulaires font-semibold text-[#9a7b45]">
                  {poleCourant.code}
                </span>
                <span aria-hidden="true">·</span>
                <span>{poleCourant.indicateurDetail}</span>
              </div>
              <h2 className="mt-2 text-2xl font-semibold text-[#17231f] sm:text-3xl">
                {poleCourant.numero}. {poleCourant.nom}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#69736e] sm:text-base">
                {poleCourant.description}
              </p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {poleCourant.sousDomaines.map((sd) => (
                  <p key={sd} className="text-xs font-medium text-[#17231f]">
                    — {sd}
                  </p>
                ))}
              </div>
            </div>
            <div className="relative h-60 overflow-hidden rounded-sm border border-[#e8e8e2]/45 lg:col-span-5 lg:h-full">
              <ImageResiliente
                src={poleCourant.imageSecondaire}
                alt={poleCourant.nom}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* Lucarne promotion 12 Villas Duplex lorsque le pôle Immobilier est sélectionné */}
      {filtreActif === 'immobilier' && (
        <LucarnePromoVillas variante="expertises" />
      )}

      {/* Liste des services */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-1 text-xs text-[#69736e] sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
            <span className="chiffres-tabulaires font-medium text-[#17231f]">
              {chargement
                ? 'Chargement des prestations...'
                : `${services.length} prestation${services.length > 1 ? 's' : ''} détaillée${services.length > 1 ? 's' : ''}`}
            </span>
            <span>Touchez une prestation pour consulter sa fiche technique</span>
          </div>

          {chargement ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-sm border border-[#e8e8e2]/45 bg-white"
                />
              ))}
            </div>
          ) : (
            <div
              ref={grilleRef}
              className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {services.map((service) => (
                <CarteAnimeeGsap
                  key={service.id}
                  attributAnimation="data-carte-service"
                  className="flex flex-col justify-between rounded-sm border border-[#e8e8e2]/45 bg-white"
                >
                  <div>
                    <div className="relative h-48 overflow-hidden border-b border-[#e8e8e2]">
                      <ImageResiliente
                        src={service.image}
                        alt={service.titre}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#69736e]">
                        <span>{service.categorie}</span>
                        <span aria-hidden="true">·</span>
                        <span className="chiffres-tabulaires">
                          {service.codeReference}
                        </span>
                      </div>

                      <h3 className="mt-2 text-lg font-semibold leading-snug text-[#17231f]">
                        {service.titre}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#69736e]">
                        {service.resume}
                      </p>

                      <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[#e8e8e2] pt-4 text-xs">
                        <div>
                          <dt className="text-[#69736e]">Déploiement</dt>
                          <dd className="mt-0.5 font-semibold text-[#17231f]">
                            {service.delaiDeploiement}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#69736e]">Base indicative</dt>
                          <dd className="chiffres-tabulaires mt-0.5 font-semibold text-[#9a7b45]">
                            {formaterMontant(service.tarifIndicatifXof, devise)}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-[#e8e8e2] bg-[#f7f5ef]/60 px-6 py-4">
                    <button
                      type="button"
                      onClick={() => dispatch(ouvrirDetailService(service.id))}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#e8e8e2] bg-white px-3 py-2 text-xs font-medium text-[#17231f] whitespace-nowrap transition-colors hover:bg-[#f7f5ef]"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Voir détails</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(
                          preremplirDepuisService({
                            pole: service.pole,
                            serviceId: service.id,
                          })
                        );
                        dispatch(naviguerVers('devis'));
                      }}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#183b32] px-3 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#183b32]"
                    >
                      <span>Devis</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </CarteAnimeeGsap>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

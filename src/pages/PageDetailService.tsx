import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { animerEntreeSectionGsap } from '../animations/moteurAnimations';
import { formaterMontant } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import { preremplirDepuisService } from '../magasin/trancheDevis';
import {
  naviguerVers,
  ouvrirDetailService,
  ouvrirPoleDansExpertises,
  revenirPagePrecedente,
} from '../magasin/trancheNavigation';
import type { ServiceKodan } from '../modeles/kodan.types';
import { CarteAnimeeGsap } from '../composants/CarteAnimeeGsap';
import { ImageResiliente } from '../composants/ImageResiliente';

interface ProprietesPageDetailService {
  service: ServiceKodan;
}

const NOMS_POLES = {
  securite: '01. Pôle Sécurité',
  immobilier: '02. Pôle Immobilier',
  distribution: '03. Pôle Distribution',
} as const;

export function PageDetailService({ service }: ProprietesPageDetailService) {
  const dispatch = utiliserDispatchKodan();
  const devise = utiliserSelecteurKodan((e) => e.panier.devise);
  const servicesStore = utiliserSelecteurKodan((e) => e.backoffice.services);
  const corpsRef = useRef<HTMLElement>(null);

  const autresServicesDuPole = servicesStore
    .filter((s) => s.pole === service.pole && s.id !== service.id)
    .slice(0, 3);

  useEffect(() => {
    const ctx = animerEntreeSectionGsap(corpsRef.current, '[data-bloc-detail]');
    return () => {
      ctx?.revert();
    };
  }, [service.id]);

  const lancerDevis = () => {
    dispatch(preremplirDepuisService({ pole: service.pole, serviceId: service.id }));
    dispatch(naviguerVers('devis'));
  };

  return (
    <div className="bg-[#f7f5ef]">
      {/* En-tête pleine page avec fil d'Ariane et média */}
      <section className="trame-ingenierie-sombre bg-[#102820] py-12 text-white lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {/* Fil d'Ariane et bouton retour */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
            <button
              type="button"
              onClick={() => dispatch(revenirPagePrecedente())}
              className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-200 transition-colors hover:text-[#c5a46d]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Retour</span>
            </button>

            <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <button
                type="button"
                onClick={() => dispatch(naviguerVers('accueil'))}
                className="cursor-pointer hover:text-white"
              >
                Accueil
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => dispatch(ouvrirPoleDansExpertises(service.pole))}
                className="cursor-pointer hover:text-white"
              >
                {NOMS_POLES[service.pole]}
              </button>
              <span aria-hidden="true">/</span>
              <span className="chiffres-tabulaires text-[#c5a46d]">
                {service.codeReference}
              </span>
            </nav>
          </div>

          <div className="mt-8 grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="font-medium text-[#c5a46d]">
                    {NOMS_POLES[service.pole]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{service.categorie}</span>
                  <span aria-hidden="true">·</span>
                  <span className="chiffres-tabulaires">{service.codeReference}</span>
                </div>

                <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {service.titre}
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-200 sm:mt-5 sm:text-base tracking-[0.01em]">
                  {service.descriptionComplete}
                </p>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <button
                  type="button"
                  onClick={lancerDevis}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#c5a46d] px-5 py-3 text-center text-sm font-semibold text-[#102820] transition-colors hover:bg-[#f7f5ef] sm:w-auto sm:px-6 sm:whitespace-nowrap"
                >
                  <span>Demander un devis pour cette prestation</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(ouvrirPoleDansExpertises(service.pole))}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-md border border-[#c5a46d]/35 bg-[#183b32]/70 px-5 py-3 text-sm font-medium text-[#f7f5ef] transition-colors hover:bg-[#f7f5ef] hover:text-[#102820] sm:w-auto sm:whitespace-nowrap"
                >
                  Voir tout le pôle
                </button>
              </div>
            </div>

            <div className="relative h-60 overflow-hidden rounded-sm border border-white/10 sm:h-72 lg:col-span-5 lg:h-full">
              <ImageResiliente
                src={service.image}
                alt={service.titre}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bandeau indicateurs clés de la prestation */}
      <section className="border-b border-[#e8e8e2] bg-white">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 divide-y divide-[#e8e8e2] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          <div className="py-6 sm:pr-6">
            <p className="text-xs text-[#69736e]">Délai de déploiement</p>
            <p className="mt-1 text-lg font-semibold text-[#17231f]">
              {service.delaiDeploiement}
            </p>
          </div>
          <div className="py-6 sm:px-6">
            <p className="text-xs text-[#69736e]">Zone d’intervention</p>
            <p className="mt-1 text-lg font-semibold text-[#17231f]">
              {service.zoneCouverture}
            </p>
          </div>
          <div className="py-6 sm:pl-6">
            <p className="text-xs text-[#69736e]">Base tarifaire indicative</p>
            <p className="chiffres-tabulaires mt-1 text-lg font-semibold text-[#9a7b45]">
              {formaterMontant(service.tarifIndicatifXof, devise)}{' '}
              <span className="font-sans text-xs font-normal text-[#69736e]">
                ({service.uniteTarif})
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Corps technique détaillé */}
      <section ref={corpsRef} className="py-14">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-8 lg:col-span-7">
            <div
              data-bloc-detail
              className="rounded-sm border border-[#e8e8e2]/45 bg-white p-6 sm:p-8"
            >
              <h2 className="text-xl font-semibold text-[#17231f]">
                Livrables & engagements contractuels
              </h2>
              <ul className="mt-5 space-y-3.5">
                {service.livrables.map((livrable) => (
                  <li
                    key={livrable}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#17231f]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                      aria-hidden="true"
                    />
                    <span>{livrable}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              data-bloc-detail
              className="rounded-sm border border-[#e8e8e2]/45 bg-white p-6 sm:p-8"
            >
              <h2 className="text-xl font-semibold text-[#17231f]">
                Protocole d’exécution KODAN
              </h2>
              <ol className="mt-5 divide-y divide-[#e8e8e2] border-t border-b border-[#e8e8e2]">
                {service.protocole.map((etape) => (
                  <li key={etape.numero} className="flex gap-5 py-5">
                    <span className="chiffres-tabulaires text-sm font-semibold text-[#9a7b45]">
                      {etape.numero}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#17231f]">
                        {etape.titre}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#69736e]">
                        {etape.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div
              data-bloc-detail
              className="rounded-sm border border-[#e8e8e2]/45 bg-white p-6 sm:p-8"
            >
              <h2 className="text-lg font-semibold text-[#17231f]">
                Spécifications opérationnelles
              </h2>
              <dl className="mt-4 divide-y divide-[#e8e8e2]">
                {service.specifications.map((spec) => (
                  <div
                    key={spec.libelle}
                    className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 sm:py-3.5"
                  >
                    <dt className="text-xs text-[#69736e] sm:text-sm">{spec.libelle}</dt>
                    <dd className="chiffres-tabulaires font-semibold text-[#17231f] sm:text-right">
                      {spec.valeur}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 border-t border-[#e8e8e2] pt-6">
                <p className="text-xs leading-relaxed text-[#69736e]">
                  Besoin d’adapter ce dispositif à vos contraintes de site ou d’effectifs ? Notre bureau d’études prépare votre chiffrage sous 24 heures.
                </p>
                <button
                  type="button"
                  onClick={lancerDevis}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#183b32] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#183b32]"
                >
                  <span>Configurer mon devis sur mesure</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Autres prestations du même pôle */}
      {autresServicesDuPole.length > 0 && (
        <section className="border-t border-[#e8e8e2] bg-white py-14">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold text-[#17231f]">
              Autres prestations — {NOMS_POLES[service.pole]}
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {autresServicesDuPole.map((autre) => (
                <CarteAnimeeGsap
                  key={autre.id}
                  className="flex flex-col justify-between rounded-sm border border-[#e8e8e2]/45 bg-[#f7f5ef] p-6"
                >
                  <div>
                    <p className="chiffres-tabulaires text-xs text-[#69736e]">
                      {autre.codeReference} · {autre.categorie}
                    </p>
                    <h3 className="mt-2 text-base font-semibold text-[#17231f]">
                      {autre.titre}
                    </h3>
                    <p className="mt-2 text-sm text-[#69736e]">{autre.resume}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch(ouvrirDetailService(autre.id))}
                    className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#17231f] hover:text-[#9a7b45]"
                  >
                    <span>Consulter cette prestation</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </CarteAnimeeGsap>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

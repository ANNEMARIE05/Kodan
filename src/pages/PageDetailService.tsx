import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { animerEntreeSectionGsap } from '../animations/moteurAnimations';
import { formaterMontant, SERVICES_KODAN } from '../donnees/donneesKodan';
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
  const corpsRef = useRef<HTMLElement>(null);

  const autresServicesDuPole = SERVICES_KODAN.filter(
    (s) => s.pole === service.pole && s.id !== service.id
  ).slice(0, 3);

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
    <div className="bg-[#F6F8FB]">
      {/* En-tête pleine page avec fil d'Ariane et média */}
      <section className="trame-ingenierie-sombre bg-[#081C3A] py-8 text-white sm:py-12 lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {/* Fil d'Ariane et bouton retour */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
            <button
              type="button"
              onClick={() => dispatch(revenirPagePrecedente())}
              className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-200 transition-colors hover:text-[#E88717]"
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
              <span className="chiffres-tabulaires text-[#E88717]">
                {service.codeReference}
              </span>
            </nav>
          </div>

          <div className="mt-8 grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="font-medium text-[#E88717]">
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

              <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <button
                  type="button"
                  onClick={lancerDevis}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-md bg-[#C41E2B] px-5 py-3.5 text-center text-sm font-medium text-white transition-colors hover:bg-[#E88717] sm:w-auto sm:px-6"
                >
                  <span>Demander un devis pour cette prestation</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(ouvrirPoleDansExpertises(service.pole))}
                  className="inline-flex w-full cursor-pointer items-center justify-center rounded-md border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#081C3A] sm:w-auto sm:whitespace-nowrap"
                >
                  Voir tout le pôle
                </button>
              </div>
            </div>

            <div className="relative h-52 overflow-hidden rounded-xl border border-white/15 sm:h-72 lg:col-span-5 lg:h-full">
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
      <section className="border-b border-[#DCE3EE] bg-white">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 divide-y divide-[#DCE3EE] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          <div className="py-6 sm:pr-6">
            <p className="text-xs text-[#4C5D75]">Délai de déploiement</p>
            <p className="mt-1 text-lg font-semibold text-[#081C3A]">
              {service.delaiDeploiement}
            </p>
          </div>
          <div className="py-6 sm:px-6">
            <p className="text-xs text-[#4C5D75]">Zone d’intervention</p>
            <p className="mt-1 text-lg font-semibold text-[#081C3A]">
              {service.zoneCouverture}
            </p>
          </div>
          <div className="py-6 sm:pl-6">
            <p className="text-xs text-[#4C5D75]">Base tarifaire indicative</p>
            <p className="chiffres-tabulaires mt-1 text-lg font-semibold text-[#C41E2B]">
              {formaterMontant(service.tarifIndicatifXof, devise)}{' '}
              <span className="font-sans text-xs font-normal text-[#4C5D75]">
                ({service.uniteTarif})
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Corps technique détaillé */}
      <section ref={corpsRef} className="py-10 sm:py-14">
        <div className="mx-auto grid max-w-[1320px] gap-6 px-4 sm:gap-8 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 sm:space-y-8 lg:col-span-7">
            <div
              data-bloc-detail
              className="rounded-xl border border-[#DCE3EE] bg-white p-5 sm:p-8"
            >
              <h2 className="text-lg font-semibold text-[#081C3A] sm:text-xl">
                Livrables & engagements contractuels
              </h2>
              <ul className="mt-4 space-y-3 sm:mt-5 sm:space-y-3.5">
                {service.livrables.map((livrable) => (
                  <li
                    key={livrable}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#182942]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#E88717]"
                      aria-hidden="true"
                    />
                    <span>{livrable}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              data-bloc-detail
              className="rounded-xl border border-[#DCE3EE] bg-white p-5 sm:p-8"
            >
              <h2 className="text-lg font-semibold text-[#081C3A] sm:text-xl">
                Protocole d’exécution KODAN
              </h2>
              <ol className="mt-4 divide-y divide-[#DCE3EE] border-t border-b border-[#DCE3EE] sm:mt-5">
                {service.protocole.map((etape) => (
                  <li key={etape.numero} className="flex gap-3.5 py-4 sm:gap-5 sm:py-5">
                    <span className="chiffres-tabulaires text-sm font-semibold text-[#C41E2B]">
                      {etape.numero}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#081C3A]">
                        {etape.titre}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#4C5D75]">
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
              className="rounded-xl border border-[#DCE3EE] bg-white p-5 sm:p-8"
            >
              <h2 className="text-lg font-semibold text-[#081C3A]">
                Spécifications opérationnelles
              </h2>
              <dl className="mt-4 divide-y divide-[#DCE3EE]">
                {service.specifications.map((spec) => (
                  <div
                    key={spec.libelle}
                    className="flex flex-col gap-0.5 py-3 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 sm:py-3.5"
                  >
                    <dt className="text-xs text-[#4C5D75] sm:text-sm">{spec.libelle}</dt>
                    <dd className="chiffres-tabulaires font-semibold text-[#081C3A] sm:text-right">
                      {spec.valeur}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 border-t border-[#DCE3EE] pt-6">
                <p className="text-xs leading-relaxed text-[#4C5D75]">
                  Besoin d’adapter ce dispositif à vos contraintes de site ou d’effectifs ? Notre bureau d’études prépare votre chiffrage sous 24 heures.
                </p>
                <button
                  type="button"
                  onClick={lancerDevis}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#081C3A] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#C41E2B]"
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
        <section className="border-t border-[#DCE3EE] bg-white py-14">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold text-[#081C3A]">
              Autres prestations — {NOMS_POLES[service.pole]}
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {autresServicesDuPole.map((autre) => (
                <CarteAnimeeGsap
                  key={autre.id}
                  className="flex flex-col justify-between rounded-xl border border-[#DCE3EE] bg-[#F6F8FB] p-6"
                >
                  <div>
                    <p className="chiffres-tabulaires text-xs text-[#4C5D75]">
                      {autre.codeReference} · {autre.categorie}
                    </p>
                    <h3 className="mt-2 text-base font-semibold text-[#081C3A]">
                      {autre.titre}
                    </h3>
                    <p className="mt-2 text-sm text-[#4C5D75]">{autre.resume}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch(ouvrirDetailService(autre.id))}
                    className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#081C3A] hover:text-[#C41E2B]"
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

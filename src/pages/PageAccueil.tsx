import { useEffect, useRef } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import {
  animerCompteurAnimeJs,
  animerEntreeSectionGsap,
} from '../animations/moteurAnimations';
import {
  CHIFFRES_CLES_KODAN,
  formaterMontant,
  POLES_ACTIVITE,
  PRODUITS_CATALOGUE,
} from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import {
  naviguerVers,
  ouvrirDetailProduit,
  ouvrirPoleDansExpertises,
} from '../magasin/trancheNavigation';
import { ajouterAuPanier, basculerTiroirPanier } from '../magasin/tranchePanier';
import { CarrouselRealisations } from '../composants/CarrouselRealisations';
import { CarteAnimeeGsap } from '../composants/CarteAnimeeGsap';
import { HeroSliderKodan } from '../composants/HeroSliderKodan';
import { ImageResiliente } from '../composants/ImageResiliente';

export function PageAccueil() {
  const dispatch = utiliserDispatchKodan();
  const devise = utiliserSelecteurKodan((e) => e.panier.devise);

  const sectionPolesRef = useRef<HTMLElement>(null);
  const sectionProduitsRef = useRef<HTMLElement>(null);
  const compteursRefs = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    const contextePoles = animerEntreeSectionGsap(
      sectionPolesRef.current,
      '[data-anime-pole]'
    );
    const contexteProduits = animerEntreeSectionGsap(
      sectionProduitsRef.current,
      '[data-anime-produit]'
    );

    const animationsCompteurs = CHIFFRES_CLES_KODAN.map((item, idx) =>
      animerCompteurAnimeJs(
        compteursRefs.current[idx],
        item.valeurCible,
        item.prefixe ?? '',
        item.suffixe ?? ''
      )
    );

    return () => {
      contextePoles?.revert();
      contexteProduits?.revert();
      animationsCompteurs.forEach((a) => a?.revert());
    };
  }, []);

  const poleSecurite = POLES_ACTIVITE[0];
  const poleImmobilier = POLES_ACTIVITE[1];
  const poleDistribution = POLES_ACTIVITE[2];
  const produitsPhares = PRODUITS_CATALOGUE.slice(0, 3);

  return (
    <div>
      {/* 1. Hero Slider plein cadre */}
      <HeroSliderKodan />

      {/* 2. Bandeau métriques plein cadre sous le héros (4 colonnes équilibrées) */}
      <section
        aria-label="Indicateurs clés de KODAN"
        className="border-b border-[#DCE3EE] bg-white"
      >
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 sm:gap-6 sm:px-6 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#DCE3EE] lg:px-8 lg:py-0">
          {CHIFFRES_CLES_KODAN.map((indicateur, index) => (
            <div key={indicateur.libelle} className="lg:px-6 lg:py-7 lg:first:pl-0 lg:last:pr-0">
              <p
                ref={(el) => {
                  compteursRefs.current[index] = el;
                }}
                className="chiffres-tabulaires text-2xl font-semibold text-[#081C3A] sm:text-3xl"
              >
                {indicateur.prefixe ?? ''}
                {indicateur.valeurCible}
                {indicateur.suffixe ?? ''}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#081C3A] sm:mt-1.5 sm:text-sm">
                {indicateur.libelle}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#4C5D75] sm:mt-1 sm:text-xs">
                {indicateur.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Architecture Bento Asymétrique des 3 Pôles Stratégiques KODAN */}
      <section
        ref={sectionPolesRef}
        className="trame-ingenierie py-12 sm:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end md:gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#C41E2B]">
                Domaines d’activité stratégiques
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#081C3A] sm:text-4xl">
                Une ingénierie structurée autour de trois piliers complémentaires
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                dispatch(ouvrirPoleDansExpertises('tous'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#081C3A] whitespace-nowrap shrink-0 transition-colors hover:text-[#C41E2B]"
            >
              <span>Voir toutes nos expertises</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Grille Bento asymétrique : Pôle Sécurité en vedette (col-span-7) + Immobilier & Distribution */}
          <div className="mt-8 grid gap-5 sm:mt-12 sm:gap-6 lg:grid-cols-12">
            {/* Pôle 01 : Sécurité (bloc majeur asymétrique) */}
            <CarteAnimeeGsap
              attributAnimation="data-anime-pole"
              className="flex flex-col justify-between rounded-xl border border-[#DCE3EE] bg-white lg:col-span-7"
            >
              <div className="grid items-stretch sm:grid-cols-12">
                <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C5D75]">
                      <span className="chiffres-tabulaires font-semibold text-[#C41E2B]">
                        {poleSecurite.numero}
                      </span>
                      <span aria-hidden="true">/</span>
                      <span>Cœur de métier historique</span>
                    </div>

                    <h3 className="mt-2.5 text-xl font-semibold text-[#081C3A] sm:mt-3 sm:text-2xl">
                      {poleSecurite.nom}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4C5D75] sm:mt-3">
                      {poleSecurite.description}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-[#DCE3EE] pt-4 text-sm text-[#182942] sm:mt-5">
                      {poleSecurite.sousDomaines.map((domaine) => (
                        <li key={domaine} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#E88717]"
                          />
                          <span>{domaine}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE3EE] pt-4 sm:mt-7 sm:pt-5">
                    <div>
                      <p className="chiffres-tabulaires text-base font-semibold text-[#081C3A] sm:text-lg">
                        {poleSecurite.indicateurCle}
                      </p>
                      <p className="text-xs text-[#4C5D75]">
                        {poleSecurite.indicateurDetail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(ouvrirPoleDansExpertises('securite'));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#081C3A] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#C41E2B]"
                    >
                      <span>Détails</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="relative h-52 overflow-hidden sm:col-span-5 sm:h-full">
                  <ImageResiliente
                    src={poleSecurite.imagePrincipale}
                    alt={poleSecurite.nom}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </CarteAnimeeGsap>

            {/* Colonne droite : Immobilier & Distribution */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {[poleImmobilier, poleDistribution].map((pole) => (
                <CarteAnimeeGsap
                  key={pole.id}
                  attributAnimation="data-anime-pole"
                  className="flex flex-1 flex-col justify-between rounded-xl border border-[#DCE3EE] bg-white"
                >
                  <div className="relative h-44 w-full overflow-hidden">
                    <ImageResiliente
                      src={pole.imagePrincipale}
                      alt={pole.nom}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C5D75]">
                        <span className="chiffres-tabulaires font-semibold text-[#E88717]">
                          {pole.numero}
                        </span>
                        <span aria-hidden="true">/</span>
                        <span className="chiffres-tabulaires">{pole.code}</span>
                      </div>
                      <h3 className="mt-2 text-lg font-semibold text-[#081C3A] sm:text-xl">
                        {pole.nom}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4C5D75]">
                        {pole.accroche}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE3EE] pt-4">
                      <span className="text-xs text-[#4C5D75]">
                        {pole.sousDomaines.length} domaines couverts
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(ouvrirPoleDansExpertises(pole.id));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#081C3A] whitespace-nowrap shrink-0 transition-colors hover:text-[#C41E2B]"
                      >
                        <span>Explorer le pôle</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </CarteAnimeeGsap>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Preuves & Carrousel d'Études de Cas */}
      <CarrouselRealisations />

      {/* 5. Sélection Catalogue Commandable en Ligne */}
      <section
        ref={sectionProduitsRef}
        className="border-t border-[#DCE3EE] bg-[#F6F8FB] py-12 sm:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end md:gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#C41E2B]">
                Commande directe & équipements
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#081C3A] sm:text-4xl">
                Équipements, matériels et forfaits prêts à déployer
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                dispatch(naviguerVers('catalogue'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#081C3A] whitespace-nowrap shrink-0 transition-colors hover:text-[#C41E2B]"
            >
              <span>Accéder au catalogue complet</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid gap-5 sm:mt-10 sm:gap-6 md:grid-cols-3">
            {produitsPhares.map((produit) => (
              <CarteAnimeeGsap
                key={produit.id}
                attributAnimation="data-anime-produit"
                className="flex flex-col justify-between rounded-xl border border-[#DCE3EE] bg-white"
              >
                <div>
                  <div className="relative h-44 overflow-hidden border-b border-[#DCE3EE] sm:h-52">
                    <ImageResiliente
                      src={produit.image}
                      alt={produit.nom}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4 sm:p-6">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4C5D75]">
                      <span>{produit.categorie}</span>
                      <span aria-hidden="true">·</span>
                      <span>{produit.modeAcquisition}</span>
                      <span aria-hidden="true">·</span>
                      <span className="chiffres-tabulaires">{produit.reference}</span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold leading-snug text-[#081C3A] sm:text-lg">
                      {produit.nom}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4C5D75]">
                      {produit.resume}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#DCE3EE] px-4 py-3.5 sm:px-6 sm:py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="chiffres-tabulaires text-base font-semibold text-[#081C3A] sm:text-lg">
                      {formaterMontant(produit.prixXof, devise)}
                    </span>
                    <span className="text-xs text-[#4C5D75]">{produit.disponibilite}</span>
                  </div>
                  <div className="mt-3.5 grid grid-cols-2 gap-2 sm:mt-4">
                    <button
                      type="button"
                      onClick={() => dispatch(ouvrirDetailProduit(produit.id))}
                      className="cursor-pointer rounded-md border border-[#DCE3EE] px-2.5 py-2.5 text-xs font-medium text-[#081C3A] transition-colors hover:bg-[#F6F8FB] sm:px-3 sm:py-2"
                    >
                      Voir détails
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(ajouterAuPanier({ produit, quantite: 1 }));
                        dispatch(basculerTiroirPanier(true));
                      }}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#081C3A] px-2.5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#C41E2B] sm:px-3 sm:py-2"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Commander</span>
                    </button>
                  </div>
                </div>
              </CarteAnimeeGsap>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Bandeau de conversion vers le Simulateur de Devis */}
      <section className="trame-ingenierie-sombre bg-[#081C3A] py-12 text-white sm:py-16">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:gap-8 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#E88717]">
              Étude technique & chiffrage sur mesure
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Besoin d’un dispositif de sécurité, d’un projet immobilier ou d’un flux logistique ?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 tracking-[0.01em]">
              Configurez vos besoins en trois étapes pour obtenir une estimation immédiate et recevoir votre proposition officielle KODAN sous 24 heures ouvrées.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              dispatch(naviguerVers('devis'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-md bg-[#E88717] px-5 py-3.5 text-sm font-semibold text-[#081C3A] transition-colors hover:bg-white sm:w-auto sm:px-6 sm:whitespace-nowrap sm:shrink-0"
          >
            <span>Lancer le simulateur de devis</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}

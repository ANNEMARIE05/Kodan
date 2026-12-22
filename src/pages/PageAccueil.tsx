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
import { ajouterAuPanier } from '../magasin/tranchePanier';
import { CarrouselRealisations } from '../composants/CarrouselRealisations';
import { CarteAnimeeGsap } from '../composants/CarteAnimeeGsap';
import { HeroSliderKodan } from '../composants/HeroSliderKodan';
import { ImageResiliente } from '../composants/ImageResiliente';
import { LucarnePromoVillas } from '../composants/LucarnePromoVillas';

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
      {/* 1. Hero Slider plein cadre Obsidienne / Or */}
      <HeroSliderKodan />

      {/* 2. Bandeau métriques signature Vert Émeraude Profond */}
      <section
        aria-label="Indicateurs clés de KODAN"
        className="border-b border-[#C5A059]/25 bg-[#123A2D] text-[#F4F1EA]"
      >
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-x-4 gap-y-6 px-4 py-7 sm:px-6 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/10 lg:px-8 lg:py-0">
          {CHIFFRES_CLES_KODAN.map((indicateur, index) => (
            <div key={indicateur.libelle} className="lg:px-6 lg:py-7 lg:first:pl-0 lg:last:pr-0">
              <p
                ref={(el) => {
                  compteursRefs.current[index] = el;
                }}
                className="chiffres-tabulaires text-2xl font-semibold text-[#C5A059] sm:text-3xl"
              >
                {indicateur.prefixe ?? ''}
                {indicateur.valeurCible}
                {indicateur.suffixe ?? ''}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#F4F1EA] sm:mt-1.5 sm:text-sm">
                {indicateur.libelle}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#CBD3CE] sm:text-xs">
                {indicateur.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Architecture Bento Asymétrique sur Ivoire Chaud */}
      <section
        ref={sectionPolesRef}
        className="trame-ingenierie bg-[#F4F1EA] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end md:gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#96712E]">
                Domaines d’activité stratégiques
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#141715] sm:text-4xl">
                Une ingénierie structurée autour de trois piliers complémentaires
              </h2>
            </div>

            <button
              type="button"
              onClick={() => dispatch(ouvrirPoleDansExpertises('tous'))}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#123A2D] whitespace-nowrap shrink-0 transition-colors hover:text-[#96712E]"
            >
              <span>Voir toutes nos expertises</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            {/* Pôle 01 : Sécurité (carte majeure asymétrique) */}
            <CarteAnimeeGsap
              attributAnimation="data-anime-pole"
              className="flex flex-col justify-between rounded-sm border border-[#E2DBD0]/45 bg-white lg:col-span-7"
            >
              <div className="grid h-full items-stretch sm:grid-cols-12">
                <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-8">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#5D635E]">
                      <span className="chiffres-tabulaires font-semibold text-[#96712E]">
                        {poleSecurite.numero}
                      </span>
                      <span aria-hidden="true">/</span>
                      <span>Cœur de métier historique</span>
                    </div>

                    <h3 className="mt-3 text-2xl font-semibold text-[#141715]">
                      {poleSecurite.nom}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#5D635E]">
                      {poleSecurite.description}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-[#E2DBD0] pt-4 text-sm text-[#1E2421]">
                      {poleSecurite.sousDomaines.map((domaine) => (
                        <li key={domaine} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A059]"
                          />
                          <span>{domaine}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex items-center justify-between border-t border-[#E2DBD0] pt-5">
                    <div>
                      <p className="chiffres-tabulaires text-lg font-semibold text-[#123A2D]">
                        {poleSecurite.indicateurCle}
                      </p>
                      <p className="text-xs text-[#5D635E]">
                        {poleSecurite.indicateurDetail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => dispatch(ouvrirPoleDansExpertises('securite'))}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#123A2D] px-4 py-2 text-xs font-medium text-[#F4F1EA] whitespace-nowrap shrink-0 transition-colors hover:bg-[#111513]"
                    >
                      <span>Détails</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="relative h-64 overflow-hidden sm:col-span-5 sm:h-full">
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
                  className="flex flex-1 flex-col justify-between rounded-sm border border-[#E2DBD0]/45 bg-white"
                >
                  <div className="relative h-44 w-full overflow-hidden">
                    <ImageResiliente
                      src={pole.imagePrincipale}
                      alt={pole.nom}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#5D635E]">
                        <span className="chiffres-tabulaires font-semibold text-[#96712E]">
                          {pole.numero}
                        </span>
                        <span aria-hidden="true">/</span>
                        <span className="chiffres-tabulaires">{pole.code}</span>
                      </div>
                      <h3 className="mt-2 text-xl font-semibold text-[#141715]">
                        {pole.nom}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#5D635E]">
                        {pole.accroche}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E2DBD0] pt-4">
                      <span className="text-xs text-[#5D635E]">
                        {pole.sousDomaines.length} domaines couverts
                      </span>
                      <button
                        type="button"
                        onClick={() => dispatch(ouvrirPoleDansExpertises(pole.id))}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#123A2D] whitespace-nowrap shrink-0 transition-colors hover:text-[#96712E]"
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

      {/* 3b. Lucarne Immobilier — Promotion 12 Villas Duplex Bingerville */}
      <LucarnePromoVillas variante="accueil" />

      {/* 4. Preuves & Carrousel d'Études de Cas (Obsidienne & Émeraude) */}
      <CarrouselRealisations />

      {/* 5. Sélection Catalogue sur Ivoire Chaud */}
      <section
        ref={sectionProduitsRef}
        className="border-t border-[#E2DBD0] bg-[#F4F1EA] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end md:gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#96712E]">
                Commande directe & équipements
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#141715] sm:text-4xl">
                Équipements, matériels et forfaits prêts à déployer
              </h2>
            </div>

            <button
              type="button"
              onClick={() => dispatch(naviguerVers('catalogue'))}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#123A2D] whitespace-nowrap shrink-0 transition-colors hover:text-[#96712E]"
            >
              <span>Accéder au catalogue complet</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {produitsPhares.map((produit) => (
              <CarteAnimeeGsap
                key={produit.id}
                attributAnimation="data-anime-produit"
                className="flex flex-col justify-between rounded-sm border border-[#E2DBD0]/45 bg-white"
              >
                <div>
                  <div className="relative h-52 overflow-hidden border-b border-[#E2DBD0]">
                    <ImageResiliente
                      src={produit.image}
                      alt={produit.nom}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-[#5D635E]">
                      <span>{produit.categorie}</span>
                      <span aria-hidden="true">·</span>
                      <span>{produit.modeAcquisition}</span>
                      <span aria-hidden="true">·</span>
                      <span className="chiffres-tabulaires">{produit.reference}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold leading-snug text-[#141715]">
                      {produit.nom}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5D635E]">
                      {produit.resume}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#E2DBD0] px-6 py-4">
                  <div className="flex items-baseline justify-between">
                    <span className="chiffres-tabulaires text-lg font-semibold text-[#123A2D]">
                      {formaterMontant(produit.prixXof, devise)}
                    </span>
                    <span className="text-xs text-[#5D635E]">{produit.disponibilite}</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => dispatch(ouvrirDetailProduit(produit.id))}
                      className="flex-1 cursor-pointer rounded-md border border-[#E2DBD0] px-3 py-2 text-xs font-medium text-[#141715] whitespace-nowrap transition-colors hover:bg-[#F4F1EA]"
                    >
                      Voir détails
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(ajouterAuPanier({ produit, quantite: 1 }));
                        dispatch(naviguerVers('panier'));
                      }}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#123A2D] px-3 py-2 text-xs font-medium text-[#F4F1EA] whitespace-nowrap transition-colors hover:bg-[#111513]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                      <span>Commander</span>
                    </button>
                  </div>
                </div>
              </CarteAnimeeGsap>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Bandeau de conversion signature Vert Émeraude Profond */}
      <section className="trame-ingenierie-sombre bg-[#123A2D] py-14 text-[#F4F1EA] sm:py-16">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:gap-8 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#C5A059]">
              Étude technique & chiffrage sur mesure
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F4F1EA] sm:text-3xl">
              Besoin d’un dispositif de sécurité, d’un projet immobilier ou d’un flux logistique ?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#D2D8D3] tracking-[0.01em]">
              Configurez vos besoins en trois étapes pour obtenir une estimation immédiate et recevoir votre proposition officielle KODAN sous 24 heures ouvrées.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(naviguerVers('devis'))}
            className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-md bg-[#C5A059] px-6 py-3.5 text-sm font-semibold text-[#111513] transition-colors hover:bg-[#F4F1EA] sm:w-auto sm:whitespace-nowrap sm:shrink-0"
          >
            <span>Lancer le simulateur de devis</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { ArrowRight, MessageCircle, ShoppingBag } from 'lucide-react';
import {
  animerCompteurAnimeJs,
  animerEntreeSectionGsap,
} from '../animations/moteurAnimations';
import { formaterMontant } from '../donnees/donneesKodan';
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
import {
  construireLienWhatsApp,
  construireMessageDirect,
} from '../services/whatsapp';

export function PageAccueil() {
  const dispatch = utiliserDispatchKodan();
  const devise = utiliserSelecteurKodan((e) => e.panier.devise);
  // Données synchronisées exclusivement depuis l'API REST
  const produitsActifs = utiliserSelecteurKodan((e) => e.backoffice.produits);
  const contenuEditorial = utiliserSelecteurKodan(
    (e) => e.backoffice.contenuEditorial
  );
  const chiffresCles = contenuEditorial?.chiffresCles ?? [];
  const polesActivite = contenuEditorial?.polesActivite ?? [];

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

    const animationsCompteurs = chiffresCles.map((item, idx) =>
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
  }, [chiffresCles]);

  const poleSecurite = polesActivite[0];
  const poleImmobilier = polesActivite[1];
  const poleDistribution = polesActivite[2];
  const produitsPhares = produitsActifs.slice(0, 3);

  return (
    <div>
      {/* 1. Hero Slider plein cadre Obsidienne / Or */}
      <HeroSliderKodan />

      {/* 2. Bandeau métriques signature Vert Émeraude Profond */}
      <section
        aria-label="Indicateurs clés de KODAN"
        className="border-b border-[#c5a46d]/25 bg-[#183b32] text-[#f7f5ef]"
      >
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-x-4 gap-y-6 px-4 py-7 sm:px-6 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/10 lg:px-8 lg:py-0">
          {chiffresCles.map((indicateur, index) => (
            <div key={indicateur.libelle} className="lg:px-6 lg:py-7 lg:first:pl-0 lg:last:pr-0">
              <p
                ref={(el) => {
                  compteursRefs.current[index] = el;
                }}
                className="chiffres-tabulaires text-2xl font-semibold text-[#c5a46d] sm:text-3xl"
              >
                {indicateur.prefixe ?? ''}
                {indicateur.valeurCible}
                {indicateur.suffixe ?? ''}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#f7f5ef] sm:mt-1.5 sm:text-sm">
                {indicateur.libelle}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#d0d9d3] sm:text-xs">
                {indicateur.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Architecture Bento Asymétrique sur Ivoire Chaud */}
      <section
        ref={sectionPolesRef}
        className="trame-ingenierie bg-[#f7f5ef] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end md:gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#9a7b45]">
                Domaines d’activité stratégiques
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#17231f] sm:text-4xl">
                Une ingénierie structurée autour de trois piliers complémentaires
              </h2>
            </div>

            <button
              type="button"
              onClick={() => dispatch(ouvrirPoleDansExpertises('tous'))}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#183b32] whitespace-nowrap shrink-0 transition-colors hover:text-[#9a7b45]"
            >
              <span>Voir toutes nos expertises</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {poleSecurite && poleImmobilier && poleDistribution && (
          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            {/* Pôle 01 : Sécurité (carte majeure asymétrique) */}
            <CarteAnimeeGsap
              attributAnimation="data-anime-pole"
              className="flex flex-col justify-between rounded-sm border border-[#e8e8e2]/45 bg-white lg:col-span-7"
            >
              <div className="grid h-full items-stretch sm:grid-cols-12">
                <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-8">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#69736e]">
                      <span className="chiffres-tabulaires font-semibold text-[#9a7b45]">
                        {poleSecurite.numero}
                      </span>
                      <span aria-hidden="true">/</span>
                      <span>Cœur de métier historique</span>
                    </div>

                    <h3 className="mt-3 text-2xl font-semibold text-[#17231f]">
                      {poleSecurite.nom}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#69736e]">
                      {poleSecurite.description}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-[#e8e8e2] pt-4 text-sm text-[#17231f]">
                      {poleSecurite.sousDomaines.map((domaine) => (
                        <li key={domaine} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c5a46d]"
                          />
                          <span>{domaine}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex items-center justify-between border-t border-[#e8e8e2] pt-5">
                    <div>
                      <p className="chiffres-tabulaires text-lg font-semibold text-[#183b32]">
                        {poleSecurite.indicateurCle}
                      </p>
                      <p className="text-xs text-[#69736e]">
                        {poleSecurite.indicateurDetail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => dispatch(ouvrirPoleDansExpertises('securite'))}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#183b32] px-4 py-2 text-xs font-medium text-[#f7f5ef] whitespace-nowrap shrink-0 transition-colors hover:bg-[#102820]"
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
                  className="flex flex-1 flex-col justify-between rounded-sm border border-[#e8e8e2]/45 bg-white"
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
                      <div className="flex items-center gap-2 text-xs text-[#69736e]">
                        <span className="chiffres-tabulaires font-semibold text-[#9a7b45]">
                          {pole.numero}
                        </span>
                        <span aria-hidden="true">/</span>
                        <span className="chiffres-tabulaires">{pole.code}</span>
                      </div>
                      <h3 className="mt-2 text-xl font-semibold text-[#17231f]">
                        {pole.nom}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#69736e]">
                        {pole.accroche}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#e8e8e2] pt-4">
                      <span className="text-xs text-[#69736e]">
                        {pole.sousDomaines.length} domaines couverts
                      </span>
                      <button
                        type="button"
                        onClick={() => dispatch(ouvrirPoleDansExpertises(pole.id))}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#183b32] whitespace-nowrap shrink-0 transition-colors hover:text-[#9a7b45]"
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
          )}
        </div>
      </section>

      {/* 3b. Lucarne Immobilier — Promotion 12 Villas Duplex Bingerville */}
      <LucarnePromoVillas variante="accueil" />

      {/* 4. Preuves & Carrousel d'Études de Cas (Obsidienne & Émeraude) */}
      <CarrouselRealisations />

      {/* 5. Sélection Catalogue sur Ivoire Chaud */}
      <section
        ref={sectionProduitsRef}
        className="border-t border-[#e8e8e2] bg-[#f7f5ef] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end md:gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#9a7b45]">
                Commande directe & équipements
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#17231f] sm:text-4xl">
                Équipements, matériels et forfaits prêts à déployer
              </h2>
            </div>

            <button
              type="button"
              onClick={() => dispatch(naviguerVers('catalogue'))}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#183b32] whitespace-nowrap shrink-0 transition-colors hover:text-[#9a7b45]"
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
                className="flex flex-col justify-between rounded-sm border border-[#e8e8e2]/45 bg-white"
              >
                <div>
                  <div className="relative h-52 overflow-hidden border-b border-[#e8e8e2]">
                    <ImageResiliente
                      src={produit.image}
                      alt={produit.nom}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-[#69736e]">
                      <span>{produit.categorie}</span>
                      <span aria-hidden="true">·</span>
                      <span>{produit.modeAcquisition}</span>
                      <span aria-hidden="true">·</span>
                      <span className="chiffres-tabulaires">{produit.reference}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold leading-snug text-[#17231f]">
                      {produit.nom}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#69736e]">
                      {produit.resume}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#e8e8e2] px-6 py-4">
                  <div className="flex items-baseline justify-between">
                    <span className="chiffres-tabulaires text-lg font-semibold text-[#183b32]">
                      {formaterMontant(produit.prixXof, devise)}
                    </span>
                    <span className="text-xs text-[#69736e]">{produit.disponibilite}</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => dispatch(ouvrirDetailProduit(produit.id))}
                      className="flex-1 cursor-pointer rounded-md border border-[#e8e8e2] px-3 py-2 text-xs font-medium text-[#17231f] whitespace-nowrap transition-colors hover:bg-[#f7f5ef]"
                    >
                      Voir détails
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(ajouterAuPanier({ produit, quantite: 1 }));
                        dispatch(naviguerVers('panier'));
                      }}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#183b32] px-3 py-2 text-xs font-medium text-[#f7f5ef] whitespace-nowrap transition-colors hover:bg-[#102820]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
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
      <section className="trame-ingenierie-sombre bg-[#183b32] py-14 text-[#f7f5ef] sm:py-16">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:gap-8 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#c5a46d]">
              Étude technique & chiffrage sur mesure
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#f7f5ef] sm:text-3xl">
              Besoin d’un dispositif de sécurité, d’un projet immobilier ou d’un flux logistique ?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#d0d9d3] tracking-[0.01em]">
              Configurez vos besoins en trois étapes pour obtenir une estimation immédiate et recevoir votre proposition officielle KODAN sous 24 heures ouvrées.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => dispatch(naviguerVers('devis'))}
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-md bg-[#c5a46d] px-6 py-3.5 text-sm font-semibold text-[#17231f] transition-colors hover:bg-[#f7f5ef] sm:w-auto sm:whitespace-nowrap sm:shrink-0"
            >
              <span>Lancer le simulateur de devis</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
            <a
              href={construireLienWhatsApp(construireMessageDirect())}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md border border-[#c5a46d]/45 bg-[#102820] px-5 py-3.5 text-sm font-semibold text-[#f7f5ef] transition-colors hover:bg-[#f7f5ef] hover:text-[#17231f] sm:w-auto sm:whitespace-nowrap sm:shrink-0"
            >
              <MessageCircle className="h-4 w-4 shrink-0 text-[#c5a46d]" aria-hidden="true" />
              <span>WhatsApp direct</span>
            </a>
            <button
              type="button"
              onClick={() => dispatch(naviguerVers('contact'))}
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-md border border-white/25 px-5 py-3.5 text-sm font-medium text-[#f7f5ef] transition-colors hover:bg-white/10 sm:w-auto sm:whitespace-nowrap sm:shrink-0"
            >
              Contact
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { animerEntreeSectionGsap } from '../animations/moteurAnimations';
import { formaterMontant, PRODUITS_CATALOGUE } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import {
  naviguerVers,
  ouvrirDetailProduit,
  revenirPagePrecedente,
} from '../magasin/trancheNavigation';
import {
  ajouterAuPanier,
  basculerTiroirPanier,
  changerDevise,
} from '../magasin/tranchePanier';
import type { ProduitCatalogue } from '../modeles/kodan.types';
import { CarteAnimeeGsap } from '../composants/CarteAnimeeGsap';
import { ImageResiliente } from '../composants/ImageResiliente';

interface ProprietesPageDetailProduit {
  produit: ProduitCatalogue;
}

export function PageDetailProduit({ produit }: ProprietesPageDetailProduit) {
  const dispatch = utiliserDispatchKodan();
  const devise = utiliserSelecteurKodan((e) => e.panier.devise);
  const [quantite, definirQuantite] = useState(1);
  const [messageAjoute, definirMessageAjoute] = useState(false);
  const detailsRef = useRef<HTMLElement>(null);

  const produitsAssocies = PRODUITS_CATALOGUE.filter(
    (p) => p.id !== produit.id
  )
    .sort((a, b) => Number(b.pole === produit.pole) - Number(a.pole === produit.pole))
    .slice(0, 3);

  useEffect(() => {
    definirQuantite(1);
    definirMessageAjoute(false);
    const ctx = animerEntreeSectionGsap(detailsRef.current, '[data-bloc-produit]');
    return () => {
      ctx?.revert();
    };
  }, [produit.id]);

  const gererCommande = () => {
    dispatch(ajouterAuPanier({ produit, quantite }));
    definirMessageAjoute(true);
    dispatch(basculerTiroirPanier(true));
  };

  return (
    <div className="bg-[#F6F8FB]">
      {/* Barre supérieure de contexte */}
      <div className="border-b border-[#DCE3EE] bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => dispatch(revenirPagePrecedente())}
              className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#081C3A] transition-colors hover:text-[#C41E2B]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Retour</span>
            </button>

            <nav aria-label="Fil d'Ariane" className="hidden items-center gap-2 text-xs text-[#4C5D75] sm:flex">
              <button
                type="button"
                onClick={() => dispatch(naviguerVers('accueil'))}
                className="cursor-pointer hover:text-[#081C3A]"
              >
                Accueil
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => dispatch(naviguerVers('catalogue'))}
                className="cursor-pointer hover:text-[#081C3A]"
              >
                Catalogue
              </button>
              <span aria-hidden="true">/</span>
              <span className="chiffres-tabulaires font-medium text-[#081C3A]">
                {produit.reference}
              </span>
            </nav>
          </div>

          <div className="inline-flex rounded-md border border-[#DCE3EE] bg-[#F6F8FB] p-1">
            {(['XOF', 'EUR'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => dispatch(changerDevise(d))}
                className={`cursor-pointer rounded px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  devise === d
                    ? 'bg-[#081C3A] text-white'
                    : 'text-[#4C5D75] hover:text-[#081C3A]'
                }`}
              >
                {d === 'XOF' ? 'FCFA' : 'EUR €'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section produit principale */}
      <section ref={detailsRef} className="py-8 sm:py-12">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-6 sm:gap-8 lg:grid-cols-12">
            {/* Visuel principal */}
            <div
              data-bloc-produit
              className="relative h-64 overflow-hidden rounded-xl border border-[#DCE3EE] bg-white sm:min-h-[340px] lg:col-span-6 lg:h-full"
            >
              <ImageResiliente
                src={produit.image}
                alt={produit.nom}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Panneau d'achat & informations clés */}
            <div
              data-bloc-produit
              className="flex flex-col justify-between rounded-xl border border-[#DCE3EE] bg-white p-5 sm:p-8 lg:col-span-6"
            >
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4C5D75]">
                  <span className="font-semibold text-[#081C3A]">
                    {produit.categorie}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{produit.modeAcquisition}</span>
                  <span aria-hidden="true">·</span>
                  <span className="chiffres-tabulaires">{produit.reference}</span>
                </div>

                <h1 className="mt-3 text-xl font-semibold tracking-tight text-[#081C3A] sm:text-3xl lg:text-4xl">
                  {produit.nom}
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-[#4C5D75] sm:mt-4 sm:text-base">
                  {produit.description}
                </p>

                <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-t border-b border-[#DCE3EE] py-4 sm:mt-6 sm:gap-4 sm:py-5">
                  <div>
                    <p className="chiffres-tabulaires text-2xl font-semibold text-[#081C3A] sm:text-3xl">
                      {formaterMontant(produit.prixXof * quantite, devise)}
                    </p>
                    <p className="mt-1 text-xs text-[#4C5D75]">
                      Tarif HT · {produit.unite}
                    </p>
                  </div>
                  <div className="text-left text-xs sm:text-right">
                    <p className="font-semibold text-[#081C3A]">
                      {produit.disponibilite}
                    </p>
                    <p className="mt-0.5 text-[#4C5D75]">
                      Garantie : {produit.garantie}
                    </p>
                  </div>
                </div>

                <ul className="mt-6 space-y-2.5">
                  {produit.pointsForts.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-[#182942]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#E88717]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-3 border-t border-[#DCE3EE] pt-5 sm:mt-8 sm:pt-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="inline-flex w-full items-center justify-between rounded-md border border-[#DCE3EE] bg-[#F6F8FB] sm:w-auto sm:self-start">
                    <button
                      type="button"
                      onClick={() => definirQuantite((q) => Math.max(1, q - 1))}
                      aria-label="Diminuer la quantité"
                      className="flex h-12 w-12 cursor-pointer items-center justify-center text-[#081C3A] hover:bg-white"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="chiffres-tabulaires w-12 text-center text-sm font-semibold text-[#081C3A]">
                      {quantite}
                    </span>
                    <button
                      type="button"
                      onClick={() => definirQuantite((q) => q + 1)}
                      aria-label="Augmenter la quantité"
                      className="flex h-12 w-12 cursor-pointer items-center justify-center text-[#081C3A] hover:bg-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={gererCommande}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#081C3A] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#C41E2B]"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {messageAjoute
                        ? 'Ajouté au panier — Voir mon panier'
                        : 'Ajouter au panier et commander'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => dispatch(naviguerVers('devis'))}
                  className="w-full cursor-pointer rounded-md border border-[#DCE3EE] bg-[#F6F8FB] px-5 py-2.5 text-xs font-semibold text-[#081C3A] transition-colors hover:bg-white"
                >
                  Besoin d’un volume important ? Demander un devis sur mesure
                </button>
              </div>
            </div>
          </div>

          {/* Fiche technique détaillée pleine largeur */}
          <div
            data-bloc-produit
            className="mt-6 rounded-xl border border-[#DCE3EE] bg-white p-5 sm:mt-8 sm:p-8"
          >
            <h2 className="text-lg font-semibold text-[#081C3A] sm:text-xl">
              Caractéristiques techniques
            </h2>
            <dl className="mt-4 grid gap-x-10 divide-y divide-[#DCE3EE] sm:mt-5 md:grid-cols-2">
              {produit.specifications.map((spec) => (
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
          </div>
        </div>
      </section>

      {/* Produits complémentaires */}
      <section className="border-t border-[#DCE3EE] bg-white py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold text-[#081C3A]">
            Équipements et forfaits complémentaires
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {produitsAssocies.map((autre) => (
              <CarteAnimeeGsap
                key={autre.id}
                className="flex flex-col justify-between rounded-xl border border-[#DCE3EE] bg-[#F6F8FB]"
              >
                <div>
                  <div className="h-44 overflow-hidden border-b border-[#DCE3EE]">
                    <ImageResiliente
                      src={autre.image}
                      alt={autre.nom}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <p className="chiffres-tabulaires text-xs text-[#4C5D75]">
                      {autre.reference} · {autre.modeAcquisition}
                    </p>
                    <h3 className="mt-1.5 text-base font-semibold text-[#081C3A]">
                      {autre.nom}
                    </h3>
                    <p className="chiffres-tabulaires mt-3 text-sm font-semibold text-[#C41E2B]">
                      {formaterMontant(autre.prixXof, devise)}
                    </p>
                  </div>
                </div>
                <div className="border-t border-[#DCE3EE] px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => dispatch(ouvrirDetailProduit(autre.id))}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#081C3A] hover:text-[#C41E2B]"
                  >
                    <span>Voir la fiche complète</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </CarteAnimeeGsap>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

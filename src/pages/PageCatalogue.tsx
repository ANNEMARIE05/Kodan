import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { animerVagueCartesAnimeJs } from '../animations/moteurAnimations';
import { formaterMontant } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import {
  definirFiltrePoleCatalogue,
  naviguerVers,
  ouvrirDetailProduit,
} from '../magasin/trancheNavigation';
import {
  ajouterAuPanier,
  changerDevise,
} from '../magasin/tranchePanier';
import type { IdentifiantPole, ProduitCatalogue } from '../modeles/kodan.types';
import { serviceKodan } from '../services/serviceKodan';
import { CarteAnimeeGsap } from '../composants/CarteAnimeeGsap';
import { ImageResiliente } from '../composants/ImageResiliente';

const FILTRES_CATALOGUE: { id: IdentifiantPole | 'tous'; libelle: string }[] = [
  { id: 'tous', libelle: 'Tous pôles' },
  { id: 'securite', libelle: 'Sécurité' },
  { id: 'immobilier', libelle: 'Immobilier & BTP' },
  { id: 'distribution', libelle: 'Distribution & Import' },
];

export function PageCatalogue() {
  const dispatch = utiliserDispatchKodan();
  const filtrePole = utiliserSelecteurKodan((e) => e.navigation.filtrePoleCatalogue);
  const { lignes, devise, historiqueCommandes } = utiliserSelecteurKodan(
    (e) => e.panier
  );
  const produitsStore = utiliserSelecteurKodan((e) => e.backoffice.produits);

  const [produits, definirProduits] = useState<ProduitCatalogue[]>(produitsStore);
  const [chargement, definirChargement] = useState(false);
  const [recherche, definirRecherche] = useState('');
  const [ongletActif, definirOngletActif] = useState<'produits' | 'commandes'>(
    'produits'
  );
  const grilleRef = useRef<HTMLDivElement>(null);

  const totalArticlesPanier = useMemo(
    () => lignes.reduce((acc, l) => acc + l.quantite, 0),
    [lignes]
  );

  useEffect(() => {
    let actif = true;
    definirChargement(true);
    serviceKodan
      .recupererCatalogue(filtrePole)
      .then((donnees) => {
        if (!actif) return;
        definirProduits(donnees);
        definirChargement(false);
      })
      .catch(() => {
        if (!actif) return;
        const filtres =
          filtrePole === 'tous'
            ? produitsStore
            : produitsStore.filter((p) => p.pole === filtrePole);
        definirProduits(filtres);
        definirChargement(false);
      });

    return () => {
      actif = false;
    };
  }, [filtrePole, produitsStore]);

  const produitsFiltres = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    if (!terme) return produits;
    return produits.filter(
      (p) =>
        p.nom.toLowerCase().includes(terme) ||
        p.categorie.toLowerCase().includes(terme) ||
        p.reference.toLowerCase().includes(terme) ||
        p.resume.toLowerCase().includes(terme)
    );
  }, [produits, recherche]);

  useEffect(() => {
    if (!chargement && ongletActif === 'produits' && produitsFiltres.length > 0) {
      const anim = animerVagueCartesAnimeJs(grilleRef.current, '[data-carte-produit]');
      return () => {
        anim?.revert();
      };
    }
  }, [chargement, ongletActif, produitsFiltres]);

  return (
    <div className="bg-[#f7f5ef]">
      {/* En-tête Catalogue */}
      <section className="trame-ingenierie-sombre bg-[#102820] py-10 text-white sm:py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-medium text-[#c5a46d]">
                KODAN — Approvisionnement & E-Commerce B2B
              </p>
              <h1 className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Commander vos équipements, locations et forfaits
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:mt-4 sm:text-base tracking-[0.01em]">
                Matériel de sécurité électronique, équipements de chantier BTP, locations logistiques et forfaits import-export disponibles à la commande directe.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Sélecteur de devise */}
              <div className="inline-flex rounded-md border border-white/20 bg-white/10 p-1">
                {(['XOF', 'EUR'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => dispatch(changerDevise(d))}
                    className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      devise === d
                        ? 'bg-white text-[#17231f]'
                        : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    {d === 'XOF' ? 'FCFA' : 'EUR €'}
                  </button>
                ))}
              </div>

              {/* Bouton ouvrir le panier */}
              <button
                type="button"
                onClick={() => dispatch(naviguerVers('panier'))}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#c5a46d] px-4 py-2.5 text-xs font-semibold text-[#17231f] whitespace-nowrap transition-colors hover:bg-white"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Mon panier</span>
                <span className="chiffres-tabulaires">({totalArticlesPanier})</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Barre d'outils espace catalogue */}
      <section className="border-b border-[#e8e8e2] bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-3.5 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:gap-4 lg:px-8">
          <div className="flex w-full items-center sm:w-auto">
            <div className="grid w-full grid-cols-2 rounded-lg bg-[#f7f5ef] p-1 sm:inline-flex sm:w-auto">
              <button
                type="button"
                onClick={() => definirOngletActif('produits')}
                className={`min-h-[40px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-0 sm:px-3.5 ${
                  ongletActif === 'produits'
                    ? 'bg-white text-[#17231f] shadow-xs'
                    : 'text-[#69736e] hover:text-[#17231f]'
                }`}
              >
                Catalogue équipements
              </button>
              <button
                type="button"
                onClick={() => definirOngletActif('commandes')}
                className={`min-h-[40px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-0 sm:px-3.5 ${
                  ongletActif === 'commandes'
                    ? 'bg-white text-[#17231f] shadow-xs'
                    : 'text-[#69736e] hover:text-[#17231f]'
                }`}
              >
                Mes commandes ({historiqueCommandes.length})
              </button>
            </div>
          </div>

          {ongletActif === 'produits' && (
            <div className="flex w-full flex-col overflow-hidden rounded-md border border-[#e8e8e2] bg-[#f7f5ef] transition-colors focus-within:border-[#183b32] focus-within:bg-white sm:flex-row sm:items-center lg:w-[500px]">
              <div className="relative flex w-full shrink-0 items-center border-b border-[#e8e8e2] bg-white sm:w-auto sm:border-r sm:border-b-0">
                <SlidersHorizontal
                  className="pointer-events-none ml-3 h-3.5 w-3.5 shrink-0 text-[#9a7b45]"
                  aria-hidden="true"
                />
                <select
                  value={filtrePole}
                  onChange={(e) =>
                    dispatch(
                      definirFiltrePoleCatalogue(
                        e.target.value as IdentifiantPole | 'tous'
                      )
                    )
                  }
                  aria-label="Filtrer le catalogue par pôle d'activité"
                  className="min-h-[44px] w-full cursor-pointer bg-transparent py-2.5 pr-3 pl-2 text-xs font-medium text-[#17231f] focus:outline-none sm:min-h-0 sm:w-auto"
                >
                  {FILTRES_CATALOGUE.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.libelle}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex flex-1 items-center">
                <Search
                  className="pointer-events-none ml-3 h-3.5 w-3.5 shrink-0 text-[#69736e]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={recherche}
                  onChange={(e) => definirRecherche(e.target.value)}
                  placeholder="Rechercher service, équipement, référence..."
                  aria-label="Rechercher dans le catalogue KODAN"
                  className="min-h-[44px] w-full bg-transparent py-2.5 pr-9 pl-2 text-xs text-[#17231f] placeholder:text-[#69736e] focus:outline-none sm:min-h-0"
                />
                {recherche && (
                  <button
                    type="button"
                    onClick={() => definirRecherche('')}
                    aria-label="Effacer la recherche"
                    className="absolute right-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#69736e] hover:text-[#17231f]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Contenu principal */}
      <section className="py-12">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {ongletActif === 'produits' ? (
            chargement ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-96 animate-pulse rounded-sm border border-[#e8e8e2]/45 bg-white"
                  />
                ))}
              </div>
            ) : produitsFiltres.length === 0 ? (
              <div className="rounded-sm border border-[#e8e8e2]/45 bg-white p-12 text-center">
                <p className="text-base font-semibold text-[#17231f]">
                  Aucun équipement ne correspond à votre recherche.
                </p>
                <p className="mt-2 text-sm text-[#69736e]">
                  Réinitialisez le filtre ou recherchez une autre référence KODAN.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    definirRecherche('');
                    dispatch(definirFiltrePoleCatalogue('tous'));
                  }}
                  className="mt-5 cursor-pointer rounded-md bg-[#183b32] px-4 py-2 text-xs font-medium text-white"
                >
                  Afficher tout le catalogue
                </button>
              </div>
            ) : (
              <div
                ref={grilleRef}
                className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {produitsFiltres.map((produit) => (
                  <CarteAnimeeGsap
                    key={produit.id}
                    attributAnimation="data-carte-produit"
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
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#69736e]">
                          <span>{produit.categorie}</span>
                          <span aria-hidden="true">·</span>
                          <span>{produit.modeAcquisition}</span>
                          <span aria-hidden="true">·</span>
                          <span className="chiffres-tabulaires">
                            {produit.reference}
                          </span>
                        </div>

                        <h2 className="mt-2 text-lg font-semibold leading-snug text-[#17231f]">
                          {produit.nom}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#69736e]">
                          {produit.resume}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-[#e8e8e2] pt-4 text-xs text-[#69736e]">
                          <span>{produit.disponibilite}</span>
                          <span>{produit.garantie}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-[#e8e8e2] bg-[#f7f5ef]/60 px-6 py-4">
                      <div className="flex items-baseline justify-between">
                        <span className="chiffres-tabulaires text-lg font-semibold text-[#17231f]">
                          {formaterMontant(produit.prixXof, devise)}
                        </span>
                        <span className="text-[11px] text-[#69736e]">
                          HT · {produit.unite}
                        </span>
                      </div>
                      <div className="mt-3.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => dispatch(ouvrirDetailProduit(produit.id))}
                          className="flex-1 cursor-pointer rounded-md border border-[#e8e8e2] bg-white px-3 py-2 text-xs font-medium text-[#17231f] whitespace-nowrap transition-colors hover:bg-[#f7f5ef]"
                        >
                          Fiche technique
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            dispatch(ajouterAuPanier({ produit, quantite: 1 }));
                            dispatch(naviguerVers('panier'));
                          }}
                          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#183b32] px-3 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#183b32]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Ajouter</span>
                        </button>
                      </div>
                    </div>
                  </CarteAnimeeGsap>
                ))}
              </div>
            )
          ) : (
            /* Historique des commandes persistées via Redux-Persist */
            <div className="space-y-4">
              {historiqueCommandes.length === 0 ? (
                <div className="rounded-sm border border-[#e8e8e2]/45 bg-white p-12 text-center">
                  <p className="text-base font-semibold text-[#17231f]">
                    Aucune commande enregistrée pour l’instant.
                  </p>
                  <p className="mt-2 text-sm text-[#69736e]">
                    Sélectionnez un équipement ou forfait dans le catalogue pour passer votre première commande KODAN.
                  </p>
                  <button
                    type="button"
                    onClick={() => definirOngletActif('produits')}
                    className="mt-5 cursor-pointer rounded-md bg-[#183b32] px-4 py-2 text-xs font-medium text-white"
                  >
                    Parcourir le catalogue
                  </button>
                </div>
              ) : (
                historiqueCommandes.map((cmd) => (
                  <article
                    key={cmd.id}
                    className="rounded-sm border border-[#e8e8e2]/45 bg-white p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-[#e8e8e2] pb-4 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#69736e]">
                          <span className="chiffres-tabulaires font-semibold text-[#17231f]">
                            {cmd.reference}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {new Date(cmd.dateCreation).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#17231f]">
                            {cmd.statut}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#17231f]">
                          {cmd.client.entreprise || cmd.client.nomComplet} — {cmd.modeLivraison}
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-[#69736e]">Total TTC</p>
                        <p className="chiffres-tabulaires text-lg font-semibold text-[#9a7b45]">
                          {formaterMontant(cmd.totalTtcXof, devise)}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-4 divide-y divide-[#e8e8e2] text-sm">
                      {cmd.lignes.map((ligne) => (
                        <li
                          key={ligne.produit.id}
                          className="flex items-center justify-between py-2.5"
                        >
                          <span className="text-[#17231f]">
                            {ligne.produit.nom}{' '}
                            <span className="chiffres-tabulaires text-xs text-[#69736e]">
                              × {ligne.quantite}
                            </span>
                          </span>
                          <span className="chiffres-tabulaires font-medium text-[#17231f]">
                            {formaterMontant(
                              ligne.produit.prixXof * ligne.quantite,
                              devise
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

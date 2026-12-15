import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { animerVagueCartesAnimeJs } from '../animations/moteurAnimations';
import { formaterMontant } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import {
  definirFiltrePoleCatalogue,
  ouvrirDetailProduit,
} from '../magasin/trancheNavigation';
import {
  ajouterAuPanier,
  basculerTiroirPanier,
  changerDevise,
} from '../magasin/tranchePanier';
import type { IdentifiantPole, ProduitCatalogue } from '../modeles/kodan.types';
import { serviceKodan } from '../services/serviceKodan';
import { CarteAnimeeGsap } from '../composants/CarteAnimeeGsap';
import { ImageResiliente } from '../composants/ImageResiliente';

const OPTIONS_FILTRE_POLE: { id: IdentifiantPole | 'tous'; libelle: string }[] = [
  { id: 'tous', libelle: 'Tous pôles' },
  { id: 'securite', libelle: 'Sécurité' },
  { id: 'immobilier', libelle: 'Immobilier' },
  { id: 'distribution', libelle: 'Distribution' },
];

export function PageCatalogue() {
  const dispatch = utiliserDispatchKodan();
  const filtrePole = utiliserSelecteurKodan((e) => e.navigation.filtrePoleCatalogue);
  const { lignes, devise, historiqueCommandes } = utiliserSelecteurKodan(
    (e) => e.panier
  );

  const [produits, definirProduits] = useState<ProduitCatalogue[]>([]);
  const [chargement, definirChargement] = useState(true);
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

    serviceKodan.recupererCatalogue(filtrePole).then((donnees) => {
      if (!actif) return;
      definirProduits(donnees);
      definirChargement(false);
    });

    return () => {
      actif = false;
    };
  }, [filtrePole]);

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
    <div className="bg-[#F6F8FB]">
      {/* En-tête Catalogue */}
      <section className="trame-ingenierie-sombre bg-[#081C3A] py-10 text-white sm:py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-medium text-[#E88717]">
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
                        ? 'bg-white text-[#081C3A]'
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
                onClick={() => dispatch(basculerTiroirPanier(true))}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#E88717] px-4 py-2.5 text-xs font-semibold text-[#081C3A] whitespace-nowrap transition-colors hover:bg-white"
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
      <section className="border-b border-[#DCE3EE] bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-3.5 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:gap-4 lg:px-8">
          <div className="flex w-full flex-wrap items-center gap-4 lg:w-auto">
            <div className="grid w-full grid-cols-2 rounded-lg bg-[#F6F8FB] p-1 sm:inline-flex sm:w-auto">
              <button
                type="button"
                onClick={() => definirOngletActif('produits')}
                className={`cursor-pointer rounded-md px-3 py-2 text-center text-xs font-medium transition-colors sm:px-3.5 sm:py-1.5 sm:whitespace-nowrap ${
                  ongletActif === 'produits'
                    ? 'bg-white text-[#081C3A] shadow-xs'
                    : 'text-[#4C5D75] hover:text-[#081C3A]'
                }`}
              >
                Catalogue équipements
              </button>
              <button
                type="button"
                onClick={() => definirOngletActif('commandes')}
                className={`cursor-pointer rounded-md px-3 py-2 text-center text-xs font-medium transition-colors sm:px-3.5 sm:py-1.5 sm:whitespace-nowrap ${
                  ongletActif === 'commandes'
                    ? 'bg-white text-[#081C3A] shadow-xs'
                    : 'text-[#4C5D75] hover:text-[#081C3A]'
                }`}
              >
                Mes commandes ({historiqueCommandes.length})
              </button>
            </div>
          </div>

          {ongletActif === 'produits' && (
            <div className="flex w-full flex-col overflow-hidden rounded-md border border-[#DCE3EE] bg-[#F6F8FB] focus-within:border-[#081C3A] focus-within:bg-white sm:flex-row sm:items-center lg:max-w-md">
              {/* Sélecteur Filtre Pôle */}
              <div className="relative flex shrink-0 items-center border-b border-[#DCE3EE] bg-white/80 sm:border-r sm:border-b-0">
                <SlidersHorizontal
                  className="pointer-events-none ml-2.5 h-3.5 w-3.5 text-[#4C5D75]"
                  aria-hidden="true"
                />
                <select
                  aria-label="Filtrer par pôle d'activité KODAN"
                  value={filtrePole}
                  onChange={(e) =>
                    dispatch(
                      definirFiltrePoleCatalogue(
                        e.target.value as IdentifiantPole | 'tous'
                      )
                    )
                  }
                  className="h-10 w-full cursor-pointer bg-transparent py-1 pr-2 pl-1.5 text-xs font-medium text-[#081C3A] focus:outline-none sm:h-9 sm:w-auto"
                >
                  {OPTIONS_FILTRE_POLE.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.libelle}
                    </option>
                  ))}
                </select>
              </div>

              {/* Champ Recherche */}
              <div className="relative flex flex-1 items-center">
                <Search
                  className="pointer-events-none ml-2.5 h-3.5 w-3.5 shrink-0 text-[#4C5D75]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={recherche}
                  onChange={(e) => definirRecherche(e.target.value)}
                  placeholder="Rechercher service, équipement..."
                  aria-label="Rechercher dans le catalogue KODAN"
                  className="h-10 w-full bg-transparent px-2 text-xs text-[#081C3A] placeholder:text-[#4C5D75] focus:outline-none sm:h-9"
                />
                {recherche && (
                  <button
                    type="button"
                    onClick={() => definirRecherche('')}
                    aria-label="Effacer la recherche"
                    className="mr-2 cursor-pointer text-[#4C5D75] hover:text-[#081C3A]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Contenu principal */}
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {ongletActif === 'produits' ? (
            chargement ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-96 animate-pulse rounded-xl border border-[#DCE3EE] bg-white"
                  />
                ))}
              </div>
            ) : produitsFiltres.length === 0 ? (
              <div className="rounded-xl border border-[#DCE3EE] bg-white p-12 text-center">
                <p className="text-base font-semibold text-[#081C3A]">
                  Aucun équipement ne correspond à votre recherche.
                </p>
                <p className="mt-2 text-sm text-[#4C5D75]">
                  Réinitialisez le filtre ou recherchez une autre référence KODAN.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    definirRecherche('');
                    dispatch(definirFiltrePoleCatalogue('tous'));
                  }}
                  className="mt-5 cursor-pointer rounded-md bg-[#081C3A] px-4 py-2 text-xs font-medium text-white"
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
                          <span className="chiffres-tabulaires">
                            {produit.reference}
                          </span>
                        </div>

                        <h2 className="mt-2 text-base font-semibold leading-snug text-[#081C3A] sm:text-lg">
                          {produit.nom}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#4C5D75]">
                          {produit.resume}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE3EE] pt-3.5 text-xs text-[#4C5D75] sm:pt-4">
                          <span>{produit.disponibilite}</span>
                          <span>{produit.garantie}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-[#DCE3EE] bg-[#F6F8FB]/60 px-4 py-3.5 sm:px-6 sm:py-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="chiffres-tabulaires text-base font-semibold text-[#081C3A] sm:text-lg">
                          {formaterMontant(produit.prixXof, devise)}
                        </span>
                        <span className="text-[11px] text-[#4C5D75]">
                          HT · {produit.unite}
                        </span>
                      </div>
                      <div className="mt-3.5 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => dispatch(ouvrirDetailProduit(produit.id))}
                          className="cursor-pointer rounded-md border border-[#DCE3EE] bg-white px-2.5 py-2.5 text-xs font-medium text-[#081C3A] transition-colors hover:bg-[#F6F8FB] sm:px-3 sm:py-2"
                        >
                          Fiche technique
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
                <div className="rounded-xl border border-[#DCE3EE] bg-white p-12 text-center">
                  <p className="text-base font-semibold text-[#081C3A]">
                    Aucune commande enregistrée pour l’instant.
                  </p>
                  <p className="mt-2 text-sm text-[#4C5D75]">
                    Sélectionnez un équipement ou forfait dans le catalogue pour passer votre première commande KODAN.
                  </p>
                  <button
                    type="button"
                    onClick={() => definirOngletActif('produits')}
                    className="mt-5 cursor-pointer rounded-md bg-[#081C3A] px-4 py-2 text-xs font-medium text-white"
                  >
                    Parcourir le catalogue
                  </button>
                </div>
              ) : (
                historiqueCommandes.map((cmd) => (
                  <article
                    key={cmd.id}
                    className="rounded-xl border border-[#DCE3EE] bg-white p-4 sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-3 border-b border-[#DCE3EE] pb-4 sm:flex-row sm:items-center sm:gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4C5D75]">
                          <span className="chiffres-tabulaires font-semibold text-[#081C3A]">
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
                          <span className="font-medium text-[#081C3A]">
                            {cmd.statut}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#081C3A]">
                          {cmd.client.entreprise || cmd.client.nomComplet} — {cmd.modeLivraison}
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-[#4C5D75]">Total TTC</p>
                        <p className="chiffres-tabulaires text-lg font-semibold text-[#C41E2B]">
                          {formaterMontant(cmd.totalTtcXof, devise)}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-4 divide-y divide-[#DCE3EE] text-sm">
                      {cmd.lignes.map((ligne) => (
                        <li
                          key={ligne.produit.id}
                          className="flex items-center justify-between py-2.5"
                        >
                          <span className="text-[#182942]">
                            {ligne.produit.nom}{' '}
                            <span className="chiffres-tabulaires text-xs text-[#4C5D75]">
                              × {ligne.quantite}
                            </span>
                          </span>
                          <span className="chiffres-tabulaires font-medium text-[#081C3A]">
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

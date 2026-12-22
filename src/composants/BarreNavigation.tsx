import { useMemo, useState } from 'react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { LOGO_KODAN } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import { naviguerVers } from '../magasin/trancheNavigation';
import type { PageActive } from '../modeles/kodan.types';

const LIENS_NAVIGATION: { id: PageActive; libelle: string }[] = [
  { id: 'accueil', libelle: 'Accueil' },
  { id: 'expertises', libelle: 'Expertises' },
  { id: 'catalogue', libelle: 'Catalogue' },
  { id: 'devis', libelle: 'Devis' },
  { id: 'groupe', libelle: 'Groupe' },
  { id: 'contact', libelle: 'Contact' },
];

export function BarreNavigation() {
  const dispatch = utiliserDispatchKodan();
  const pageActive = utiliserSelecteurKodan((e) => e.navigation.pageActive);
  const lignes = utiliserSelecteurKodan((e) => e.panier.lignes);
  const utilisateur = utiliserSelecteurKodan(
    (e) => e.authentification.utilisateur
  );

  const [menuMobileOuvert, definirMenuMobileOuvert] = useState(false);

  const quantitePanier = useMemo(
    () => lignes.reduce((acc, l) => acc + l.quantite, 0),
    [lignes]
  );

  const gererNavigation = (page: PageActive) => {
    dispatch(naviguerVers(page));
    definirMenuMobileOuvert(false);
  };

  const prenomUtilisateur = utilisateur?.nomComplet.split(' ')[0] ?? '';

  return (
    <header className="sticky top-0 z-40 border-b border-[#e8e8e2] bg-[#fbfbf9]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-2 px-4 sm:h-[72px] sm:gap-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Marque KODAN */}
        <button
          type="button"
          onClick={() => gererNavigation('accueil')}
          className="flex shrink-0 cursor-pointer items-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#183b32]"
          aria-label="KODAN — Retour à l'accueil"
        >
          <img
            src={LOGO_KODAN}
            alt="KODAN Groupe d'Intervention"
            referrerPolicy="no-referrer"
            className="h-8 w-auto object-contain sm:h-9 lg:h-10 xl:h-11"
          />
        </button>

        {/* Liens de navigation principale (visibles dès 1024px pour éviter tout débordement) */}
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-8 lg:flex xl:gap-12"
        >
          {LIENS_NAVIGATION.map((lien) => {
            const estActif =
              pageActive === lien.id ||
              ((pageActive === 'detail-service' || pageActive === 'promo-villas') &&
                lien.id === 'expertises') ||
              (pageActive === 'detail-produit' && lien.id === 'catalogue');
            return (
              <button
                key={lien.id}
                type="button"
                onClick={() => gererNavigation(lien.id)}
                className={`relative cursor-pointer py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#183b32] ${
                  estActif
                    ? 'text-[#183b32]'
                    : 'text-[#69736e] hover:text-[#17231f]'
                }`}
              >
                {lien.libelle}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[25px] h-[2px] origin-left bg-[#c5a46d] transition-transform duration-200 ${
                    estActif ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Actions utilisateur : Panier + Connexion + Menu mobile */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => gererNavigation('panier')}
            aria-label={`Ouvrir la page panier (${quantitePanier} article${quantitePanier > 1 ? 's' : ''})`}
            className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors sm:h-9 sm:px-3 ${
              pageActive === 'panier'
                ? 'border-[#183b32] bg-[#183b32] text-[#f7f5ef]'
                : 'border-[#e8e8e2] bg-white text-[#17231f] hover:border-[#183b32] hover:bg-[#f7f5ef]'
            }`}
          >
            <ShoppingBag
              className={`h-4 w-4 ${pageActive === 'panier' ? 'text-[#c5a46d]' : 'text-[#183b32]'}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Panier</span>
            <span
              className={`chiffres-tabulaires font-semibold ${
                pageActive === 'panier' ? 'text-[#c5a46d]' : 'text-[#9a7b45]'
              }`}
            >
              ({quantitePanier})
            </span>
          </button>

          <button
            type="button"
            onClick={() => gererNavigation('connexion')}
            aria-label={utilisateur ? `Espace client de ${utilisateur.nomComplet}` : 'Connexion ou inscription'}
            className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors sm:h-9 sm:px-3.5 ${
              pageActive === 'connexion'
                ? 'bg-[#102820] text-[#f7f5ef]'
                : 'bg-[#183b32] text-[#f7f5ef] hover:bg-[#102820]'
            }`}
          >
            <User className="h-4 w-4 text-[#c5a46d]" aria-hidden="true" />
            <span className="hidden sm:inline">
              {utilisateur ? prenomUtilisateur : 'Connexion'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => definirMenuMobileOuvert((v) => !v)}
            aria-label={menuMobileOuvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuMobileOuvert}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#e8e8e2] bg-white text-[#17231f] lg:hidden"
          >
            {menuMobileOuvert ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Menu mobile & tablette plein confort tactile */}
      {menuMobileOuvert && (
        <div className="border-t border-[#e8e8e2] bg-[#fbfbf9] px-4 py-4 shadow-lg lg:hidden">
          <nav aria-label="Navigation mobile" className="flex flex-col gap-1.5">
            {LIENS_NAVIGATION.map((lien) => {
              const estActif =
                pageActive === lien.id ||
                ((pageActive === 'detail-service' || pageActive === 'promo-villas') &&
                  lien.id === 'expertises') ||
                (pageActive === 'detail-produit' && lien.id === 'catalogue');
              return (
                <button
                  key={lien.id}
                  type="button"
                  onClick={() => gererNavigation(lien.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-md px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    estActif
                      ? 'bg-[#183b32] text-[#f7f5ef]'
                      : 'text-[#17231f] hover:bg-[#f7f5ef]'
                  }`}
                >
                  <span>{lien.libelle}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#e8e8e2] pt-4">
            <button
              type="button"
              onClick={() => gererNavigation('panier')}
              className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md border px-3 text-xs font-semibold ${
                pageActive === 'panier'
                  ? 'border-[#183b32] bg-[#183b32] text-[#f7f5ef]'
                  : 'border-[#e8e8e2] bg-white text-[#17231f]'
              }`}
            >
              <ShoppingBag
                className={`h-4 w-4 ${pageActive === 'panier' ? 'text-[#c5a46d]' : 'text-[#183b32]'}`}
                aria-hidden="true"
              />
              <span>Panier ({quantitePanier})</span>
            </button>
            <button
              type="button"
              onClick={() => gererNavigation('connexion')}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md bg-[#183b32] px-3 text-xs font-semibold text-[#f7f5ef]"
            >
              <User className="h-4 w-4 text-[#c5a46d]" aria-hidden="true" />
              <span className="truncate">
                {utilisateur ? prenomUtilisateur : 'Connexion'}
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

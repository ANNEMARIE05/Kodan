import { useMemo, useState } from 'react';
import {
  Menu,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { LOGO_KODAN } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import { naviguerVers } from '../magasin/trancheNavigation';
import { basculerTiroirPanier } from '../magasin/tranchePanier';
import type { PageActive } from '../modeles/kodan.types';

const LIENS_NAVIGATION: { id: PageActive; libelle: string }[] = [
  { id: 'accueil', libelle: 'Accueil' },
  { id: 'expertises', libelle: 'Expertises' },
  { id: 'catalogue', libelle: 'Catalogue' },
  { id: 'devis', libelle: 'Devis' },
  { id: 'groupe', libelle: 'Groupe' },
];

export function BarreNavigation() {
  const dispatch = utiliserDispatchKodan();
  const pageActive = utiliserSelecteurKodan((e) => e.navigation.pageActive);
  const { lignes } = utiliserSelecteurKodan((e) => e.panier);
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
    <header className="sticky top-0 z-40 border-b border-[#DCE3EE] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-2 px-3 sm:h-20 sm:gap-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Marque KODAN */}
        <button
          type="button"
          onClick={() => gererNavigation('accueil')}
          className="flex shrink-0 cursor-pointer items-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#081C3A]"
          aria-label="KODAN — Retour à l'accueil"
        >
          <img
            src={LOGO_KODAN}
            alt="KODAN Groupe d'Intervention"
            referrerPolicy="no-referrer"
            className="h-11 w-auto object-contain sm:h-16"
          />
        </button>

        {/* Liens de navigation principale */}
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-8 lg:flex xl:gap-12"
        >
          {LIENS_NAVIGATION.map((lien) => {
            const estActif =
              pageActive === lien.id ||
              (pageActive === 'detail-service' && lien.id === 'expertises') ||
              (pageActive === 'detail-produit' && lien.id === 'catalogue');
            return (
              <button
                key={lien.id}
                type="button"
                onClick={() => gererNavigation(lien.id)}
                className={`relative cursor-pointer py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#081C3A] ${
                  estActif
                    ? 'text-[#081C3A]'
                    : 'text-[#4C5D75] hover:text-[#081C3A]'
                }`}
              >
                {lien.libelle}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[29px] h-[2px] origin-left bg-[#C41E2B] transition-transform duration-200 ${
                    estActif ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Actions utilisateur : Panier + Connexion + Menu mobile */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => dispatch(basculerTiroirPanier(true))}
            aria-label={`Ouvrir le panier (${quantitePanier} article${quantitePanier > 1 ? 's' : ''})`}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#DCE3EE] bg-white px-2.5 text-xs font-medium text-[#081C3A] whitespace-nowrap shrink-0 transition-colors hover:border-[#081C3A] hover:bg-[#F6F8FB] sm:px-3"
          >
            <ShoppingBag className="h-4 w-4 text-[#081C3A]" aria-hidden="true" />
            <span className="hidden sm:inline">Panier</span>
            <span className="chiffres-tabulaires font-semibold text-[#C41E2B]">
              ({quantitePanier})
            </span>
          </button>

          <button
            type="button"
            onClick={() => gererNavigation('connexion')}
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors sm:px-3.5 ${
              pageActive === 'connexion'
                ? 'bg-[#C41E2B] text-white'
                : 'bg-[#081C3A] text-white hover:bg-[#C41E2B]'
            }`}
          >
            <User className="h-4 w-4 text-[#E88717]" aria-hidden="true" />
            <span className="max-w-[78px] truncate sm:max-w-none">
              {utilisateur ? prenomUtilisateur : 'Connexion'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => definirMenuMobileOuvert((v) => !v)}
            aria-label={menuMobileOuvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuMobileOuvert}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#DCE3EE] text-[#081C3A] sm:h-10 sm:w-10 lg:hidden"
          >
            {menuMobileOuvert ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Menu mobile / tablette */}
      {menuMobileOuvert && (
        <div className="border-t border-[#DCE3EE] bg-white px-4 py-4 lg:hidden">
          <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
            {LIENS_NAVIGATION.map((lien) => {
              const estActif =
                pageActive === lien.id ||
                (pageActive === 'detail-service' && lien.id === 'expertises') ||
                (pageActive === 'detail-produit' && lien.id === 'catalogue');
              return (
                <button
                  key={lien.id}
                  type="button"
                  onClick={() => gererNavigation(lien.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                    estActif
                      ? 'bg-[#081C3A] text-white'
                      : 'text-[#182942] hover:bg-[#F6F8FB]'
                  }`}
                >
                  <span>{lien.libelle}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

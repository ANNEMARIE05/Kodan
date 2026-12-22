import { LOGO_KODAN } from '../donnees/donneesKodan';
import { utiliserDispatchKodan } from '../magasin/crochets';
import {
  naviguerVers,
  ouvrirPoleDansExpertises,
} from '../magasin/trancheNavigation';
import type { IdentifiantPole, PageActive } from '../modeles/kodan.types';

export function PiedDePage() {
  const dispatch = utiliserDispatchKodan();

  const allerPage = (page: PageActive) => {
    dispatch(naviguerVers(page));
  };

  const allerPole = (pole: IdentifiantPole) => {
    dispatch(ouvrirPoleDansExpertises(pole));
  };

  return (
    <footer className="border-t border-[#C5A059]/20 bg-[#111513] text-[#F4F1EA]">
      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Identité KODAN */}
          <div className="space-y-4">
            <div className="inline-block rounded-sm border border-[#C5A059]/30 bg-[#FAF8F4] px-4 py-2.5">
              <img
                src={LOGO_KODAN}
                alt="KODAN Groupe d'Intervention"
                referrerPolicy="no-referrer"
                className="h-11 w-auto object-contain"
              />
            </div>
            <p className="text-sm leading-relaxed text-[#C7CBC6] tracking-[0.01em]">
              KODAN — Groupe d’Intervention. Les professionnels de la sécurité et de
              l’intervention, de l’ingénierie immobilière et de la distribution
              internationale.
            </p>
          </div>

          {/* Domaines d'Activité Stratégiques */}
          <div>
            <h3 className="mb-4 text-base font-semibold text-[#F4F1EA]">
              Pôles d’activité
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C7CBC6]">
              <li>
                <button
                  type="button"
                  onClick={() => allerPole('securite')}
                  className="cursor-pointer transition-colors hover:text-[#C5A059]"
                >
                  01. Pôle Sécurité & Maritime
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPole('immobilier')}
                  className="cursor-pointer transition-colors hover:text-[#C5A059]"
                >
                  02. Pôle Immobilier & BTP
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPole('distribution')}
                  className="cursor-pointer transition-colors hover:text-[#C5A059]"
                >
                  03. Pôle Distribution & Import-Export
                </button>
              </li>
            </ul>
          </div>

          {/* Navigation rapide */}
          <div>
            <h3 className="mb-4 text-base font-semibold text-[#F4F1EA]">
              Accès direct
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C7CBC6]">
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('promo-villas')}
                  className="cursor-pointer transition-colors hover:text-[#C5A059]"
                >
                  Promo 12 Villas Duplex (Bingerville)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('catalogue')}
                  className="cursor-pointer transition-colors hover:text-[#C5A059]"
                >
                  Catalogue & Commande en ligne
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('devis')}
                  className="cursor-pointer transition-colors hover:text-[#C5A059]"
                >
                  Simulateur de devis sur mesure
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('groupe')}
                  className="cursor-pointer transition-colors hover:text-[#C5A059]"
                >
                  Présentation du Groupe KODAN
                </button>
              </li>
            </ul>
          </div>

          {/* Coordonnées */}
          <div>
            <h3 className="mb-4 text-base font-semibold text-[#F4F1EA]">
              Direction & Permanence
            </h3>
            <div className="space-y-2 text-sm text-[#C7CBC6]">
              <p>Centre Opérationnel KODAN — Quartier d’Affaires</p>
              <p className="chiffres-tabulaires text-[#F4F1EA]">+228 22 40 00 88</p>
              <p className="text-[#C5A059]">contact@kodan-groupe.com</p>
              <p className="text-xs text-[#9CA39E]">
                Astreinte intervention et supervision 24h/24, 7j/7
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#9CA39E] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} KODAN — Groupe d’Intervention. Tous droits réservés.</p>
          <p className="text-[#C5A059]/90">Sécurité · Immobilier · Distribution</p>
        </div>
      </div>
    </footer>
  );
}

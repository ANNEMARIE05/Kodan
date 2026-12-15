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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allerPole = (pole: IdentifiantPole) => {
    dispatch(ouvrirPoleDansExpertises(pole));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#18335E] bg-[#081C3A] text-white">
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {/* Identité KODAN */}
          <div className="space-y-4">
            <div className="inline-block rounded-md bg-white px-3 py-2">
              <img
                src={LOGO_KODAN}
                alt="KODAN Groupe d'Intervention"
                referrerPolicy="no-referrer"
                className="h-14 w-auto object-contain"
              />
            </div>
            <p className="text-sm leading-relaxed text-slate-300 tracking-[0.01em]">
              KODAN — Groupe d’Intervention. Les professionnels de la sécurité et de
              l’intervention, de l’ingénierie immobilière et de la distribution
              internationale.
            </p>
          </div>

          {/* Domaines d'Activité Stratégiques */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-white">
              Pôles d’activité
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => allerPole('securite')}
                  className="cursor-pointer transition-colors hover:text-[#E88717]"
                >
                  01. Pôle Sécurité & Maritime
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPole('immobilier')}
                  className="cursor-pointer transition-colors hover:text-[#E88717]"
                >
                  02. Pôle Immobilier & BTP
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPole('distribution')}
                  className="cursor-pointer transition-colors hover:text-[#E88717]"
                >
                  03. Pôle Distribution & Import-Export
                </button>
              </li>
            </ul>
          </div>

          {/* Navigation rapide */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-white">
              Accès direct
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('catalogue')}
                  className="cursor-pointer transition-colors hover:text-[#E88717]"
                >
                  Catalogue & Commande en ligne
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('devis')}
                  className="cursor-pointer transition-colors hover:text-[#E88717]"
                >
                  Simulateur de devis sur mesure
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('groupe')}
                  className="cursor-pointer transition-colors hover:text-[#E88717]"
                >
                  Présentation du Groupe KODAN
                </button>
              </li>
            </ul>
          </div>

          {/* Coordonnées */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-white">
              Direction & Permanence
            </h3>
            <div className="space-y-2 text-sm text-slate-300">
              <p>Centre Opérationnel KODAN — Quartier d’Affaires</p>
              <p className="chiffres-tabulaires text-slate-200">+228 22 40 00 88</p>
              <p className="text-slate-200">contact@kodan-groupe.com</p>
              <p className="text-xs text-slate-400">
                Astreinte intervention et supervision 24h/24, 7j/7
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} KODAN — Groupe d’Intervention. Tous droits réservés.</p>
          <p>Sécurité · Immobilier · Distribution</p>
        </div>
      </div>
    </footer>
  );
}

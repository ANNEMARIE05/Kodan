import { MessageCircle } from 'lucide-react';
import { INFOS_CONTACT_KODAN, LOGO_KODAN } from '../donnees/donneesKodan';
import { utiliserDispatchKodan } from '../magasin/crochets';
import {
  naviguerVers,
  ouvrirPoleDansExpertises,
} from '../magasin/trancheNavigation';
import type { IdentifiantPole, PageActive } from '../modeles/kodan.types';
import {
  construireLienWhatsApp,
  construireMessageDirect,
} from '../services/whatsapp';

export function PiedDePage() {
  const dispatch = utiliserDispatchKodan();

  const allerPage = (page: PageActive) => {
    dispatch(naviguerVers(page));
  };

  const allerPole = (pole: IdentifiantPole) => {
    dispatch(ouvrirPoleDansExpertises(pole));
  };

  return (
    <footer className="border-t border-[#c5a46d]/20 bg-[#102820] text-[#f7f5ef]">
      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Identité KODAN */}
          <div className="space-y-4">
            <div className="inline-block rounded-sm border border-[#c5a46d]/30 bg-[#fbfbf9] px-4 py-2.5">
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
            <h3 className="mb-4 text-base font-semibold text-[#f7f5ef]">
              Pôles d’activité
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C7CBC6]">
              <li>
                <button
                  type="button"
                  onClick={() => allerPole('securite')}
                  className="cursor-pointer transition-colors hover:text-[#c5a46d]"
                >
                  01. Pôle Sécurité & Maritime
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPole('immobilier')}
                  className="cursor-pointer transition-colors hover:text-[#c5a46d]"
                >
                  02. Pôle Immobilier & BTP
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPole('distribution')}
                  className="cursor-pointer transition-colors hover:text-[#c5a46d]"
                >
                  03. Pôle Distribution & Import-Export
                </button>
              </li>
            </ul>
          </div>

          {/* Navigation rapide */}
          <div>
            <h3 className="mb-4 text-base font-semibold text-[#f7f5ef]">
              Accès direct
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C7CBC6]">
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('promo-villas')}
                  className="cursor-pointer transition-colors hover:text-[#c5a46d]"
                >
                  Promo 12 Villas Duplex (Bingerville)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('catalogue')}
                  className="cursor-pointer transition-colors hover:text-[#c5a46d]"
                >
                  Catalogue & Commande en ligne
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('devis')}
                  className="cursor-pointer transition-colors hover:text-[#c5a46d]"
                >
                  Simulateur de devis sur mesure
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('groupe')}
                  className="cursor-pointer transition-colors hover:text-[#c5a46d]"
                >
                  Présentation du Groupe KODAN
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => allerPage('contact')}
                  className="cursor-pointer transition-colors hover:text-[#c5a46d]"
                >
                  Contact & WhatsApp direct
                </button>
              </li>
            </ul>
          </div>

          {/* Coordonnées */}
          <div>
            <h3 className="mb-4 text-base font-semibold text-[#f7f5ef]">
              Direction & Permanence
            </h3>
            <div className="space-y-2 text-sm text-[#C7CBC6]">
              <p>{INFOS_CONTACT_KODAN.localisation}</p>
              <p className="chiffres-tabulaires text-[#f7f5ef]">
                {INFOS_CONTACT_KODAN.telephoneAffiche}
              </p>
              <p className="text-[#c5a46d]">{INFOS_CONTACT_KODAN.email}</p>
              <p className="text-xs text-[#9CA39E]">
                {INFOS_CONTACT_KODAN.horaires}
              </p>
              <div className="pt-2">
                <a
                  href={construireLienWhatsApp(construireMessageDirect())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm border border-[#c5a46d]/40 bg-[#183b32] px-3.5 py-2 text-xs font-semibold text-[#f7f5ef] transition-colors hover:bg-[#c5a46d] hover:text-[#17231f]"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Écrire sur WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#9CA39E] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} KODAN — Groupe d’Intervention. Tous droits réservés.</p>
          <p className="text-[#c5a46d]/90">Sécurité · Immobilier · Distribution</p>
        </div>
      </div>
    </footer>
  );
}

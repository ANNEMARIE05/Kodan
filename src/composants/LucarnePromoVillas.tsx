import { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { IMAGES_PROMO_VILLAS, PROGRAMME_12_VILLAS } from '../donnees/donneesKodan';
import { utiliserDispatchKodan } from '../magasin/crochets';
import { naviguerVers } from '../magasin/trancheNavigation';
import { ImageResiliente } from './ImageResiliente';
import { PlansVillaDuplexSvg } from './PlansVillaDuplexSvg';

interface ProprietesLucarnePromoVillas {
  variante?: 'accueil' | 'expertises';
}

/**
 * Lucarne Immobilier KODAN : mise en avant architecturale dédiée au programme
 * de 12 Villas Duplex d'Exception à Bingerville — Village Anan.
 */
export function LucarnePromoVillas({
  variante = 'accueil',
}: ProprietesLucarnePromoVillas) {
  const dispatch = utiliserDispatchKodan();
  const [ongletVisuel, definirOngletVisuel] = useState<'facade' | 'plans'>('facade');

  const ouvrirProgramme = () => {
    dispatch(naviguerVers('promo-villas'));
  };

  return (
    <section
      aria-label="Lucarne Immobilier — Programme 12 Villas Duplex KODAN"
      className={
        variante === 'accueil'
          ? 'border-t border-[#E2DBD0] bg-[#FAF8F4] py-14 sm:py-20'
          : 'border-b border-[#E2DBD0] bg-[#FAF8F4] py-10 sm:py-12'
      }
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch overflow-hidden rounded-sm border border-[#E2DBD0]/55 bg-[#111513] text-[#F4F1EA] lg:grid-cols-12">
          {/* Colonne gauche : Présentation éditoriale & chiffres clés */}
          <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-6 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#C5A059]">
                <span className="font-semibold">Lucarne Immobilier</span>
                <span aria-hidden="true">·</span>
                <span className="chiffres-tabulaires">{PROGRAMME_12_VILLAS.code}</span>
              </div>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#F4F1EA] sm:text-3xl lg:text-4xl">
                12 Villas Duplex d’Exception à Bingerville
              </h2>

              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#C5A059]">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {PROGRAMME_12_VILLAS.localisation} · À{' '}
                  {PROGRAMME_12_VILLAS.chiffres.tempsAcces} du centre-ville
                </span>
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#D4D8D2] tracking-[0.01em]">
                {PROGRAMME_12_VILLAS.accroche}
              </p>

              {/* Bandeau chiffres issus du dossier */}
              <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-6 sm:grid-cols-4">
                <div className="rounded-sm border border-[#C5A059]/20 bg-[#123A2D] p-3">
                  <dt className="text-[11px] text-[#CBD3CE]">Collection</dt>
                  <dd className="chiffres-tabulaires mt-1 text-xl font-semibold text-[#C5A059]">
                    {PROGRAMME_12_VILLAS.chiffres.unites}
                  </dd>
                  <dd className="text-[11px] text-[#E7E5DE]">Villas Duplex</dd>
                </div>

                <div className="rounded-sm border border-white/10 bg-white/5 p-3">
                  <dt className="text-[11px] text-[#CBD3CE]">Foncier total</dt>
                  <dd className="chiffres-tabulaires mt-1 text-base font-semibold text-[#F4F1EA]">
                    {PROGRAMME_12_VILLAS.chiffres.superficieTotale}
                  </dd>
                  <dd className="text-[11px] text-[#C7CBC6]">Domaine privé</dd>
                </div>

                <div className="rounded-sm border border-white/10 bg-white/5 p-3">
                  <dt className="text-[11px] text-[#CBD3CE]">Parcelles</dt>
                  <dd className="chiffres-tabulaires mt-1 text-base font-semibold text-[#F4F1EA]">
                    {PROGRAMME_12_VILLAS.chiffres.parcelles}
                  </dd>
                  <dd className="text-[11px] text-[#C7CBC6]">Lots variés</dd>
                </div>

                <div className="rounded-sm border border-white/10 bg-white/5 p-3">
                  <dt className="text-[11px] text-[#CBD3CE]">Surface utile</dt>
                  <dd className="chiffres-tabulaires mt-1 text-base font-semibold text-[#F4F1EA]">
                    {PROGRAMME_12_VILLAS.chiffres.surfaceUtile}
                  </dd>
                  <dd className="text-[11px] text-[#C7CBC6]">Moyenne / villa</dd>
                </div>
              </dl>
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-white/15 pt-6 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={ouvrirProgramme}
                className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C5A059] px-5 py-3 text-sm font-semibold text-[#111513] transition-colors hover:bg-[#F4F1EA] sm:w-auto sm:whitespace-nowrap"
              >
                <span>Découvrir le programme complet</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => dispatch(naviguerVers('devis'))}
                className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-md border border-[#C5A059]/35 bg-[#123A2D]/80 px-5 py-3 text-xs font-medium text-[#F4F1EA] transition-colors hover:bg-[#F4F1EA] hover:text-[#111513] sm:w-auto sm:whitespace-nowrap"
              >
                Demander le dossier & tarifs
              </button>
            </div>
          </div>

          {/* Colonne droite : Visuels extraits du dossier (Façade / Plans RDC & Étage) */}
          <div className="relative flex flex-col bg-[#123A2D] lg:col-span-6">
            <div className="relative min-h-[280px] flex-1 overflow-hidden sm:min-h-[360px]">
              {ongletVisuel === 'facade' ? (
                <ImageResiliente
                  src={IMAGES_PROMO_VILLAS.facade}
                  alt="Façade architecturale des 12 Villas Duplex KODAN à Bingerville Village Anan"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-white p-4 pb-16 sm:p-6 sm:pb-16">
                  <PlansVillaDuplexSvg compact />
                </div>
              )}

              {/* Sélecteur rapide Façade / Plans */}
              <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2 sm:right-5 sm:bottom-4 sm:left-5">
                <div className="inline-flex rounded-md border border-[#C5A059]/30 bg-[#111513]/85 p-1 backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={() => definirOngletVisuel('facade')}
                    className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                      ongletVisuel === 'facade'
                        ? 'bg-[#C5A059] text-[#111513]'
                        : 'text-[#F4F1EA] hover:text-[#C5A059]'
                    }`}
                  >
                    Façade duplex
                  </button>
                  <button
                    type="button"
                    onClick={() => definirOngletVisuel('plans')}
                    className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                      ongletVisuel === 'plans'
                        ? 'bg-[#C5A059] text-[#111513]'
                        : 'text-[#F4F1EA] hover:text-[#C5A059]'
                    }`}
                  >
                    Plans RDC & Étage
                  </button>
                </div>

                <span className="hidden rounded-sm bg-[#111513]/80 px-2.5 py-1 text-[11px] font-medium text-[#E7E5DE] backdrop-blur-sm sm:inline-block">
                  Domaine sécurisé KODAN
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

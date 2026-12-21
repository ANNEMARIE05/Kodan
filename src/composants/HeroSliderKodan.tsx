import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  animerBarreProgressionAnimeJs,
  animerTransitionSlideGsap,
} from '../animations/moteurAnimations';
import { SLIDES_HERO } from '../donnees/donneesKodan';
import { utiliserDispatchKodan } from '../magasin/crochets';
import {
  naviguerVers,
  ouvrirPoleDansExpertises,
} from '../magasin/trancheNavigation';
import { ImageResiliente } from './ImageResiliente';

const DUREE_SLIDE_MS = 6500;

export function HeroSliderKodan() {
  const dispatch = utiliserDispatchKodan();
  const [indexActif, definirIndexActif] = useState(0);
  const [enLectureAuto, definirEnLectureAuto] = useState(true);
  const conteneurSlideRef = useRef<HTMLDivElement>(null);
  const barreProgressionRef = useRef<HTMLDivElement>(null);

  const slideActif = SLIDES_HERO[indexActif];

  const allerSlideSuivant = () => {
    definirIndexActif((i) => (i + 1) % SLIDES_HERO.length);
  };

  const allerSlidePrecedent = () => {
    definirIndexActif((i) => (i - 1 + SLIDES_HERO.length) % SLIDES_HERO.length);
  };

  useEffect(() => {
    const nettoyer = animerTransitionSlideGsap(
      conteneurSlideRef.current,
      indexActif,
      DUREE_SLIDE_MS
    );
    return () => {
      nettoyer?.();
    };
  }, [indexActif]);

  useEffect(() => {
    if (!enLectureAuto) return;
    const animBarre = animerBarreProgressionAnimeJs(
      barreProgressionRef.current,
      DUREE_SLIDE_MS
    );
    const minuteur = window.setInterval(() => {
      definirIndexActif((i) => (i + 1) % SLIDES_HERO.length);
    }, DUREE_SLIDE_MS);

    return () => {
      window.clearInterval(minuteur);
      animBarre?.revert();
    };
  }, [indexActif, enLectureAuto]);

  return (
    <section
      aria-label="Présentation des pôles KODAN"
      className="relative overflow-hidden bg-[#111513] text-[#F4F1EA]"
    >
      <div
        ref={conteneurSlideRef}
        className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[660px]"
      >
        {/* Média 16:9 plein cadre avec zoom/dézoom Ken Burns lent et volet de barres GSAP */}
        <div className="absolute inset-0 overflow-hidden">
          <div data-hero-image className="h-full w-full">
            <ImageResiliente
              key={slideActif.id}
              src={slideActif.image}
              alt={slideActif.titre}
              className="h-full w-full object-cover"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#111513]/96 via-[#111513]/82 to-[#123A2D]/35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#111513]/92 via-transparent to-[#111513]/25"
          />
          {/* Volet de 5 barres architecturales qui s'efface en cascade à chaque slide */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 grid grid-cols-5"
          >
            {[0, 1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                data-hero-barre
                className={`h-full w-full scale-y-0 border-r border-[#C5A059]/15 ${
                  idx % 2 === 0 ? 'bg-[#111513]' : 'bg-[#123A2D]'
                }`}
              >
                <span className="block h-1 w-full bg-[#C5A059]" />
              </div>
            ))}
          </div>
        </div>

        {/* Contenu principal */}
        <div className="relative z-10 mx-auto flex min-h-[540px] max-w-[1320px] flex-col justify-between px-4 py-8 sm:min-h-[600px] sm:px-6 sm:py-12 lg:min-h-[660px] lg:px-8 lg:py-16">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C5A059]/25 pb-3.5 text-xs text-[#D5D3CB]">
            <span className="chiffres-tabulaires font-medium text-[#C5A059]">
              {slideActif.indexEditorial}
            </span>
            <span className="text-right">{slideActif.surTitre}</span>
          </div>

          <div className="my-auto grid items-end gap-8 py-7 sm:py-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <div data-hero-anime className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-[1px] w-7 bg-[#C5A059]"
                />
                <p className="text-xs font-medium text-[#C5A059] tracking-[0.04em]">
                  KODAN — Groupe d’Intervention
                </p>
              </div>

              <h1
                data-hero-anime
                className="mt-3.5 max-w-3xl text-[clamp(1.75rem,6vw,3.75rem)] leading-[1.1] font-semibold tracking-tight text-[#F4F1EA]"
              >
                {slideActif.titre}
              </h1>

              <p
                data-hero-anime
                className="mt-4 max-w-2xl text-sm leading-relaxed text-[#D7D9D4] sm:mt-5 sm:text-base lg:text-lg tracking-[0.01em]"
              >
                {slideActif.sousTitre}
              </p>

              <div
                data-hero-anime
                className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    dispatch(ouvrirPoleDansExpertises(slideActif.pole));
                  }}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-md border border-[#C5A059]/50 bg-[#123A2D] px-5 py-3 text-sm font-medium text-[#F4F1EA] transition-colors duration-150 hover:bg-[#C5A059] hover:text-[#111513] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059] sm:w-auto sm:px-6 sm:whitespace-nowrap"
                >
                  <span>{slideActif.libelleAction}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    dispatch(naviguerVers('devis'));
                  }}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#F4F1EA]/30 bg-[#111513]/40 px-5 py-3 text-sm font-medium text-[#F4F1EA] backdrop-blur-xs transition-colors duration-150 hover:border-[#C5A059] hover:bg-[#F4F1EA] hover:text-[#111513] sm:w-auto sm:whitespace-nowrap"
                >
                  <span>Configurer un devis</span>
                </button>
              </div>
            </div>

            {/* Encart architectural émeraude (compact sur mobile, carte latérale sur desktop) */}
            <div
              data-hero-anime
              className="rounded-sm border border-[#C5A059]/15 bg-[#123A2D]/85 p-4 backdrop-blur-sm sm:p-6 lg:col-span-4"
            >
              <p className="chiffres-tabulaires text-2xl font-semibold text-[#C5A059] sm:text-3xl">
                {slideActif.metriqueValeur}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#E7E5DE] sm:mt-2 sm:text-sm">
                {slideActif.metriqueLibelle}
              </p>
            </div>
          </div>

          {/* Contrôles du slider */}
          <div className="flex flex-col gap-3.5 border-t border-[#C5A059]/20 pt-4 sm:flex-row sm:items-center sm:justify-between sm:pt-5">
            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              {SLIDES_HERO.map((slide, idx) => {
                const actif = idx === indexActif;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => definirIndexActif(idx)}
                    className={`min-h-[40px] cursor-pointer rounded-md px-2 py-2 text-center text-[11px] font-medium transition-colors sm:min-h-0 sm:px-3.5 sm:text-xs sm:whitespace-nowrap sm:shrink-0 ${
                      actif
                        ? 'bg-[#C5A059] text-[#111513]'
                        : 'border border-white/15 bg-white/5 text-[#E3E1DA] hover:bg-white/15'
                    }`}
                  >
                    {idx === 0
                      ? '01. Sécurité'
                      : idx === 1
                        ? '02. Immobilier'
                        : '03. Distribution'}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => definirEnLectureAuto((v) => !v)}
                aria-label={
                  enLectureAuto
                    ? 'Mettre en pause le diaporama'
                    : 'Reprendre le diaporama'
                }
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#C5A059]/30 bg-[#111513]/50 text-[#F4F1EA] transition-colors hover:bg-[#C5A059] hover:text-[#111513]"
              >
                {enLectureAuto ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={allerSlidePrecedent}
                aria-label="Diapositive précédente"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#C5A059]/30 bg-[#111513]/50 text-[#F4F1EA] transition-colors hover:bg-[#C5A059] hover:text-[#111513]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={allerSlideSuivant}
                aria-label="Diapositive suivante"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#C5A059]/30 bg-[#111513]/50 text-[#F4F1EA] transition-colors hover:bg-[#C5A059] hover:text-[#111513]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Barre de progression anime.js en pied de slider */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1 bg-white/10"
        >
          <div
            ref={barreProgressionRef}
            className="h-full w-full origin-left bg-[#C5A059]"
          />
        </div>
      </div>
    </section>
  );
}

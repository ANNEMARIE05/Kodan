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
      className="relative overflow-hidden bg-[#081C3A] text-white"
    >
      <div
        ref={conteneurSlideRef}
        className="relative min-h-[500px] sm:min-h-[580px] lg:min-h-[650px]"
      >
        {/* Média 16:9 plein cadre avec zoom cinématique et volet de barres GSAP */}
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
            className="absolute inset-0 bg-gradient-to-r from-[#081C3A]/95 via-[#081C3A]/78 to-[#081C3A]/35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#081C3A]/90 via-transparent to-[#081C3A]/20"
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
                className="h-full w-full scale-y-0 border-r border-white/10 bg-[#081C3A]"
              >
                <span
                  className={`block h-1 w-full ${
                    idx % 2 === 0 ? 'bg-[#C41E2B]' : 'bg-[#E88717]'
                  }`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Contenu principal */}
        <div className="relative z-10 mx-auto flex min-h-[500px] max-w-[1320px] flex-col justify-between px-4 py-8 sm:min-h-[580px] sm:px-6 sm:py-12 lg:min-h-[650px] lg:px-8 lg:py-16">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3.5 text-[11px] text-slate-300 sm:pb-4 sm:text-xs">
            <span className="chiffres-tabulaires font-medium text-[#E88717]">
              {slideActif.indexEditorial}
            </span>
            <span className="text-right">{slideActif.surTitre}</span>
          </div>

          <div className="my-auto grid items-end gap-6 py-6 sm:gap-10 sm:py-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p
                data-hero-anime
                className="text-xs font-medium text-[#E88717] tracking-[0.01em] sm:text-sm"
              >
                KODAN — Groupe d’Intervention
              </p>

              <h1
                data-hero-anime
                className="mt-2.5 max-w-3xl text-[clamp(1.75rem,5.5vw,3.75rem)] leading-[1.12] font-semibold tracking-tight text-white sm:mt-3 sm:leading-[1.08]"
              >
                {slideActif.titre}
              </h1>

              <p
                data-hero-anime
                className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-200 sm:mt-5 sm:text-base md:text-lg tracking-[0.01em]"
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
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-md bg-[#C41E2B] px-5 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#E88717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto sm:px-6 sm:whitespace-nowrap"
                >
                  <span>{slideActif.libelleAction}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    dispatch(naviguerVers('devis'));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-white/30 bg-white/10 px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition-colors duration-150 hover:bg-white hover:text-[#081C3A] sm:w-auto sm:whitespace-nowrap"
                >
                  <span>Configurer un devis</span>
                </button>
              </div>
            </div>

            {/* Repère quantitatif discret côté droit */}
            <div
              data-hero-anime
              className="hidden border-t border-white/20 pt-5 lg:col-span-4 lg:block"
            >
              <p className="chiffres-tabulaires text-3xl font-semibold text-white">
                {slideActif.metriqueValeur}
              </p>
              <p className="mt-1.5 text-sm text-slate-300">
                {slideActif.metriqueLibelle}
              </p>
            </div>
          </div>

          {/* Contrôles du slider */}
          <div className="flex flex-col gap-3 border-t border-white/15 pt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-5">
            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              {SLIDES_HERO.map((slide, idx) => {
                const actif = idx === indexActif;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => definirIndexActif(idx)}
                    className={`cursor-pointer truncate rounded-md px-2 py-2 text-center text-[11px] font-medium transition-colors sm:px-3.5 sm:text-xs sm:whitespace-nowrap ${
                      actif
                        ? 'bg-white text-[#081C3A]'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => definirEnLectureAuto((v) => !v)}
                aria-label={
                  enLectureAuto
                    ? 'Mettre en pause le diaporama'
                    : 'Reprendre le diaporama'
                }
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#081C3A]"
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
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#081C3A]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={allerSlideSuivant}
                aria-label="Diapositive suivante"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#081C3A]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Barre de progression anime.js en pied de slider */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1 bg-white/15"
        >
          <div
            ref={barreProgressionRef}
            className="h-full w-full origin-left bg-[#E88717]"
          />
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  animerBarreProgressionAnimeJs,
  animerTransitionSlideGsap,
} from '../animations/moteurAnimations';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import {
  naviguerVers,
  ouvrirPoleDansExpertises,
} from '../magasin/trancheNavigation';
import { ImageResiliente } from './ImageResiliente';

const DUREE_SLIDE_MS = 12000;
const DUREE_REPRISE_MIN_MS = 2500;

export function HeroSliderKodan() {
  const dispatch = utiliserDispatchKodan();
  const slidesHero = utiliserSelecteurKodan(
    (e) => e.backoffice.contenuEditorial?.slidesHero ?? []
  );
  const [indexActif, definirIndexActif] = useState(0);
  const [enLectureAuto, definirEnLectureAuto] = useState(true);
  const [estSurvole, definirEstSurvole] = useState(false);
  const [aFocus, definirAFocus] = useState(false);
  const conteneurSlideRef = useRef<HTMLDivElement>(null);
  const barreProgressionRef = useRef<HTMLDivElement>(null);
  const progressionRef = useRef(0);

  const slideActif = slidesHero[indexActif];
  const lectureActive =
    slidesHero.length > 0 && enLectureAuto && !estSurvole && !aFocus;

  const changerSlide = (nouvelIndex: number) => {
    progressionRef.current = 0;
    definirIndexActif(nouvelIndex);
  };

  const allerSlideSuivant = () => {
    if (slidesHero.length === 0) return;
    progressionRef.current = 0;
    definirIndexActif((i) => (i + 1) % slidesHero.length);
  };

  const allerSlidePrecedent = () => {
    if (slidesHero.length === 0) return;
    progressionRef.current = 0;
    definirIndexActif((i) => (i - 1 + slidesHero.length) % slidesHero.length);
  };

  useEffect(() => {
    progressionRef.current = 0;
    if (barreProgressionRef.current) {
      barreProgressionRef.current.style.transform = 'scaleX(0)';
    }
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
    const barre = barreProgressionRef.current;

    if (!lectureActive) {
      if (barre) {
        barre.style.transform = `scaleX(${progressionRef.current})`;
      }
      return;
    }

    const depart = progressionRef.current;
    const tempsRestant = Math.max(
      DUREE_REPRISE_MIN_MS,
      Math.round((1 - depart) * DUREE_SLIDE_MS)
    );
    const debut = Date.now();

    const animBarre = animerBarreProgressionAnimeJs(barre, tempsRestant, depart);
    const minuteur = window.setTimeout(() => {
      progressionRef.current = 0;
      definirIndexActif((i) => (i + 1) % slidesHero.length);
    }, tempsRestant);

    return () => {
      window.clearTimeout(minuteur);
      const ecoule = Date.now() - debut;
      const avancement = Math.min(1, ecoule / tempsRestant);
      progressionRef.current = Math.min(1, depart + avancement * (1 - depart));
      animBarre?.revert();
      if (barre) {
        barre.style.transform = `scaleX(${progressionRef.current})`;
      }
    };
  }, [indexActif, lectureActive, slidesHero.length]);

  if (!slideActif) {
    return (
      <section className="min-h-[420px] bg-[#102820]" aria-busy="true" />
    );
  }

  return (
    <section
      aria-label="Présentation des pôles KODAN"
      onMouseEnter={() => definirEstSurvole(true)}
      onMouseLeave={() => definirEstSurvole(false)}
      onFocusCapture={() => definirAFocus(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          definirAFocus(false);
        }
      }}
      className="relative overflow-hidden bg-[#102820] text-[#f7f5ef]"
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
            className="absolute inset-0 bg-gradient-to-r from-[#102820]/96 via-[#102820]/82 to-[#183b32]/35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#102820]/92 via-transparent to-[#102820]/25"
          />
          {/* Voile cinématique doux lors du changement de diapositive */}
          <div
            aria-hidden="true"
            data-hero-voile
            className="pointer-events-none absolute inset-0 z-10 bg-[#102820] opacity-0"
          />
        </div>

        {/* Contenu principal */}
        <div className="relative z-10 mx-auto flex min-h-[540px] max-w-[1320px] flex-col justify-between px-4 py-8 sm:min-h-[600px] sm:px-6 sm:py-12 lg:min-h-[660px] lg:px-8 lg:py-16">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c5a46d]/25 pb-3.5 text-xs text-[#D5D3CB]">
            <span className="chiffres-tabulaires font-medium text-[#c5a46d]">
              {slideActif.indexEditorial}
            </span>
            <span className="text-right">{slideActif.surTitre}</span>
          </div>

          <div className="my-auto grid items-end gap-8 py-7 sm:py-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <div data-hero-anime className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-[1px] w-7 bg-[#c5a46d]"
                />
                <p className="text-xs font-medium text-[#c5a46d] tracking-[0.04em]">
                  KODAN — Groupe d’Intervention
                </p>
              </div>

              <h1
                data-hero-anime
                className="mt-3.5 max-w-3xl text-[clamp(1.75rem,6vw,3.75rem)] leading-[1.1] font-semibold tracking-tight text-[#f7f5ef]"
              >
                {slideActif.titre}
              </h1>

              <p
                data-hero-anime
                className="mt-4 max-w-2xl text-sm leading-relaxed text-[#e6e9e5] sm:mt-5 sm:text-base lg:text-lg tracking-[0.01em]"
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
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-md border border-[#c5a46d]/50 bg-[#183b32] px-5 py-3 text-sm font-medium text-[#f7f5ef] transition-colors duration-150 hover:bg-[#c5a46d] hover:text-[#102820] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5a46d] sm:w-auto sm:px-6 sm:whitespace-nowrap"
                >
                  <span>{slideActif.libelleAction}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    dispatch(naviguerVers('devis'));
                  }}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#f7f5ef]/30 bg-[#102820]/40 px-5 py-3 text-sm font-medium text-[#f7f5ef] backdrop-blur-xs transition-colors duration-150 hover:border-[#c5a46d] hover:bg-[#f7f5ef] hover:text-[#102820] sm:w-auto sm:whitespace-nowrap"
                >
                  <span>Configurer un devis</span>
                </button>
              </div>
            </div>

            {/* Encart architectural émeraude (compact sur mobile, carte latérale sur desktop) */}
            <div
              data-hero-anime
              className="rounded-sm border border-[#c5a46d]/15 bg-[#183b32]/85 p-4 backdrop-blur-sm sm:p-6 lg:col-span-4"
            >
              <p className="chiffres-tabulaires text-2xl font-semibold text-[#c5a46d] sm:text-3xl">
                {slideActif.metriqueValeur}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#E7E5DE] sm:mt-2 sm:text-sm">
                {slideActif.metriqueLibelle}
              </p>
            </div>
          </div>

          {/* Contrôles du slider */}
          <div className="flex flex-col gap-3.5 border-t border-[#c5a46d]/20 pt-4 sm:flex-row sm:items-center sm:justify-between sm:pt-5">
            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              {slidesHero.map((slide, idx) => {
                const actif = idx === indexActif;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => changerSlide(idx)}
                    className={`min-h-[40px] cursor-pointer rounded-md px-2 py-2 text-center text-[11px] font-medium transition-colors sm:min-h-0 sm:px-3.5 sm:text-xs sm:whitespace-nowrap sm:shrink-0 ${
                      actif
                        ? 'bg-[#c5a46d] text-[#102820]'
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
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#c5a46d]/30 bg-[#102820]/50 text-[#f7f5ef] transition-colors hover:bg-[#c5a46d] hover:text-[#102820]"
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
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#c5a46d]/30 bg-[#102820]/50 text-[#f7f5ef] transition-colors hover:bg-[#c5a46d] hover:text-[#102820]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={allerSlideSuivant}
                aria-label="Diapositive suivante"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#c5a46d]/30 bg-[#102820]/50 text-[#f7f5ef] transition-colors hover:bg-[#c5a46d] hover:text-[#102820]"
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
            className="h-full w-full origin-left bg-[#c5a46d]"
          />
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefereMouvementReduit } from '../animations/moteurAnimations';
import { LOGO_KODAN } from '../donnees/donneesKodan';

type ModeRideau = 'barres' | 'carreaux';

interface ProprietesRideauTransition {
  cleRoute: string;
  mode: ModeRideau;
  auMilieuTransition: () => void;
}

const NOMBRE_BARRES = 6;
const LIGNES_CARREAUX = 4;
const COLONNES_CARREAUX = 6;
const TOTAL_CARREAUX = LIGNES_CARREAUX * COLONNES_CARREAUX;

/**
 * Rideau de transition spectaculaire GSAP entre les pages :
 * - Mode 'barres' : 6 barres architecturales verticales balayant l'écran en cascade
 * - Mode 'carreaux' : mosaïque 6×4 de carreaux surgissant en onde depuis le centre
 */
export function RideauTransitionGsap({
  cleRoute,
  mode,
  auMilieuTransition,
}: ProprietesRideauTransition) {
  const [actif, definirActif] = useState(false);
  const [modeAffiche, definirModeAffiche] = useState<ModeRideau>(mode);
  const premiereFoisRef = useRef(true);
  const conteneurRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(auMilieuTransition);
  callbackRef.current = auMilieuTransition;

  useEffect(() => {
    if (premiereFoisRef.current) {
      premiereFoisRef.current = false;
      callbackRef.current();
      return;
    }

    if (prefereMouvementReduit()) {
      callbackRef.current();
      return;
    }

    definirModeAffiche(mode);
    definirActif(true);
  }, [cleRoute, mode]);

  useEffect(() => {
    if (!actif || !conteneurRef.current) return;

    const racine = conteneurRef.current;
    const embleme = racine.querySelector<HTMLElement>('[data-rideau-embleme]');
    const tl = gsap.timeline({
      onComplete: () => {
        definirActif(false);
      },
    });

    if (modeAffiche === 'barres') {
      const barres = racine.querySelectorAll<HTMLElement>('[data-rideau-barre]');
      tl.set(barres, { scaleY: 0, transformOrigin: 'bottom center' })
        .to(barres, {
          scaleY: 1,
          duration: 0.34,
          stagger: { amount: 0.16, from: 'start' },
          ease: 'power4.inOut',
        })
        .fromTo(
          embleme,
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 0.18, ease: 'power2.out' },
          '-=0.14'
        )
        .add(() => {
          callbackRef.current();
        })
        .to(embleme, { opacity: 0, scale: 1.06, duration: 0.14, ease: 'power2.in' }, '+=0.05')
        .set(barres, { transformOrigin: 'top center' })
        .to(
          barres,
          {
            scaleY: 0,
            duration: 0.38,
            stagger: { amount: 0.18, from: 'end' },
            ease: 'power4.inOut',
          },
          '-=0.05'
        );
    } else {
      const carreaux = racine.querySelectorAll<HTMLElement>('[data-rideau-carreau]');
      tl.set(carreaux, { scale: 0, opacity: 1, rotate: -6 })
        .to(carreaux, {
          scale: 1.03,
          rotate: 0,
          duration: 0.32,
          stagger: {
            amount: 0.22,
            grid: [LIGNES_CARREAUX, COLONNES_CARREAUX],
            from: 'center',
          },
          ease: 'power3.out',
        })
        .fromTo(
          embleme,
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 0.16, ease: 'power2.out' },
          '-=0.14'
        )
        .add(() => {
          callbackRef.current();
        })
        .to(embleme, { opacity: 0, scale: 1.06, duration: 0.14, ease: 'power2.in' }, '+=0.05')
        .to(
          carreaux,
          {
            scale: 0,
            rotate: 6,
            duration: 0.36,
            stagger: {
              amount: 0.24,
              grid: [LIGNES_CARREAUX, COLONNES_CARREAUX],
              from: 'edges',
            },
            ease: 'power3.in',
          },
          '-=0.04'
        );
    }

    return () => {
      tl.kill();
    };
  }, [actif, modeAffiche]);

  if (!actif) return null;

  return (
    <div
      ref={conteneurRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      {modeAffiche === 'barres' ? (
        <div className="grid h-full w-full grid-cols-6">
          {Array.from({ length: NOMBRE_BARRES }).map((_, idx) => (
            <div
              key={idx}
              data-rideau-barre
              className={`relative h-full w-full border-r border-[#c5a46d]/15 ${
                idx % 2 === 0 ? 'bg-[#102820]' : 'bg-[#183b32]'
              }`}
            >
              <span className="absolute inset-x-0 top-0 h-1 bg-[#c5a46d]" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid h-full w-full grid-cols-6 grid-rows-4">
          {Array.from({ length: TOTAL_CARREAUX }).map((_, idx) => (
            <div
              key={idx}
              data-rideau-carreau
              className={`border border-[#c5a46d]/15 ${
                idx % 2 === 0 ? 'bg-[#183b32]' : 'bg-[#102820]'
              }`}
            />
          ))}
        </div>
      )}

      {/* Emblème centré fugace pendant la bascule de page */}
      <div
        data-rideau-embleme
        className="absolute inset-0 flex items-center justify-center opacity-0"
      >
        <div className="rounded-sm border border-[#c5a46d]/40 bg-[#fbfbf9] px-6 py-4 shadow-2xl">
          <img
            src={LOGO_KODAN}
            alt=""
            referrerPolicy="no-referrer"
            className="h-12 w-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
}

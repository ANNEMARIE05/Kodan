import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefereMouvementReduit } from '../animations/moteurAnimations';
import { MarqueKodanSombre } from './MarqueKodanSombre';

type ModeRideau = 'barres' | 'carreaux';

interface ProprietesRideauTransition {
  cleRoute: string;
  mode: ModeRideau;
  auMilieuTransition: () => void;
}

/**
 * Rideau de transition architectural fluide GSAP entre les pages :
 * voile émeraude profond à double liseré or champagne et marque KODAN centrée.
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
    const voilePrincipal = racine.querySelector<HTMLElement>(
      '[data-rideau-principal]'
    );
    const voileAccent = racine.querySelector<HTMLElement>('[data-rideau-accent]');
    const embleme = racine.querySelector<HTMLElement>('[data-rideau-embleme]');
    const estHorizontal = modeAffiche === 'carreaux';

    const tl = gsap.timeline({
      onComplete: () => {
        definirActif(false);
      },
    });

    if (estHorizontal) {
      tl.set(voileAccent, { xPercent: -100 })
        .set(voilePrincipal, { xPercent: -100 })
        .to(voileAccent, {
          xPercent: 0,
          duration: 0.34,
          ease: 'power3.inOut',
        })
        .to(
          voilePrincipal,
          {
            xPercent: 0,
            duration: 0.36,
            ease: 'power3.inOut',
          },
          '-=0.28'
        )
        .fromTo(
          embleme,
          { opacity: 0, y: 10, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: 'power2.out' },
          '-=0.14'
        )
        .add(() => {
          callbackRef.current();
        })
        .to(
          embleme,
          { opacity: 0, y: -8, duration: 0.16, ease: 'power2.in' },
          '+=0.06'
        )
        .to(
          voilePrincipal,
          {
            xPercent: 100,
            duration: 0.42,
            ease: 'power4.inOut',
          },
          '-=0.06'
        )
        .to(
          voileAccent,
          {
            xPercent: 100,
            duration: 0.44,
            ease: 'power4.inOut',
          },
          '-=0.36'
        );
    } else {
      tl.set(voileAccent, { yPercent: 100 })
        .set(voilePrincipal, { yPercent: 100 })
        .to(voileAccent, {
          yPercent: 0,
          duration: 0.34,
          ease: 'power3.inOut',
        })
        .to(
          voilePrincipal,
          {
            yPercent: 0,
            duration: 0.36,
            ease: 'power3.inOut',
          },
          '-=0.28'
        )
        .fromTo(
          embleme,
          { opacity: 0, y: 10, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: 'power2.out' },
          '-=0.14'
        )
        .add(() => {
          callbackRef.current();
        })
        .to(
          embleme,
          { opacity: 0, y: -8, duration: 0.16, ease: 'power2.in' },
          '+=0.06'
        )
        .to(
          voilePrincipal,
          {
            yPercent: -100,
            duration: 0.42,
            ease: 'power4.inOut',
          },
          '-=0.06'
        )
        .to(
          voileAccent,
          {
            yPercent: -100,
            duration: 0.44,
            ease: 'power4.inOut',
          },
          '-=0.36'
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
      {/* Couche d'accentuation or champagne qui précède le rideau */}
      <div
        data-rideau-accent
        className="absolute inset-0 bg-[#c5a46d]"
      />

      {/* Rideau principal vert émeraude profond */}
      <div
        data-rideau-principal
        className="trame-ingenierie-sombre absolute inset-0 bg-[#102820]"
      />

      {/* Identité centrée intégrée sans bloc blanc */}
      <div
        data-rideau-embleme
        className="absolute inset-0 flex items-center justify-center opacity-0"
      >
        <MarqueKodanSombre sousTitre="Groupe d'Intervention" />
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ShieldCheck } from 'lucide-react';
import { prefereMouvementReduit } from '../../animations/moteurAnimations';
import { EMBLEME_KODAN } from '../../donnees/donneesKodan';

interface ProprietesTransitionAcces {
  nomComplet: string;
  surDashboardPret: () => void;
  surTermine: () => void;
}

/**
 * Séquence cinématique d'ouverture du Backoffice KODAN après authentification :
 * - Médaillon emblème avec halo doré discret et cadre architectural
 * - Accueil personnalisé + barre de progression champagne fluide
 * - Ouverture par double rideau émeraude à liseré or dévoilant le tableau de bord
 */
export function TransitionAccesDashboard({
  nomComplet,
  surDashboardPret,
  surTermine,
}: ProprietesTransitionAcces) {
  const conteneurRef = useRef<HTMLDivElement>(null);
  const [etapeTexte, definirEtapeTexte] = useState(
    'Authentification sécurisée validée'
  );
  const pretRef = useRef(surDashboardPret);
  const termineRef = useRef(surTermine);
  pretRef.current = surDashboardPret;
  termineRef.current = surTermine;

  useEffect(() => {
    if (prefereMouvementReduit()) {
      pretRef.current();
      const id = window.setTimeout(() => termineRef.current(), 120);
      return () => window.clearTimeout(id);
    }

    const racine = conteneurRef.current;
    if (!racine) return;

    const rideauHaut = racine.querySelector<HTMLElement>('[data-trans-haut]');
    const rideauBas = racine.querySelector<HTMLElement>('[data-trans-bas]');
    const sceneCentre = racine.querySelector<HTMLElement>('[data-trans-scene]');
    const halo = racine.querySelector<HTMLElement>('[data-trans-halo]');
    const anneau = racine.querySelector<HTMLElement>('[data-trans-anneau]');
    const embleme = racine.querySelector<HTMLElement>('[data-trans-embleme]');
    const textes = racine.querySelectorAll<HTMLElement>('[data-trans-texte]');
    const barre = racine.querySelector<HTMLElement>('[data-trans-barre]');
    const ligneOr = racine.querySelector<HTMLElement>('[data-trans-ligne]');

    const tl = gsap.timeline({
      onComplete: () => {
        termineRef.current();
      },
    });

    tl.fromTo(
      racine,
      { opacity: 0 },
      { opacity: 1, duration: 0.28, ease: 'power2.out' }
    )
      .fromTo(
        halo,
        { opacity: 0, scale: 0.72 },
        { opacity: 1, scale: 1, duration: 0.75, ease: 'power3.out' },
        0.05
      )
      .fromTo(
        anneau,
        { opacity: 0, scale: 0.84, rotate: -18 },
        { opacity: 1, scale: 1, rotate: 0, duration: 0.85, ease: 'power3.out' },
        0.08
      )
      .fromTo(
        embleme,
        { opacity: 0, scale: 0.88, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: 'power3.out' },
        0.16
      )
      .fromTo(
        ligneOr,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.52, ease: 'power3.out' },
        0.34
      )
      .fromTo(
        textes,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.09,
          ease: 'power3.out',
        },
        0.38
      )
      .fromTo(
        barre,
        { scaleX: 0 },
        { scaleX: 0.58, duration: 0.55, ease: 'power2.inOut' },
        0.48
      )
      .add(() => {
        definirEtapeTexte('Ouverture de la console de direction...');
        pretRef.current();
      })
      .to(barre, {
        scaleX: 1,
        duration: 0.45,
        ease: 'power2.out',
      })
      .to(
        sceneCentre,
        {
          opacity: 0,
          y: -12,
          scale: 0.97,
          duration: 0.34,
          ease: 'power2.in',
        },
        '+=0.14'
      )
      .to(
        rideauHaut,
        {
          yPercent: -102,
          duration: 0.68,
          ease: 'power4.inOut',
        },
        '-=0.08'
      )
      .to(
        rideauBas,
        {
          yPercent: 102,
          duration: 0.68,
          ease: 'power4.inOut',
        },
        '<'
      );

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div
      ref={conteneurRef}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[90] overflow-hidden"
    >
      {/* Volet supérieur */}
      <div
        data-trans-haut
        className="trame-ingenierie-sombre absolute inset-x-0 top-0 h-1/2 border-b border-[#c5a46d]/45 bg-[#102820]"
      />
      {/* Volet inférieur */}
      <div
        data-trans-bas
        className="trame-ingenierie-sombre absolute inset-x-0 bottom-0 h-1/2 border-t border-[#c5a46d]/25 bg-[#102820]"
      />

      {/* Scène centrale */}
      <div
        data-trans-scene
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center text-[#f7f5ef]"
      >
        {/* Halo champagne subtil */}
        <div
          data-trans-halo
          aria-hidden="true"
          className="pointer-events-none absolute h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(197,164,109,0.22)_0%,rgba(24,59,50,0.08)_48%,transparent_72%)]"
        />

        {/* Médaillon emblème avec anneau architectural */}
        <div className="relative flex items-center justify-center">
          <div
            data-trans-anneau
            aria-hidden="true"
            className="absolute h-28 w-28 rounded-full border border-[#c5a46d]/40"
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#c5a46d]" />
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#c5a46d]" />
          </div>

          <div
            data-trans-embleme
            className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#c5a46d]/55 bg-[#fbfbf9] p-3.5 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.65)]"
          >
            <img
              src={EMBLEME_KODAN}
              alt="KODAN"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        {/* Titre et message de bienvenue */}
        <div className="mt-7 max-w-md">
          <p
            data-trans-texte
            className="text-xs font-semibold tracking-[0.26em] text-[#c5a46d] uppercase"
          >
            KODAN · Backoffice
          </p>

          <span
            data-trans-ligne
            aria-hidden="true"
            className="mx-auto my-3.5 block h-[1px] w-24 origin-center bg-gradient-to-r from-transparent via-[#c5a46d] to-transparent"
          />

          <h2
            data-trans-texte
            className="text-2xl font-semibold tracking-tight text-white sm:text-3xl"
          >
            Bienvenue, {nomComplet}
          </h2>

          <p
            data-trans-texte
            className="mt-2 inline-flex items-center gap-2 text-xs text-[#d0d9d3]"
          >
            <ShieldCheck
              className="h-3.5 w-3.5 text-[#c5a46d]"
              aria-hidden="true"
            />
            <span>{etapeTexte}</span>
          </p>
        </div>

        {/* Barre de progression fine */}
        <div
          data-trans-texte
          className="mt-7 h-[2px] w-56 overflow-hidden rounded-full bg-white/12 sm:w-64"
        >
          <div
            data-trans-barre
            className="h-full w-full origin-left bg-gradient-to-r from-[#c5a46d] via-[#e6cb99] to-[#c5a46d]"
          />
        </div>
      </div>
    </div>
  );
}

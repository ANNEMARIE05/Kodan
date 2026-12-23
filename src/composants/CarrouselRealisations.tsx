import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { prefereMouvementReduit } from '../animations/moteurAnimations';
import { utiliserSelecteurKodan } from '../magasin/crochets';
import { ImageResiliente } from './ImageResiliente';

const ETIQUETTES_POLE = {
  securite: '01. Pôle Sécurité',
  immobilier: '02. Pôle Immobilier',
  distribution: '03. Pôle Distribution',
} as const;

export function CarrouselRealisations() {
  const etudes = utiliserSelecteurKodan(
    (e) => e.backoffice.contenuEditorial?.etudesDeCas ?? []
  );
  const [indexCourant, definirIndexCourant] = useState(0);
  const carteRef = useRef<HTMLDivElement>(null);
  const etude = etudes[indexCourant];

  useEffect(() => {
    if (prefereMouvementReduit() || !carteRef.current) return;
    const voile = carteRef.current.querySelector<HTMLElement>('[data-cas-voile]');
    const textes = carteRef.current.querySelectorAll<HTMLElement>('[data-cas-texte]');
    const tl = gsap.timeline();

    if (voile) {
      tl.fromTo(
        voile,
        { scaleX: 1, transformOrigin: 'right center' },
        {
          scaleX: 0,
          duration: 0.62,
          ease: 'power3.inOut',
        },
        0
      );
    }

    if (textes.length > 0) {
      tl.fromTo(
        textes,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.1
      );
    }

    return () => {
      tl.kill();
    };
  }, [indexCourant]);

  const precedent = () =>
    definirIndexCourant((i) => (i - 1 + etudes.length) % etudes.length);
  const suivant = () =>
    definirIndexCourant((i) => (i + 1) % etudes.length);

  if (!etude) return null;

  return (
    <section className="trame-ingenierie-sombre border-t border-[#c5a46d]/20 bg-[#102820] py-14 text-[#f7f5ef] sm:py-20">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end sm:gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#c5a46d]">
              Preuves opérationnelles
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#f7f5ef] sm:text-4xl">
              Réalisations vérifiées sur nos trois pôles
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="chiffres-tabulaires mr-2 text-xs text-[#c5a46d]">
              0{indexCourant + 1} / 0{etudes.length}
            </span>
            <button
              type="button"
              onClick={precedent}
              aria-label="Étude de cas précédente"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#c5a46d]/30 bg-[#183b32]/50 text-[#f7f5ef] transition-colors hover:bg-[#c5a46d] hover:text-[#102820]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={suivant}
              aria-label="Étude de cas suivante"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#c5a46d]/30 bg-[#183b32]/50 text-[#f7f5ef] transition-colors hover:bg-[#c5a46d] hover:text-[#102820]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={carteRef}
          className="mt-8 grid items-stretch overflow-hidden rounded-sm border border-[#c5a46d]/15 bg-[#183b32] sm:mt-10 lg:grid-cols-12"
        >
          <div className="relative h-56 overflow-hidden sm:h-72 lg:col-span-6 lg:h-full">
            <ImageResiliente
              src={etude.image}
              alt={etude.titre}
              className="h-full w-full object-cover transition-transform duration-700"
            />
            <div
              aria-hidden="true"
              data-cas-voile
              className="pointer-events-none absolute inset-0 scale-x-0 border-l-2 border-[#c5a46d] bg-[#102820]"
            />
          </div>

          <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-6 lg:p-10">
            <div>
              <div
                data-cas-texte
                className="flex flex-wrap items-center gap-2 text-xs text-[#D4D8D2]"
              >
                <span className="font-medium text-[#c5a46d]">
                  {ETIQUETTES_POLE[etude.pole]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{etude.secteur}</span>
                <span aria-hidden="true">·</span>
                <span className="chiffres-tabulaires">{etude.periode}</span>
              </div>

              <h3
                data-cas-texte
                className="mt-3 text-2xl font-semibold tracking-tight text-[#f7f5ef]"
              >
                {etude.titre}
              </h3>

              <div
                data-cas-texte
                className="mt-6 space-y-4 text-sm leading-relaxed text-[#D4D8D2] tracking-[0.01em]"
              >
                <div>
                  <p className="font-semibold text-[#c5a46d]">Enjeu client</p>
                  <p className="mt-1">{etude.contexte}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#c5a46d]">Déploiement KODAN</p>
                  <p className="mt-1">{etude.solution}</p>
                </div>
              </div>
            </div>

            <div
              data-cas-texte
              className="mt-8 flex flex-col justify-between gap-4 border-t border-white/15 pt-5 sm:flex-row sm:items-end"
            >
              <div>
                <p className="text-xs text-[#C7CBC6]">Résultat mesuré</p>
                <p className="chiffres-tabulaires mt-1 text-xl font-semibold text-[#c5a46d]">
                  {etude.resultatChiffre}
                </p>
              </div>
              <p className="text-xs font-medium text-[#f7f5ef]">{etude.client}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

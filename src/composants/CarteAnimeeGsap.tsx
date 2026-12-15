import { useEffect, useRef, type ReactNode } from 'react';
import { attacherEffetCarte3DGsap } from '../animations/moteurAnimations';

interface ProprietesCarteAnimee {
  children: ReactNode;
  className?: string;
  attributAnimation?: string;
}

/**
 * Enveloppe de carte animée par GSAP :
 * - Inclinaison 3D magnétique fluide (quickTo)
 * - Reflet lumineux directionnel subtil
 * - Zoom progressif de l'image interne
 * - Barre inférieure bicolore KODAN (carmin -> ambre) qui se déploie au survol
 */
export function CarteAnimeeGsap({
  children,
  className = '',
  attributAnimation,
}: ProprietesCarteAnimee) {
  const carteRef = useRef<HTMLElement>(null);

  useEffect(() => {
    return attacherEffetCarte3DGsap(carteRef.current);
  }, []);

  const attributsData = attributAnimation
    ? { [attributAnimation]: '' }
    : undefined;

  return (
    <article
      ref={carteRef}
      {...attributsData}
      className={`relative overflow-hidden transition-shadow duration-300 hover:shadow-[0_20px_44px_-22px_rgba(8,28,58,0.32)] ${className}`}
    >
      {/* Reflet directionnel animé par GSAP */}
      <div
        data-carte-reflet
        aria-hidden="true"
        className="pointer-events-none absolute -inset-24 z-10 rounded-full bg-[radial-gradient(circle,rgba(232,135,23,0.14)_0%,rgba(255,255,255,0)_62%)] opacity-0"
      />

      {children}

      {/* Barre d'accentuation architecturale KODAN au bas de la carte */}
      <span
        data-carte-barre
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#C41E2B] via-[#E88717] to-[#081C3A]"
      />
    </article>
  );
}

import { useState } from 'react';
import { Shield } from 'lucide-react';

interface ProprietesImageResiliente {
  src: string;
  alt: string;
  className?: string;
  libelleSecours?: string;
}

/**
 * Composant image conforme à la politique zéro-image-cassée.
 * Affiche un fond architectural propre si un média ne peut être chargé.
 */
export function ImageResiliente({
  src,
  alt,
  className = '',
  libelleSecours = 'KODAN — Groupe d’Intervention',
}: ProprietesImageResiliente) {
  const [enErreur, definirEnErreur] = useState(false);

  if (enErreur || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#081C3A] via-[#102B54] to-[#081C3A] p-6 text-center text-white ${className}`}
      >
        <Shield className="mb-3 h-8 w-8 text-[#E88717]" aria-hidden="true" />
        <span className="font-medium text-sm tracking-tight text-white/90">
          {libelleSecours}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => definirEnErreur(true)}
      className={className}
    />
  );
}

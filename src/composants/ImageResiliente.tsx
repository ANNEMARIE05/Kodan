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
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#111513] via-[#123A2D] to-[#111513] p-6 text-center text-[#F4F1EA] ${className}`}
      >
        <Shield className="mb-3 h-8 w-8 text-[#C5A059]" aria-hidden="true" />
        <span className="font-medium text-sm tracking-tight text-[#F4F1EA]/90">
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

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ProprietesModaleBackoffice {
  ouvert: boolean;
  titre: string;
  sousTitre?: string;
  surFermer: () => void;
  largeur?: 'md' | 'lg' | 'xl';
  children: ReactNode;
}

export function ModaleBackoffice({
  ouvert,
  titre,
  sousTitre,
  surFermer,
  largeur = 'lg',
  children,
}: ProprietesModaleBackoffice) {
  useEffect(() => {
    if (!ouvert) return;

    const gererTouche = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        surFermer();
      }
    };

    const ancienOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', gererTouche);

    return () => {
      document.body.style.overflow = ancienOverflow;
      window.removeEventListener('keydown', gererTouche);
    };
  }, [ouvert, surFermer]);

  if (!ouvert) return null;

  const classeLargeur =
    largeur === 'md'
      ? 'max-w-lg'
      : largeur === 'xl'
        ? 'max-w-4xl'
        : 'max-w-2xl';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titre}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102820]/65 p-3 backdrop-blur-[2px] sm:p-5"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) {
          surFermer();
        }
      }}
    >
      <div
        className={`flex max-h-[90vh] w-full ${classeLargeur} flex-col overflow-hidden rounded-sm border border-[#c5a46d]/35 bg-white shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#e8e8e2] bg-[#fbfbf9] px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-[#17231f]">
              {titre}
            </h3>
            {sousTitre && (
              <p className="mt-0.5 truncate text-xs text-[#69736e]">
                {sousTitre}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={surFermer}
            aria-label="Fermer la fenêtre"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#e8e8e2] bg-white text-[#69736e] transition-colors hover:border-[#183b32] hover:text-[#17231f]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

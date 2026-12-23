import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ProprietesPaginationBackoffice {
  pageCourante: number;
  totalElements: number;
  elementsParPage: number;
  surChangerPage: (page: number) => void;
  surChangerTaillePage: (taille: number) => void;
  optionsTaille?: number[];
}

export function PaginationBackoffice({
  pageCourante,
  totalElements,
  elementsParPage,
  surChangerPage,
  surChangerTaillePage,
  optionsTaille = [5, 10, 20],
}: ProprietesPaginationBackoffice) {
  const totalPages = Math.max(1, Math.ceil(totalElements / elementsParPage));
  const pageEffective = Math.min(Math.max(1, pageCourante), totalPages);
  const debut = totalElements === 0 ? 0 : (pageEffective - 1) * elementsParPage + 1;
  const fin = Math.min(totalElements, pageEffective * elementsParPage);

  const pages: number[] = [];
  for (let p = 1; p <= totalPages; p += 1) {
    pages.push(p);
  }

  return (
    <div className="flex flex-col items-start justify-between gap-2.5 border-t border-[#e8e8e2] bg-[#fbfbf9] px-3.5 py-2.5 text-xs text-[#69736e] sm:flex-row sm:items-center">
      <div className="flex flex-wrap items-center gap-3">
        <span className="chiffres-tabulaires">
          Affichage{' '}
          <strong className="font-semibold text-[#17231f]">
            {debut}–{fin}
          </strong>{' '}
          sur{' '}
          <strong className="font-semibold text-[#17231f]">{totalElements}</strong>
        </span>

        <label className="inline-flex items-center gap-1.5">
          <span>Par page</span>
          <select
            aria-label="Nombre d'éléments par page"
            value={elementsParPage}
            onChange={(e) => {
              surChangerTaillePage(Number(e.target.value));
              surChangerPage(1);
            }}
            className="chiffres-tabulaires min-h-[30px] cursor-pointer rounded-sm border border-[#e8e8e2] bg-white px-2 py-0.5 text-xs font-medium text-[#17231f] focus:border-[#183b32] focus:outline-none"
          >
            {optionsTaille.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      <nav
        aria-label="Pagination de la liste"
        className="flex flex-wrap items-center gap-1"
      >
        <button
          type="button"
          disabled={pageEffective <= 1}
          onClick={() => surChangerPage(pageEffective - 1)}
          className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-sm border border-[#e8e8e2] bg-white px-2.5 text-xs font-medium text-[#17231f] hover:border-[#183b32] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Précédent</span>
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => surChangerPage(p)}
            aria-current={p === pageEffective ? 'page' : undefined}
            className={`chiffres-tabulaires inline-flex h-[30px] min-w-[30px] cursor-pointer items-center justify-center rounded-sm border px-2 text-xs font-semibold transition-colors ${
              p === pageEffective
                ? 'border-[#183b32] bg-[#183b32] text-[#f7f5ef]'
                : 'border-[#e8e8e2] bg-white text-[#17231f] hover:border-[#183b32]'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          disabled={pageEffective >= totalPages}
          onClick={() => surChangerPage(pageEffective + 1)}
          className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-sm border border-[#e8e8e2] bg-white px-2.5 text-xs font-medium text-[#17231f] hover:border-[#183b32] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Suivant</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}

import { EMBLEME_KODAN } from '../donnees/donneesKodan';

interface ProprietesMarqueSombre {
  sousTitre?: string;
  taille?: 'compact' | 'standard';
}

/**
 * Identité KODAN dédiée aux surfaces vert émeraude profond (#102820 / #183b32).
 * Évite tout bloc blanc collé sur fond sombre : médaillon discret pour l'emblème
 * officiel (bouclier + aigle doré) et typographie blanche & or champagne intégrée.
 */
export function MarqueKodanSombre({
  sousTitre = "Groupe d'Intervention",
  taille = 'standard',
}: ProprietesMarqueSombre) {
  const estCompact = taille === 'compact';

  return (
    <div className="inline-flex min-w-0 items-center gap-3">
      <div
        className={`flex shrink-0 items-center justify-center rounded-md border border-[#c5a46d]/45 bg-[#fbfbf9] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.45)] ${
          estCompact ? 'h-9 w-9 p-1.5' : 'h-11 w-11 p-1.5'
        }`}
      >
        <img
          src={EMBLEME_KODAN}
          alt="Emblème KODAN"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
        />
      </div>

      <span
        aria-hidden="true"
        className={`w-[1px] shrink-0 bg-gradient-to-b from-transparent via-[#c5a46d]/55 to-transparent ${
          estCompact ? 'h-7' : 'h-9'
        }`}
      />

      <div className="min-w-0">
        <p
          className={`font-affichage leading-none font-bold tracking-[0.14em] text-[#f7f5ef] whitespace-nowrap ${
            estCompact ? 'text-[15px]' : 'text-lg'
          }`}
        >
          KODAN
        </p>
        <span
          aria-hidden="true"
          className="my-1 block h-[1.5px] w-full bg-gradient-to-r from-[#c5a46d] via-[#e1c28c]/75 to-transparent"
        />
        <p
          className={`truncate font-medium tracking-[0.06em] text-[#d6c29a] ${
            estCompact ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          {sousTitre}
        </p>
      </div>
    </div>
  );
}

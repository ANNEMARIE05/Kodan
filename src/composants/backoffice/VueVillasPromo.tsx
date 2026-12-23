import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { formaterMontant } from '../../donnees/donneesKodan';
import type {
  DeviseActive,
  LotVillaDuplex,
  ReservationVilla,
  StatutReservationVilla,
} from '../../modeles/kodan.types';
import { construireLienWhatsApp } from '../../services/whatsapp';
import { ModaleBackoffice } from './ModaleBackoffice';
import { PaginationBackoffice } from './PaginationBackoffice';

const STATUTS_RESERVATION: StatutReservationVilla[] = [
  'Nouvelle',
  'Visite planifiée',
  'Dossier envoyé',
  'Option posée',
  'Clôturée',
];

interface ProprietesVueVillas {
  lots: LotVillaDuplex[];
  reservations: ReservationVilla[];
  devise: DeviseActive;
  ouvrirAjoutSignal?: number;
  surAjouterLot: (lot: LotVillaDuplex) => void;
  surModifierLot: (lot: LotVillaDuplex) => void;
  surSupprimerLot: (id: string) => void;
  surAjouterReservation: (res: ReservationVilla) => void;
  surModifierReservation: (res: ReservationVilla) => void;
  surChangerStatutReservation: (
    id: string,
    statut: StatutReservationVilla
  ) => void;
  surSupprimerReservation: (id: string) => void;
}

export function VueVillasPromo({
  lots,
  reservations,
  devise,
  ouvrirAjoutSignal = 0,
  surAjouterLot,
  surModifierLot,
  surSupprimerLot,
  surAjouterReservation,
  surModifierReservation,
  surChangerStatutReservation,
  surSupprimerReservation,
}: ProprietesVueVillas) {
  const [lotEnEdition, definirLotEnEdition] = useState<LotVillaDuplex | null>(
    null
  );
  const [ajoutLotOuvert, definirAjoutLotOuvert] = useState(false);
  const [confirmerSupprLot, definirConfirmerSupprLot] = useState<string | null>(
    null
  );

  // Formulaire réservation / visite (ajout / édition)
  const [formResOuvert, definirFormResOuvert] = useState(false);
  const [editionResId, definirEditionResId] = useState<string | null>(null);
  const [resNom, definirResNom] = useState('');
  const [resTelephone, definirResTelephone] = useState('');
  const [resEmail, definirResEmail] = useState('');
  const [resLotId, definirResLotId] = useState(lots[0]?.id ?? 'lot-standard');
  const [resObjectif, definirResObjectif] = useState<
    ReservationVilla['objectif']
  >('Résidence familiale');
  const [resStatut, definirResStatut] =
    useState<StatutReservationVilla>('Nouvelle');
  const [resMessage, definirResMessage] = useState('');

  const [filtreStatut, definirFiltreStatut] = useState<
    StatutReservationVilla | 'Toutes'
  >('Toutes');
  const [recherche, definirRecherche] = useState('');
  const [page, definirPage] = useState(1);
  const [taillePage, definirTaillePage] = useState(5);
  const [confirmationSuppr, definirConfirmationSuppr] = useState<string | null>(
    null
  );

  const ouvrirCreationReservation = () => {
    definirEditionResId(null);
    definirResNom('');
    definirResTelephone('');
    definirResEmail('');
    definirResLotId(lots[0]?.id ?? 'lot-standard');
    definirResObjectif('Résidence familiale');
    definirResStatut('Nouvelle');
    definirResMessage('');
    definirFormResOuvert(true);
  };

  useEffect(() => {
    if (ouvrirAjoutSignal > 0) {
      ouvrirCreationReservation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvrirAjoutSignal]);

  const ouvrirEditionReservation = (r: ReservationVilla) => {
    definirEditionResId(r.id);
    definirResNom(r.nomComplet);
    definirResTelephone(r.telephone);
    definirResEmail(r.email);
    definirResLotId(r.lotId);
    definirResObjectif(r.objectif);
    definirResStatut(r.statut);
    definirResMessage(r.message);
    definirFormResOuvert(true);
  };

  const soumettreReservation = (ev: FormEvent) => {
    ev.preventDefault();
    if (!resNom.trim()) return;
    const existante = editionResId
      ? reservations.find((r) => r.id === editionResId)
      : undefined;
    const lotChoisi = lots.find((l) => l.id === resLotId) ?? lots[0];

    const objet: ReservationVilla = {
      id: editionResId ?? `vil-${Date.now()}`,
      reference:
        existante?.reference ??
        `KDN-VIL-${Math.floor(1000 + Math.random() * 8999)}`,
      dateCreation: existante?.dateCreation ?? new Date().toISOString(),
      lotId: lotChoisi?.id ?? resLotId,
      lotNom: lotChoisi?.nom ?? 'Villa Duplex',
      objectif: resObjectif,
      nomComplet: resNom.trim(),
      telephone: resTelephone.trim(),
      email: resEmail.trim(),
      message: resMessage.trim(),
      statut: resStatut,
    };

    if (editionResId) {
      surModifierReservation(objet);
    } else {
      surAjouterReservation(objet);
      definirPage(1);
    }
    definirFormResOuvert(false);
  };

  const ouvrirNouveauLot = () => {
    definirLotEnEdition({
      id: `lot-${Date.now()}`,
      nom: 'Villa Duplex — Nouveau Lot',
      parcelle: '230 m²',
      surfaceUtile: '145,92 m²',
      lotsDisponibles: 2,
      lotsTotaux: 2,
      atout: 'Jardin privatif et stationnement sécurisé',
      prixIndicatifXof: 92000000,
    });
    definirAjoutLotOuvert(true);
  };

  const sauvegarderLot = () => {
    if (!lotEnEdition) return;
    const dispoBorne = Math.max(
      0,
      Math.min(lotEnEdition.lotsDisponibles, lotEnEdition.lotsTotaux)
    );
    const lotPropre = { ...lotEnEdition, lotsDisponibles: dispoBorne };
    if (ajoutLotOuvert) {
      surAjouterLot(lotPropre);
    } else {
      surModifierLot(lotPropre);
    }
    definirLotEnEdition(null);
    definirAjoutLotOuvert(false);
  };

  const reservationsFiltrees = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return reservations.filter((r) => {
      if (filtreStatut !== 'Toutes' && r.statut !== filtreStatut) return false;
      if (!q) return true;
      return (
        r.reference.toLowerCase().includes(q) ||
        r.nomComplet.toLowerCase().includes(q) ||
        r.lotNom.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q)
      );
    });
  }, [reservations, filtreStatut, recherche]);

  const totalPages = Math.max(
    1,
    Math.ceil(reservationsFiltrees.length / taillePage)
  );
  const pageEffective = Math.min(page, totalPages);
  const reservationsPage = reservationsFiltrees.slice(
    (pageEffective - 1) * taillePage,
    pageEffective * taillePage
  );

  return (
    <div className="space-y-5">
      {/* Gestion des typologies de lots */}
      <div className="space-y-3">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-[#17231f]">
              Inventaire des lots — Résidence KODAN I (Bingerville, Village Anan)
            </h2>
            <p className="text-[11px] text-[#69736e]">
              Synchronisé avec la page publique du programme 12 Villas Duplex.
            </p>
          </div>
          <button
            type="button"
            onClick={ouvrirNouveauLot}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-sm bg-[#183b32] px-3 text-xs font-semibold text-[#f7f5ef] whitespace-nowrap hover:bg-[#102820]"
          >
            <Plus className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
            <span>Ajouter un lot</span>
          </button>
        </div>

        {/* Modale création / modification lot */}
        <ModaleBackoffice
          ouvert={lotEnEdition !== null}
          titre={
            ajoutLotOuvert ? 'Ajouter une typologie de lot' : 'Modifier le lot'
          }
          sousTitre="Les modifications se répercutent immédiatement sur la page 12 Villas Duplex."
          surFermer={() => {
            definirLotEnEdition(null);
            definirAjoutLotOuvert(false);
          }}
          largeur="lg"
        >
          {lotEnEdition && (
            <div className="text-xs">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block font-medium text-[#17231f]">
                    Intitulé
                  </label>
                  <input
                    type="text"
                    value={lotEnEdition.nom}
                    onChange={(e) =>
                      definirLotEnEdition({ ...lotEnEdition, nom: e.target.value })
                    }
                    className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#17231f]">
                    Prix indicatif (FCFA)
                  </label>
                  <input
                    type="number"
                    step={500000}
                    min={0}
                    value={lotEnEdition.prixIndicatifXof}
                    onChange={(e) =>
                      definirLotEnEdition({
                        ...lotEnEdition,
                        prixIndicatifXof: Number(e.target.value),
                      })
                    }
                    className="chiffres-tabulaires mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#17231f]">
                    Parcelle
                  </label>
                  <input
                    type="text"
                    value={lotEnEdition.parcelle}
                    onChange={(e) =>
                      definirLotEnEdition({
                        ...lotEnEdition,
                        parcelle: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#17231f]">
                    Lots disponibles / totaux
                  </label>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      max={lotEnEdition.lotsTotaux}
                      value={lotEnEdition.lotsDisponibles}
                      onChange={(e) =>
                        definirLotEnEdition({
                          ...lotEnEdition,
                          lotsDisponibles: Number(e.target.value),
                        })
                      }
                      className="chiffres-tabulaires min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
                    />
                    <input
                      type="number"
                      min={1}
                      value={lotEnEdition.lotsTotaux}
                      onChange={(e) =>
                        definirLotEnEdition({
                          ...lotEnEdition,
                          lotsTotaux: Math.max(1, Number(e.target.value)),
                        })
                      }
                      className="chiffres-tabulaires min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-medium text-[#17231f]">
                    Atout principal
                  </label>
                  <input
                    type="text"
                    value={lotEnEdition.atout}
                    onChange={(e) =>
                      definirLotEnEdition({
                        ...lotEnEdition,
                        atout: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2 border-t border-[#e8e8e2] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    definirLotEnEdition(null);
                    definirAjoutLotOuvert(false);
                  }}
                  className="min-h-[34px] cursor-pointer rounded-sm border border-[#e8e8e2] px-3.5 text-xs text-[#69736e]"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={sauvegarderLot}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-sm bg-[#183b32] px-4 text-xs font-semibold text-white hover:bg-[#102820]"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Enregistrer</span>
                </button>
              </div>
            </div>
          )}
        </ModaleBackoffice>

        <div className="grid gap-3 lg:grid-cols-3">
          {lots.map((lot) => (
            <div
              key={lot.id}
              className="flex flex-col justify-between rounded-sm border border-[#e8e8e2] bg-white p-3.5"
            >
              <div>
                <p className="chiffres-tabulaires text-[11px] font-semibold text-[#9a7b45]">
                  Parcelle {lot.parcelle} · Utile {lot.surfaceUtile}
                </p>
                <h3 className="mt-1 text-sm font-semibold text-[#17231f]">
                  {lot.nom}
                </h3>
                <p className="mt-0.5 text-xs text-[#69736e]">{lot.atout}</p>
              </div>

              <div className="mt-3 flex items-baseline justify-between border-t border-[#e8e8e2] pt-2.5">
                <span className="chiffres-tabulaires text-sm font-semibold text-[#183b32]">
                  {formaterMontant(lot.prixIndicatifXof, devise)}
                </span>
                <span className="chiffres-tabulaires text-xs font-medium text-[#17231f]">
                  {lot.lotsDisponibles} / {lot.lotsTotaux} dispo.
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 border-t border-[#e8e8e2]/60 pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    definirAjoutLotOuvert(false);
                    definirLotEnEdition({ ...lot });
                  }}
                  className="inline-flex min-h-[28px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-sm border border-[#183b32]/30 bg-[#fbfbf9] px-2 text-[11px] font-semibold text-[#183b32] hover:bg-[#183b32] hover:text-white"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>Modifier</span>
                </button>
                {confirmerSupprLot === lot.id ? (
                  <button
                    type="button"
                    onClick={() => {
                      surSupprimerLot(lot.id);
                      definirConfirmerSupprLot(null);
                    }}
                    className="min-h-[28px] cursor-pointer rounded-sm bg-[#DC2626] px-2.5 text-[11px] font-semibold text-white"
                  >
                    Confirmer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => definirConfirmerSupprLot(lot.id)}
                    className="inline-flex min-h-[28px] cursor-pointer items-center justify-center gap-1 rounded-sm border border-[#DC2626]/25 px-2.5 text-[11px] font-medium text-[#DC2626] hover:bg-[#DC2626] hover:text-white"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Supprimer</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Liste paginée des demandes de visites & réservations */}
      <div className="space-y-3">
        <div className="flex flex-col justify-between gap-3 rounded-sm border border-[#e8e8e2] bg-white p-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1 rounded-sm bg-[#f7f5ef] p-1">
            {(['Toutes', ...STATUTS_RESERVATION] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  definirFiltreStatut(st);
                  definirPage(1);
                }}
                className={`min-h-[30px] cursor-pointer rounded-xs px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  filtreStatut === st
                    ? 'bg-[#183b32] text-[#f7f5ef]'
                    : 'text-[#69736e] hover:text-[#17231f]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex flex-1 items-center rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] sm:flex-none">
              <Search
                className="pointer-events-none ml-2.5 h-3.5 w-3.5 text-[#69736e]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={recherche}
                onChange={(e) => {
                  definirRecherche(e.target.value);
                  definirPage(1);
                }}
                placeholder="Rechercher prospect, lot..."
                className="min-h-[34px] w-full bg-transparent py-1 pr-2.5 pl-2 text-xs text-[#17231f] focus:outline-none sm:w-48"
              />
            </div>
            <button
              type="button"
              onClick={ouvrirCreationReservation}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm bg-[#183b32] px-3.5 text-xs font-semibold text-[#f7f5ef] whitespace-nowrap hover:bg-[#102820]"
            >
              <Plus className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
              <span>Ajouter une visite</span>
            </button>
          </div>
        </div>

        {/* Modale Ajout / Modification visite */}
        <ModaleBackoffice
          ouvert={formResOuvert}
          titre={
            editionResId
              ? 'Modifier la demande de visite'
              : 'Ajouter une demande de visite / réservation'
          }
          sousTitre="Programme 12 Villas Duplex — Bingerville, Village Anan."
          surFermer={() => definirFormResOuvert(false)}
          largeur="xl"
        >
          <form onSubmit={soumettreReservation}>
            <div className="grid gap-3 text-xs sm:grid-cols-3">
              <div>
                <label className="block font-medium text-[#17231f]">
                  Nom du prospect *
                </label>
                <input
                  type="text"
                  required
                  value={resNom}
                  onChange={(e) => definirResNom(e.target.value)}
                  className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
                />
              </div>
              <div>
                <label className="block font-medium text-[#17231f]">
                  Téléphone *
                </label>
                <input
                  type="text"
                  required
                  value={resTelephone}
                  onChange={(e) => definirResTelephone(e.target.value)}
                  className="chiffres-tabulaires mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
                />
              </div>
              <div>
                <label className="block font-medium text-[#17231f]">E-mail</label>
                <input
                  type="email"
                  value={resEmail}
                  onChange={(e) => definirResEmail(e.target.value)}
                  className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
                />
              </div>
              <div>
                <label className="block font-medium text-[#17231f]">Lot</label>
                <select
                  value={resLotId}
                  onChange={(e) => definirResLotId(e.target.value)}
                  className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] bg-white px-2.5 py-1"
                >
                  {lots.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nom}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-[#17231f]">
                  Objectif
                </label>
                <select
                  value={resObjectif}
                  onChange={(e) =>
                    definirResObjectif(
                      e.target.value as ReservationVilla['objectif']
                    )
                  }
                  className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] bg-white px-2.5 py-1"
                >
                  <option value="Résidence familiale">Résidence familiale</option>
                  <option value="Location résidentielle">
                    Location résidentielle
                  </option>
                  <option value="Conservation / Revente">
                    Conservation / Revente
                  </option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-[#17231f]">Statut</label>
                <select
                  value={resStatut}
                  onChange={(e) =>
                    definirResStatut(e.target.value as StatutReservationVilla)
                  }
                  className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] bg-white px-2.5 py-1"
                >
                  {STATUTS_RESERVATION.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="block font-medium text-[#17231f]">
                  Note / demande
                </label>
                <input
                  type="text"
                  value={resMessage}
                  onChange={(e) => definirResMessage(e.target.value)}
                  className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2 border-t border-[#e8e8e2] pt-3">
              <button
                type="button"
                onClick={() => definirFormResOuvert(false)}
                className="min-h-[34px] cursor-pointer rounded-sm border border-[#e8e8e2] px-3.5 text-xs text-[#69736e]"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="min-h-[34px] cursor-pointer rounded-sm bg-[#183b32] px-4 text-xs font-semibold text-white hover:bg-[#102820]"
              >
                {editionResId ? 'Enregistrer' : 'Ajouter la visite'}
              </button>
            </div>
          </form>
        </ModaleBackoffice>

        <div className="overflow-hidden rounded-sm border border-[#e8e8e2] bg-white">
          {reservationsFiltrees.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#69736e]">
              Aucune demande de visite enregistrée pour ce filtre.
            </div>
          ) : (
            <div className="max-h-[400px] overflow-x-auto overflow-y-auto">
              <table className="w-full min-w-[840px] text-left text-xs">
                <thead className="sticky top-0 z-10 bg-[#fbfbf9] shadow-[0_1px_0_0_#e8e8e2]">
                  <tr className="text-[#69736e]">
                    <th className="px-3.5 py-2.5 font-medium">Référence</th>
                    <th className="px-3.5 py-2.5 font-medium">Prospect</th>
                    <th className="px-3.5 py-2.5 font-medium">
                      Lot & Objectif
                    </th>
                    <th className="px-3.5 py-2.5 font-medium">Statut</th>
                    <th className="px-3.5 py-2.5 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e8e8e2]/80">
                  {reservationsPage.map((res) => (
                    <tr key={res.id} className="hover:bg-[#fbfbf9]">
                      <td className="px-3.5 py-2.5">
                        <p className="chiffres-tabulaires font-semibold text-[#17231f]">
                          {res.reference}
                        </p>
                        <p className="chiffres-tabulaires text-[11px] text-[#69736e]">
                          {new Date(res.dateCreation).toLocaleDateString('fr-FR')}
                        </p>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <p className="font-semibold text-[#17231f]">
                          {res.nomComplet}
                        </p>
                        <p className="text-[11px] text-[#69736e]">
                          {res.telephone} · {res.email}
                        </p>
                        {res.message && (
                          <p className="mt-0.5 max-w-md text-[11px] text-[#69736e]">
                            « {res.message} »
                          </p>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <p className="font-medium text-[#17231f]">{res.lotNom}</p>
                        <p className="text-[11px] text-[#69736e]">
                          {res.objectif}
                        </p>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <select
                          aria-label={`Statut visite ${res.reference}`}
                          value={res.statut}
                          onChange={(e) =>
                            surChangerStatutReservation(
                              res.id,
                              e.target.value as StatutReservationVilla
                            )
                          }
                          className="min-h-[30px] cursor-pointer rounded-sm border border-[#e8e8e2] bg-white px-2 py-0.5 text-xs font-medium text-[#17231f]"
                        >
                          {STATUTS_RESERVATION.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <a
                            href={construireLienWhatsApp(
                              `Bonjour ${res.nomComplet}, KODAN Immobilier vous contacte suite à votre demande ${res.reference} pour ${res.lotNom} à Bingerville (Village Anan).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[28px] items-center gap-1 rounded-sm border border-[#e8e8e2] bg-white px-2 text-[11px] font-medium text-[#183b32] hover:border-[#c5a46d]"
                          >
                            <MessageCircle className="h-3 w-3" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => ouvrirEditionReservation(res)}
                            className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#183b32]/30 bg-[#fbfbf9] px-2 text-[11px] font-semibold text-[#183b32] hover:bg-[#183b32] hover:text-white"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Modifier</span>
                          </button>
                          {confirmationSuppr === res.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  surSupprimerReservation(res.id);
                                  definirConfirmationSuppr(null);
                                }}
                                className="min-h-[28px] cursor-pointer rounded-sm bg-[#DC2626] px-2 text-[11px] font-semibold text-white"
                              >
                                Confirmer
                              </button>
                              <button
                                type="button"
                                onClick={() => definirConfirmationSuppr(null)}
                                className="min-h-[28px] cursor-pointer rounded-sm border border-[#e8e8e2] px-2 text-[11px] text-[#69736e]"
                              >
                                Non
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => definirConfirmationSuppr(res.id)}
                              className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#DC2626]/25 bg-white px-2 text-[11px] font-medium text-[#DC2626] hover:bg-[#DC2626] hover:text-white"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              <span>Supprimer</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <PaginationBackoffice
            pageCourante={pageEffective}
            totalElements={reservationsFiltrees.length}
            elementsParPage={taillePage}
            surChangerPage={definirPage}
            surChangerTaillePage={definirTaillePage}
          />
        </div>
      </div>
    </div>
  );
}

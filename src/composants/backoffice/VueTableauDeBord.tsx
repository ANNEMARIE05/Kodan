import { useMemo, useState } from 'react';
import { ArrowRight, Download, Pencil, Plus } from 'lucide-react';
import { formaterMontant } from '../../donnees/donneesKodan';
import type {
  CommandeClient,
  DemandeDevisEnregistree,
  DeviseActive,
  LotVillaDuplex,
  MessageContact,
  ProduitCatalogue,
  ReservationVilla,
  SectionBackoffice,
  ServiceKodan,
} from '../../modeles/kodan.types';
import { PaginationBackoffice } from './PaginationBackoffice';

interface ProprietesVueTableauDeBord {
  commandes: CommandeClient[];
  devis: DemandeDevisEnregistree[];
  lotsVillas: LotVillaDuplex[];
  reservationsVillas: ReservationVilla[];
  messages: MessageContact[];
  produits: ProduitCatalogue[];
  services: ServiceKodan[];
  devise: DeviseActive;
  surAllerSection: (section: SectionBackoffice, ouvrirAjout?: boolean) => void;
  surExporterJson: () => void;
}

interface ElementActivite {
  id: string;
  reference: string;
  type: 'Commande' | 'Devis' | 'Villa Duplex' | 'Message';
  section: SectionBackoffice;
  intitule: string;
  sousTitre: string;
  montantOuInfo: string;
  statut: string;
  dateIso: string;
}

export function VueTableauDeBord({
  commandes,
  devis,
  lotsVillas,
  reservationsVillas,
  messages,
  produits,
  services,
  devise,
  surAllerSection,
  surExporterJson,
}: ProprietesVueTableauDeBord) {
  const [filtreActivite, definirFiltreActivite] = useState<
    'Tous' | ElementActivite['type']
  >('Tous');
  const [pageActivite, definirPageActivite] = useState(1);
  const [taillePage, definirTaillePage] = useState(5);

  const caCommandesXof = commandes
    .filter((c) => c.statut !== 'Annulée')
    .reduce((acc, c) => acc + c.totalTtcXof, 0);

  const pipelineDevisXof = devis
    .filter((d) => d.statut !== 'Refusé')
    .reduce(
      (acc, d) =>
        acc + Math.round((d.estimationMinXof + d.estimationMaxXof) / 2),
      0
    );

  const lotsRestants = lotsVillas.reduce((acc, l) => acc + l.lotsDisponibles, 0);
  const lotsTotaux = lotsVillas.reduce((acc, l) => acc + l.lotsTotaux, 0);
  const messagesNouveaux = messages.filter((m) => m.statut === 'Nouveau').length;

  const repartitionPoles = (
    ['securite', 'immobilier', 'distribution'] as const
  ).map((pole) => {
    const libelle =
      pole === 'securite'
        ? '01. Sécurité & Maritime'
        : pole === 'immobilier'
          ? '02. Immobilier & BTP'
          : '03. Distribution & Import';
    const nbServices = services.filter((s) => s.pole === pole).length;
    const nbProduits = produits.filter((p) => p.pole === pole).length;
    const nbDevis = devis.filter((d) =>
      d.parametres.polesSelectionnes.includes(pole)
    ).length;
    return { pole, libelle, nbServices, nbProduits, nbDevis };
  });

  const activitesUnifiees = useMemo<ElementActivite[]>(() => {
    const liste: ElementActivite[] = [
      ...commandes.map((c) => ({
        id: `cmd-${c.id}`,
        reference: c.reference,
        type: 'Commande' as const,
        section: 'commandes' as const,
        intitule: c.client.entreprise || c.client.nomComplet,
        sousTitre: c.modeLivraison,
        montantOuInfo: formaterMontant(c.totalTtcXof, devise),
        statut: c.statut,
        dateIso: c.dateCreation,
      })),
      ...devis.map((d) => ({
        id: `dev-${d.id}`,
        reference: d.reference,
        type: 'Devis' as const,
        section: 'devis' as const,
        intitule: d.client.entreprise || d.client.nomComplet,
        sousTitre: `${d.parametres.polesSelectionnes.join(' / ')} · ${d.parametres.dureeMois} mois`,
        montantOuInfo: `${formaterMontant(d.estimationMinXof, devise)} – ${formaterMontant(d.estimationMaxXof, devise)}`,
        statut: d.statut,
        dateIso: d.dateSoumission,
      })),
      ...reservationsVillas.map((r) => ({
        id: `vil-${r.id}`,
        reference: r.reference,
        type: 'Villa Duplex' as const,
        section: 'villas' as const,
        intitule: r.nomComplet,
        sousTitre: r.lotNom,
        montantOuInfo: r.objectif,
        statut: r.statut,
        dateIso: r.dateCreation,
      })),
      ...messages.map((m) => ({
        id: `msg-${m.id}`,
        reference: m.reference,
        type: 'Message' as const,
        section: 'messages' as const,
        intitule: m.nom,
        sousTitre: m.besoin,
        montantOuInfo: m.telephone,
        statut: m.statut,
        dateIso: m.dateCreation,
      })),
    ];

    return liste
      .filter((el) => filtreActivite === 'Tous' || el.type === filtreActivite)
      .sort(
        (a, b) =>
          new Date(b.dateIso).getTime() - new Date(a.dateIso).getTime()
      );
  }, [commandes, devis, reservationsVillas, messages, devise, filtreActivite]);

  const totalPages = Math.max(
    1,
    Math.ceil(activitesUnifiees.length / taillePage)
  );
  const pageEffective = Math.min(pageActivite, totalPages);
  const activitesPage = activitesUnifiees.slice(
    (pageEffective - 1) * taillePage,
    pageEffective * taillePage
  );

  return (
    <div className="space-y-4">
      {/* Barre d'actions rapides de création */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#e8e8e2] bg-white px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => surAllerSection('produits', true)}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-sm bg-[#183b32] px-3 text-xs font-semibold text-[#f7f5ef] whitespace-nowrap hover:bg-[#102820]"
          >
            <Plus className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
            <span>Ajouter produit</span>
          </button>
          <button
            type="button"
            onClick={() => surAllerSection('services', true)}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#183b32]/30 bg-[#fbfbf9] px-3 text-xs font-semibold text-[#183b32] whitespace-nowrap hover:bg-[#183b32] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ajouter service</span>
          </button>
          <button
            type="button"
            onClick={() => surAllerSection('commandes', true)}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#e8e8e2] bg-white px-3 text-xs font-medium text-[#17231f] whitespace-nowrap hover:border-[#183b32]"
          >
            <Plus className="h-3.5 w-3.5 text-[#9a7b45]" aria-hidden="true" />
            <span>Ajouter commande</span>
          </button>
          <button
            type="button"
            onClick={() => surAllerSection('devis', true)}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#e8e8e2] bg-white px-3 text-xs font-medium text-[#17231f] whitespace-nowrap hover:border-[#183b32]"
          >
            <Plus className="h-3.5 w-3.5 text-[#9a7b45]" aria-hidden="true" />
            <span>Ajouter devis</span>
          </button>
          <button
            type="button"
            onClick={() => surAllerSection('villas', true)}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#e8e8e2] bg-white px-3 text-xs font-medium text-[#17231f] whitespace-nowrap hover:border-[#183b32]"
          >
            <Plus className="h-3.5 w-3.5 text-[#9a7b45]" aria-hidden="true" />
            <span>Ajouter visite villa</span>
          </button>
        </div>

        <button
          type="button"
          onClick={surExporterJson}
          className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3 text-xs font-semibold text-[#17231f] whitespace-nowrap hover:border-[#183b32]"
        >
          <Download className="h-3.5 w-3.5 text-[#9a7b45]" aria-hidden="true" />
          <span>Exporter JSON</span>
        </button>
      </div>

      {/* 4 KPIs compacts */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-sm border border-[#e8e8e2] bg-white px-4 py-3">
          <p className="text-[11px] font-medium text-[#69736e]">
            Volume commandes TTC
          </p>
          <p className="chiffres-tabulaires mt-1 text-xl font-semibold text-[#183b32]">
            {formaterMontant(caCommandesXof, devise)}
          </p>
          <p className="mt-1 text-[11px] text-[#69736e]">
            <strong className="chiffres-tabulaires text-[#17231f]">
              {commandes.length}
            </strong>{' '}
            commande{commandes.length > 1 ? 's' : ''}
          </p>
        </div>

        <div className="rounded-sm border border-[#e8e8e2] bg-white px-4 py-3">
          <p className="text-[11px] font-medium text-[#69736e]">
            Pipeline devis estimé (HT)
          </p>
          <p className="chiffres-tabulaires mt-1 text-xl font-semibold text-[#9a7b45]">
            {formaterMontant(pipelineDevisXof, devise)}
          </p>
          <p className="mt-1 text-[11px] text-[#69736e]">
            <strong className="chiffres-tabulaires text-[#17231f]">
              {devis.filter((d) => d.statut === 'Étude en cours').length}
            </strong>{' '}
            en étude · {devis.length} au total
          </p>
        </div>

        <div className="rounded-sm border border-[#e8e8e2] bg-white px-4 py-3">
          <p className="text-[11px] font-medium text-[#69736e]">
            Résidence KODAN I — 12 Villas
          </p>
          <p className="chiffres-tabulaires mt-1 text-xl font-semibold text-[#17231f]">
            {lotsRestants} / {lotsTotaux}{' '}
            <span className="font-sans text-xs font-normal text-[#69736e]">
              lots dispo.
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#69736e]">
            <strong className="chiffres-tabulaires text-[#17231f]">
              {reservationsVillas.length}
            </strong>{' '}
            demande{reservationsVillas.length > 1 ? 's' : ''} de visite
          </p>
        </div>

        <div className="rounded-sm border border-[#e8e8e2] bg-white px-4 py-3">
          <p className="text-[11px] font-medium text-[#69736e]">
            Catalogue & Messages
          </p>
          <p className="chiffres-tabulaires mt-1 text-xl font-semibold text-[#17231f]">
            {produits.length} prod. · {services.length} serv.
          </p>
          <p className="mt-1 text-[11px] text-[#69736e]">
            <strong className="chiffres-tabulaires text-[#183b32]">
              {messagesNouveaux}
            </strong>{' '}
            message{messagesNouveaux > 1 ? 's' : ''} non traité
            {messagesNouveaux > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Liste globale paginée des dossiers récents */}
      <div className="overflow-hidden rounded-sm border border-[#e8e8e2] bg-white">
        <div className="flex flex-col justify-between gap-2.5 border-b border-[#e8e8e2] px-4 py-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-[#17231f]">
              Liste globale des dossiers & activités
            </h2>
            <p className="text-[11px] text-[#69736e]">
              Commandes, devis, visites 12 Villas et messages clients réunis.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-sm bg-[#f7f5ef] p-0.5">
            {(
              ['Tous', 'Commande', 'Devis', 'Villa Duplex', 'Message'] as const
            ).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  definirFiltreActivite(t);
                  definirPageActivite(1);
                }}
                className={`min-h-[28px] cursor-pointer rounded-xs px-2.5 text-[11px] font-medium whitespace-nowrap ${
                  filtreActivite === t
                    ? 'bg-[#183b32] text-[#f7f5ef]'
                    : 'text-[#69736e] hover:text-[#17231f]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[320px] overflow-x-auto overflow-y-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[#fbfbf9] shadow-[0_1px_0_0_#e8e8e2]">
              <tr className="text-[#69736e]">
                <th className="px-3.5 py-2 font-medium">Référence</th>
                <th className="px-3.5 py-2 font-medium">Type</th>
                <th className="px-3.5 py-2 font-medium">Client / Objet</th>
                <th className="px-3.5 py-2 font-medium">Détail / Montant</th>
                <th className="px-3.5 py-2 font-medium">Statut</th>
                <th className="px-3.5 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8e8e2]/80">
              {activitesPage.map((el) => (
                <tr key={el.id} className="hover:bg-[#fbfbf9]">
                  <td className="chiffres-tabulaires px-3.5 py-2 font-semibold text-[#17231f]">
                    {el.reference}
                  </td>
                  <td className="px-3.5 py-2 font-medium text-[#9a7b45]">
                    {el.type}
                  </td>
                  <td className="px-3.5 py-2">
                    <p className="font-semibold text-[#17231f]">{el.intitule}</p>
                    <p className="text-[11px] text-[#69736e]">{el.sousTitre}</p>
                  </td>
                  <td className="chiffres-tabulaires px-3.5 py-2 font-medium text-[#183b32]">
                    {el.montantOuInfo}
                  </td>
                  <td className="px-3.5 py-2 font-medium text-[#17231f]">
                    {el.statut}
                  </td>
                  <td className="px-3.5 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => surAllerSection(el.section)}
                      className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#e8e8e2] bg-white px-2.5 text-[11px] font-semibold text-[#183b32] hover:border-[#183b32]"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      <span>Gérer</span>
                    </button>
                  </td>
                </tr>
              ))}
              {activitesPage.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center text-xs text-[#69736e]"
                  >
                    Aucun dossier pour ce filtre.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <PaginationBackoffice
          pageCourante={pageEffective}
          totalElements={activitesUnifiees.length}
          elementsParPage={taillePage}
          surChangerPage={definirPageActivite}
          surChangerTaillePage={definirTaillePage}
        />
      </div>

      {/* Synthèse compacte par pôle */}
      <div className="overflow-hidden rounded-sm border border-[#e8e8e2] bg-white">
        <div className="flex items-center justify-between border-b border-[#e8e8e2] px-4 py-2.5">
          <h2 className="text-sm font-semibold text-[#17231f]">
            Couverture par pôle d’activité
          </h2>
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => surAllerSection('produits')}
              className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#183b32] hover:text-[#9a7b45]"
            >
              <span>Produits</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => surAllerSection('services')}
              className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#183b32] hover:text-[#9a7b45]"
            >
              <span>Services</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e8e8e2] bg-[#fbfbf9] text-[#69736e]">
                <th className="px-3.5 py-2 font-medium">Pôle stratégique</th>
                <th className="px-3.5 py-2 text-right font-medium">Services</th>
                <th className="px-3.5 py-2 text-right font-medium">Produits</th>
                <th className="px-3.5 py-2 text-right font-medium">Devis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8e8e2]/80">
              {repartitionPoles.map((ligne) => (
                <tr key={ligne.pole} className="hover:bg-[#fbfbf9]">
                  <td className="px-3.5 py-2 font-medium text-[#17231f]">
                    {ligne.libelle}
                  </td>
                  <td className="chiffres-tabulaires px-3.5 py-2 text-right text-[#17231f]">
                    {ligne.nbServices}
                  </td>
                  <td className="chiffres-tabulaires px-3.5 py-2 text-right text-[#17231f]">
                    {ligne.nbProduits}
                  </td>
                  <td className="chiffres-tabulaires px-3.5 py-2 text-right font-semibold text-[#9a7b45]">
                    {ligne.nbDevis}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

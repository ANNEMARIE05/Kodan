import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Download,
  Eye,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { formaterMontant } from '../../donnees/donneesKodan';
import type {
  CommandeClient,
  DemandeDevisEnregistree,
  DeviseActive,
  IdentifiantPole,
  ProduitCatalogue,
  StatutCommande,
  StatutDevis,
} from '../../modeles/kodan.types';
import { construireLienWhatsApp } from '../../services/whatsapp';
import { ModaleBackoffice } from './ModaleBackoffice';
import { PaginationBackoffice } from './PaginationBackoffice';

const STATUTS_COMMANDE: StatutCommande[] = [
  'Confirmée',
  'En préparation',
  'Planifiée',
  'Livrée',
  'Annulée',
];

const STATUTS_DEVIS: StatutDevis[] = [
  'Étude en cours',
  'Pré-validé',
  'Envoyé au client',
  'Accepté',
  'Refusé',
];

interface ProprietesVueCommandes {
  commandes: CommandeClient[];
  produits: ProduitCatalogue[];
  devise: DeviseActive;
  ouvrirAjoutSignal?: number;
  surAjouter: (commande: CommandeClient) => void;
  surModifier: (commande: CommandeClient) => void;
  surChangerStatut: (id: string, statut: StatutCommande) => void;
  surSupprimer: (id: string) => void;
}

export function VueCommandes({
  commandes,
  produits,
  devise,
  ouvrirAjoutSignal = 0,
  surAjouter,
  surModifier,
  surChangerStatut,
  surSupprimer,
}: ProprietesVueCommandes) {
  const [recherche, definirRecherche] = useState('');
  const [filtreStatut, definirFiltreStatut] = useState<StatutCommande | 'Tous'>(
    'Tous'
  );
  const [page, definirPage] = useState(1);
  const [taillePage, definirTaillePage] = useState(5);
  const [selection, definirSelection] = useState<CommandeClient | null>(null);
  const [confirmationSuppression, definirConfirmationSuppression] = useState<
    string | null
  >(null);

  // Formulaire Ajout / Modification commande
  const [formulaireOuvert, definirFormulaireOuvert] = useState(false);
  const [editionId, definirEditionId] = useState<string | null>(null);
  const [reference, definirReference] = useState('');
  const [nomComplet, definirNomComplet] = useState('');
  const [entreprise, definirEntreprise] = useState('');
  const [email, definirEmail] = useState('');
  const [telephone, definirTelephone] = useState('');
  const [ville, definirVille] = useState('Abidjan');
  const [modeLivraison, definirModeLivraison] = useState<
    CommandeClient['modeLivraison']
  >('Livraison sur site');
  const [statutForm, definirStatutForm] = useState<StatutCommande>('Confirmée');
  const [produitIdForm, definirProduitIdForm] = useState<string>(
    produits[0]?.id ?? ''
  );
  const [quantiteForm, definirQuantiteForm] = useState(1);
  const [notes, definirNotes] = useState('');

  const ouvrirCreation = () => {
    definirEditionId(null);
    definirReference(
      `KCM-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`
    );
    definirNomComplet('');
    definirEntreprise('');
    definirEmail('');
    definirTelephone('');
    definirVille('Abidjan');
    definirModeLivraison('Livraison sur site');
    definirStatutForm('Confirmée');
    definirProduitIdForm(produits[0]?.id ?? '');
    definirQuantiteForm(1);
    definirNotes('');
    definirFormulaireOuvert(true);
  };

  useEffect(() => {
    if (ouvrirAjoutSignal > 0) {
      ouvrirCreation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvrirAjoutSignal]);

  const ouvrirEdition = (cmd: CommandeClient) => {
    definirEditionId(cmd.id);
    definirReference(cmd.reference);
    definirNomComplet(cmd.client.nomComplet);
    definirEntreprise(cmd.client.entreprise);
    definirEmail(cmd.client.email);
    definirTelephone(cmd.client.telephone);
    definirVille(cmd.client.ville);
    definirModeLivraison(cmd.modeLivraison);
    definirStatutForm(cmd.statut);
    definirProduitIdForm(
      cmd.lignes[0]?.produit.id ?? produits[0]?.id ?? ''
    );
    definirQuantiteForm(cmd.lignes[0]?.quantite ?? 1);
    definirNotes(cmd.client.notes);
    definirFormulaireOuvert(true);
  };

  const soumettreCommande = (ev: FormEvent) => {
    ev.preventDefault();
    if (!nomComplet.trim()) return;
    const existante = editionId
      ? commandes.find((c) => c.id === editionId)
      : undefined;
    const prod =
      produits.find((p) => p.id === produitIdForm) ?? produits[0];
    if (!prod) return;
    const qte = Math.max(1, Number(quantiteForm) || 1);
    const lignes =
      existante && existante.lignes.length > 1
        ? [
            { produit: prod, quantite: qte },
            ...existante.lignes.slice(1),
          ]
        : [{ produit: prod, quantite: qte }];

    const sousTotalXof = lignes.reduce(
      (acc, l) => acc + l.produit.prixXof * l.quantite,
      0
    );
    const tvaXof = Math.round(sousTotalXof * 0.18);
    const totalTtcXof = sousTotalXof + tvaXof;

    const objet: CommandeClient = {
      id: editionId ?? `cmd-${Date.now()}`,
      reference: reference.trim() || `KCM-${Date.now()}`,
      dateCreation: existante?.dateCreation ?? new Date().toISOString(),
      statut: statutForm,
      lignes,
      sousTotalXof,
      tvaXof,
      totalTtcXof,
      modeLivraison,
      client: {
        nomComplet: nomComplet.trim(),
        entreprise: entreprise.trim(),
        email: email.trim(),
        telephone: telephone.trim(),
        ville: ville.trim() || 'Abidjan',
        notes: notes.trim(),
      },
    };

    if (editionId) {
      surModifier(objet);
      if (selection?.id === editionId) definirSelection(objet);
    } else {
      surAjouter(objet);
      definirPage(1);
    }
    definirFormulaireOuvert(false);
  };

  const commandesFiltrees = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return commandes.filter((c) => {
      if (filtreStatut !== 'Tous' && c.statut !== filtreStatut) return false;
      if (!q) return true;
      return (
        c.reference.toLowerCase().includes(q) ||
        c.client.nomComplet.toLowerCase().includes(q) ||
        c.client.entreprise.toLowerCase().includes(q) ||
        c.client.email.toLowerCase().includes(q)
      );
    });
  }, [commandes, recherche, filtreStatut]);

  const totalPages = Math.max(
    1,
    Math.ceil(commandesFiltrees.length / taillePage)
  );
  const pageEffective = Math.min(page, totalPages);
  const commandesPage = commandesFiltrees.slice(
    (pageEffective - 1) * taillePage,
    pageEffective * taillePage
  );

  const exporterCsv = () => {
    const entetes = [
      'Reference',
      'Date',
      'Client',
      'Entreprise',
      'Telephone',
      'Email',
      'Livraison',
      'Total_TTC_XOF',
      'Statut',
    ];
    const lignes = commandesFiltrees.map((c) => [
      c.reference,
      new Date(c.dateCreation).toLocaleDateString('fr-FR'),
      c.client.nomComplet,
      c.client.entreprise,
      c.client.telephone,
      c.client.email,
      c.modeLivraison,
      String(c.totalTtcXof),
      c.statut,
    ]);
    const csv = [entetes, ...lignes]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kodan-commandes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Barre d'outils : filtres + recherche + Ajouter */}
      <div className="flex flex-col justify-between gap-3 rounded-sm border border-[#e8e8e2] bg-white p-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-sm bg-[#f7f5ef] p-1">
          {(['Tous', ...STATUTS_COMMANDE] as const).map((st) => (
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
              placeholder="Référence, client, société..."
              className="min-h-[34px] w-full bg-transparent py-1 pr-2.5 pl-2 text-xs text-[#17231f] focus:outline-none sm:w-48"
            />
          </div>
          <button
            type="button"
            onClick={exporterCsv}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#e8e8e2] bg-white px-3 text-xs font-semibold text-[#17231f] whitespace-nowrap hover:border-[#183b32]"
          >
            <Download className="h-3.5 w-3.5 text-[#9a7b45]" aria-hidden="true" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={ouvrirCreation}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm bg-[#183b32] px-3.5 text-xs font-semibold text-[#f7f5ef] whitespace-nowrap hover:bg-[#102820]"
          >
            <Plus className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
            <span>Ajouter une commande</span>
          </button>
        </div>
      </div>

      {/* Modale Ajouter / Modifier une commande */}
      <ModaleBackoffice
        ouvert={formulaireOuvert}
        titre={
          editionId ? 'Modifier la commande' : 'Ajouter une nouvelle commande'
        }
        sousTitre="Renseignez les coordonnées client, le produit principal et le statut."
        surFermer={() => definirFormulaireOuvert(false)}
        largeur="xl"
      >
        <form onSubmit={soumettreCommande}>
          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div>
              <label className="block font-medium text-[#17231f]">Référence *</label>
              <input
                type="text"
                required
                value={reference}
                onChange={(e) => definirReference(e.target.value)}
                className="chiffres-tabulaires mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Client *</label>
              <input
                type="text"
                required
                value={nomComplet}
                onChange={(e) => definirNomComplet(e.target.value)}
                placeholder="Nom et prénom"
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Entreprise</label>
              <input
                type="text"
                value={entreprise}
                onChange={(e) => definirEntreprise(e.target.value)}
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Téléphone *</label>
              <input
                type="text"
                required
                value={telephone}
                onChange={(e) => definirTelephone(e.target.value)}
                placeholder="+225 01 00 00 00 00"
                className="chiffres-tabulaires mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => definirEmail(e.target.value)}
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Ville</label>
              <input
                type="text"
                value={ville}
                onChange={(e) => definirVille(e.target.value)}
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-medium text-[#17231f]">
                Produit principal *
              </label>
              <select
                value={produitIdForm}
                onChange={(e) => definirProduitIdForm(e.target.value)}
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] bg-white px-2.5 py-1"
              >
                {produits.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.reference} — {p.nom} ({formaterMontant(p.prixXof, devise)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Quantité *</label>
              <input
                type="number"
                min={1}
                required
                value={quantiteForm}
                onChange={(e) => definirQuantiteForm(Number(e.target.value))}
                className="chiffres-tabulaires mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Livraison</label>
              <select
                value={modeLivraison}
                onChange={(e) =>
                  definirModeLivraison(
                    e.target.value as CommandeClient['modeLivraison']
                  )
                }
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] bg-white px-2.5 py-1"
              >
                <option value="Livraison sur site">Livraison sur site</option>
                <option value="Installation clé en main">
                  Installation clé en main
                </option>
                <option value="Retrait dépôt KODAN">Retrait dépôt KODAN</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Statut</label>
              <select
                value={statutForm}
                onChange={(e) =>
                  definirStatutForm(e.target.value as StatutCommande)
                }
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] bg-white px-2.5 py-1"
              >
                {STATUTS_COMMANDE.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => definirNotes(e.target.value)}
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2 border-t border-[#e8e8e2] pt-3">
            <button
              type="button"
              onClick={() => definirFormulaireOuvert(false)}
              className="min-h-[34px] cursor-pointer rounded-sm border border-[#e8e8e2] px-3.5 text-xs font-medium text-[#69736e]"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[34px] cursor-pointer rounded-sm bg-[#183b32] px-4 text-xs font-semibold text-white hover:bg-[#102820]"
            >
              {editionId ? 'Enregistrer les modifications' : 'Créer la commande'}
            </button>
          </div>
        </form>
      </ModaleBackoffice>

      {/* Liste tabulaire paginée & scrollable */}
      <div className="overflow-hidden rounded-sm border border-[#e8e8e2] bg-white">
        {commandesFiltrees.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-[#17231f]">
              Aucune commande ne correspond à ce filtre.
            </p>
            <p className="mt-1 text-xs text-[#69736e]">
              Ajoutez une commande manuellement ou attendez les commandes du site public.
            </p>
          </div>
        ) : (
          <div className="max-h-[420px] overflow-x-auto overflow-y-auto">
            <table className="w-full min-w-[840px] text-left text-xs">
              <thead className="sticky top-0 z-10 bg-[#fbfbf9] shadow-[0_1px_0_0_#e8e8e2]">
                <tr className="text-[#69736e]">
                  <th className="px-3.5 py-2.5 font-medium">Référence & Date</th>
                  <th className="px-3.5 py-2.5 font-medium">Client / Société</th>
                  <th className="px-3.5 py-2.5 font-medium">Livraison</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">
                    Montant TTC
                  </th>
                  <th className="px-3.5 py-2.5 font-medium">Statut</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e8e8e2]/80">
                {commandesPage.map((cmd) => (
                  <tr key={cmd.id} className="hover:bg-[#fbfbf9]">
                    <td className="px-3.5 py-2.5">
                      <p className="chiffres-tabulaires font-semibold text-[#17231f]">
                        {cmd.reference}
                      </p>
                      <p className="chiffres-tabulaires text-[11px] text-[#69736e]">
                        {new Date(cmd.dateCreation).toLocaleDateString('fr-FR')}
                      </p>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <p className="font-semibold text-[#17231f]">
                        {cmd.client.nomComplet}
                      </p>
                      <p className="text-[11px] text-[#69736e]">
                        {cmd.client.entreprise || 'Particulier'} ·{' '}
                        {cmd.client.telephone}
                      </p>
                    </td>
                    <td className="px-3.5 py-2.5 text-[#17231f]">
                      {cmd.modeLivraison}
                    </td>
                    <td className="chiffres-tabulaires px-3.5 py-2.5 text-right font-semibold text-[#183b32]">
                      {formaterMontant(cmd.totalTtcXof, devise)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <select
                        aria-label={`Statut commande ${cmd.reference}`}
                        value={cmd.statut}
                        onChange={(e) =>
                          surChangerStatut(
                            cmd.id,
                            e.target.value as StatutCommande
                          )
                        }
                        className="min-h-[30px] cursor-pointer rounded-sm border border-[#e8e8e2] bg-white px-2 py-0.5 text-xs font-medium text-[#17231f] focus:border-[#183b32] focus:outline-none"
                      >
                        {STATUTS_COMMANDE.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => definirSelection(cmd)}
                          className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#e8e8e2] bg-white px-2 text-[11px] font-medium text-[#17231f] hover:border-[#183b32]"
                        >
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>Voir</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => ouvrirEdition(cmd)}
                          className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#183b32]/30 bg-[#fbfbf9] px-2 text-[11px] font-semibold text-[#183b32] hover:bg-[#183b32] hover:text-white"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>Modifier</span>
                        </button>
                        {confirmationSuppression === cmd.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                surSupprimer(cmd.id);
                                definirConfirmationSuppression(null);
                                if (selection?.id === cmd.id) definirSelection(null);
                              }}
                              className="min-h-[28px] cursor-pointer rounded-sm bg-[#DC2626] px-2 text-[11px] font-semibold text-white"
                            >
                              Confirmer
                            </button>
                            <button
                              type="button"
                              onClick={() => definirConfirmationSuppression(null)}
                              className="min-h-[28px] cursor-pointer rounded-sm border border-[#e8e8e2] px-2 text-[11px] text-[#69736e]"
                            >
                              Non
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => definirConfirmationSuppression(cmd.id)}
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
          totalElements={commandesFiltrees.length}
          elementsParPage={taillePage}
          surChangerPage={definirPage}
          surChangerTaillePage={definirTaillePage}
        />
      </div>

      {/* Modale détail commande sélectionnée */}
      <ModaleBackoffice
        ouvert={selection !== null}
        titre={
          selection
            ? `Commande ${selection.reference} — ${selection.client.nomComplet}`
            : ''
        }
        sousTitre={
          selection
            ? `${selection.client.entreprise || 'Particulier'} · ${selection.client.telephone} · ${selection.client.ville || 'Abidjan'}`
            : undefined
        }
        surFermer={() => definirSelection(null)}
        largeur="lg"
      >
        {selection && (
          <div>
            <ul className="divide-y divide-[#e8e8e2] text-xs">
              {selection.lignes.map((l) => (
                <li
                  key={l.produit.id}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-[#17231f]">
                    {l.produit.nom}{' '}
                    <span className="chiffres-tabulaires text-[#69736e]">
                      × {l.quantite}
                    </span>
                  </span>
                  <span className="chiffres-tabulaires font-semibold text-[#17231f]">
                    {formaterMontant(l.produit.prixXof * l.quantite, devise)}
                  </span>
                </li>
              ))}
            </ul>

            {selection.client.notes && (
              <p className="mt-3 rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] p-2.5 text-xs text-[#69736e]">
                Notes client : {selection.client.notes}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e8e8e2] pt-3 text-xs">
              <div className="chiffres-tabulaires space-x-3 text-[#69736e]">
                <span>HT : {formaterMontant(selection.sousTotalXof, devise)}</span>
                <span>TVA : {formaterMontant(selection.tvaXof, devise)}</span>
                <span className="font-semibold text-[#183b32]">
                  TTC : {formaterMontant(selection.totalTtcXof, devise)}
                </span>
              </div>
              <a
                href={construireLienWhatsApp(
                  `Bonjour ${selection.client.nomComplet}, concernant votre commande KODAN ${selection.reference} (statut : ${selection.statut}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#c5a46d] px-3 py-1.5 text-xs font-semibold text-[#17231f] hover:bg-[#e1c28c]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Contacter sur WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </ModaleBackoffice>
    </div>
  );
}

interface ProprietesVueDevis {
  devis: DemandeDevisEnregistree[];
  devise: DeviseActive;
  ouvrirAjoutSignal?: number;
  surAjouter: (devis: DemandeDevisEnregistree) => void;
  surModifier: (devis: DemandeDevisEnregistree) => void;
  surChangerStatut: (id: string, statut: StatutDevis) => void;
  surSupprimer: (id: string) => void;
}

export function VueDevis({
  devis,
  devise,
  ouvrirAjoutSignal = 0,
  surAjouter,
  surModifier,
  surChangerStatut,
  surSupprimer,
}: ProprietesVueDevis) {
  const [recherche, definirRecherche] = useState('');
  const [filtreStatut, definirFiltreStatut] = useState<StatutDevis | 'Tous'>(
    'Tous'
  );
  const [page, definirPage] = useState(1);
  const [taillePage, definirTaillePage] = useState(5);
  const [selection, definirSelection] = useState<DemandeDevisEnregistree | null>(
    null
  );
  const [confirmationSuppression, definirConfirmationSuppression] = useState<
    string | null
  >(null);

  // Formulaire Ajout / Modification devis
  const [formulaireOuvert, definirFormulaireOuvert] = useState(false);
  const [editionId, definirEditionId] = useState<string | null>(null);
  const [reference, definirReference] = useState('');
  const [nomComplet, definirNomComplet] = useState('');
  const [entreprise, definirEntreprise] = useState('');
  const [telephone, definirTelephone] = useState('');
  const [email, definirEmail] = useState('');
  const [pole, definirPole] = useState<IdentifiantPole>('securite');
  const [envergure, definirEnvergure] = useState<
    DemandeDevisEnregistree['parametres']['envergure']
  >('entreprise');
  const [dureeMois, definirDureeMois] = useState(6);
  const [estimationMinXof, definirEstimationMinXof] = useState(2500000);
  const [estimationMaxXof, definirEstimationMaxXof] = useState(3500000);
  const [statutForm, definirStatutForm] = useState<StatutDevis>('Étude en cours');
  const [descriptionProjet, definirDescriptionProjet] = useState('');

  const ouvrirCreation = () => {
    definirEditionId(null);
    definirReference(
      `KDV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`
    );
    definirNomComplet('');
    definirEntreprise('');
    definirTelephone('');
    definirEmail('');
    definirPole('securite');
    definirEnvergure('entreprise');
    definirDureeMois(6);
    definirEstimationMinXof(2500000);
    definirEstimationMaxXof(3500000);
    definirStatutForm('Étude en cours');
    definirDescriptionProjet('');
    definirFormulaireOuvert(true);
  };

  useEffect(() => {
    if (ouvrirAjoutSignal > 0) {
      ouvrirCreation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvrirAjoutSignal]);

  const ouvrirEdition = (d: DemandeDevisEnregistree) => {
    definirEditionId(d.id);
    definirReference(d.reference);
    definirNomComplet(d.client.nomComplet);
    definirEntreprise(d.client.entreprise);
    definirTelephone(d.client.telephone);
    definirEmail(d.client.email);
    definirPole(d.parametres.polesSelectionnes[0] ?? 'securite');
    definirEnvergure(d.parametres.envergure);
    definirDureeMois(d.parametres.dureeMois);
    definirEstimationMinXof(d.estimationMinXof);
    definirEstimationMaxXof(d.estimationMaxXof);
    definirStatutForm(d.statut);
    definirDescriptionProjet(d.parametres.descriptionProjet);
    definirFormulaireOuvert(true);
  };

  const soumettreDevis = (ev: FormEvent) => {
    ev.preventDefault();
    if (!nomComplet.trim()) return;
    const existant = editionId ? devis.find((d) => d.id === editionId) : undefined;
    const minVal = Math.max(0, Number(estimationMinXof) || 0);
    const maxVal = Math.max(minVal, Number(estimationMaxXof) || minVal);

    const objet: DemandeDevisEnregistree = {
      id: editionId ?? `devis-${Date.now()}`,
      reference: reference.trim() || `KDV-${Date.now()}`,
      dateSoumission: existant?.dateSoumission ?? new Date().toISOString(),
      statut: statutForm,
      estimationMinXof: minVal,
      estimationMaxXof: maxVal,
      parametres: {
        polesSelectionnes: existant?.parametres.polesSelectionnes.length
          ? [pole, ...existant.parametres.polesSelectionnes.filter((p) => p !== pole)]
          : [pole],
        servicesIds: existant?.parametres.servicesIds ?? [],
        envergure,
        urgence: existant?.parametres.urgence ?? 'planifie',
        dureeMois: Math.max(1, Number(dureeMois) || 1),
        surfaceOuEffectif: existant?.parametres.surfaceOuEffectif ?? 50,
        zoneOperation: existant?.parametres.zoneOperation ?? 'urbaine',
        descriptionProjet: descriptionProjet.trim(),
      },
      client: {
        nomComplet: nomComplet.trim(),
        entreprise: entreprise.trim(),
        email: email.trim(),
        telephone: telephone.trim(),
        ville: existant?.client.ville ?? 'Abidjan',
        notes: existant?.client.notes ?? '',
      },
    };

    if (editionId) {
      surModifier(objet);
      if (selection?.id === editionId) definirSelection(objet);
    } else {
      surAjouter(objet);
      definirPage(1);
    }
    definirFormulaireOuvert(false);
  };

  const devisFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return devis.filter((d) => {
      if (filtreStatut !== 'Tous' && d.statut !== filtreStatut) return false;
      if (!q) return true;
      return (
        d.reference.toLowerCase().includes(q) ||
        d.client.nomComplet.toLowerCase().includes(q) ||
        d.client.entreprise.toLowerCase().includes(q) ||
        d.parametres.descriptionProjet.toLowerCase().includes(q)
      );
    });
  }, [devis, recherche, filtreStatut]);

  const totalPages = Math.max(1, Math.ceil(devisFiltres.length / taillePage));
  const pageEffective = Math.min(page, totalPages);
  const devisPage = devisFiltres.slice(
    (pageEffective - 1) * taillePage,
    pageEffective * taillePage
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-sm border border-[#e8e8e2] bg-white p-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-sm bg-[#f7f5ef] p-1">
          {(['Tous', ...STATUTS_DEVIS] as const).map((st) => (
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
              placeholder="Référence, entreprise, projet..."
              className="min-h-[34px] w-full bg-transparent py-1 pr-2.5 pl-2 text-xs text-[#17231f] focus:outline-none sm:w-52"
            />
          </div>
          <button
            type="button"
            onClick={ouvrirCreation}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm bg-[#183b32] px-3.5 text-xs font-semibold text-[#f7f5ef] whitespace-nowrap hover:bg-[#102820]"
          >
            <Plus className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
            <span>Ajouter un devis</span>
          </button>
        </div>
      </div>

      {/* Modale Ajouter / Modifier un devis */}
      <ModaleBackoffice
        ouvert={formulaireOuvert}
        titre={editionId ? 'Modifier le devis' : 'Ajouter un nouveau devis'}
        sousTitre="Paramétrez le client, le pôle concerné et la fourchette budgétaire."
        surFermer={() => definirFormulaireOuvert(false)}
        largeur="xl"
      >
        <form onSubmit={soumettreDevis}>
          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div>
              <label className="block font-medium text-[#17231f]">Référence *</label>
              <input
                type="text"
                required
                value={reference}
                onChange={(e) => definirReference(e.target.value)}
                className="chiffres-tabulaires mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Client *</label>
              <input
                type="text"
                required
                value={nomComplet}
                onChange={(e) => definirNomComplet(e.target.value)}
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Entreprise</label>
              <input
                type="text"
                value={entreprise}
                onChange={(e) => definirEntreprise(e.target.value)}
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Téléphone *</label>
              <input
                type="text"
                required
                value={telephone}
                onChange={(e) => definirTelephone(e.target.value)}
                className="chiffres-tabulaires mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => definirEmail(e.target.value)}
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Pôle</label>
              <select
                value={pole}
                onChange={(e) => definirPole(e.target.value as IdentifiantPole)}
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] bg-white px-2.5 py-1"
              >
                <option value="securite">Pôle Sécurité</option>
                <option value="immobilier">Pôle Immobilier</option>
                <option value="distribution">Pôle Distribution</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Envergure</label>
              <select
                value={envergure}
                onChange={(e) =>
                  definirEnvergure(
                    e.target.value as DemandeDevisEnregistree['parametres']['envergure']
                  )
                }
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] bg-white px-2.5 py-1"
              >
                <option value="particulier">Particulier</option>
                <option value="entreprise">Entreprise</option>
                <option value="industriel">Industriel</option>
                <option value="institutionnel">Institutionnel</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">
                Durée (mois)
              </label>
              <input
                type="number"
                min={1}
                value={dureeMois}
                onChange={(e) => definirDureeMois(Number(e.target.value))}
                className="chiffres-tabulaires mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Statut</label>
              <select
                value={statutForm}
                onChange={(e) =>
                  definirStatutForm(e.target.value as StatutDevis)
                }
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] bg-white px-2.5 py-1"
              >
                {STATUTS_DEVIS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">
                Estimation min HT (FCFA)
              </label>
              <input
                type="number"
                min={0}
                step={50000}
                value={estimationMinXof}
                onChange={(e) => definirEstimationMinXof(Number(e.target.value))}
                className="chiffres-tabulaires mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">
                Estimation max HT (FCFA)
              </label>
              <input
                type="number"
                min={0}
                step={50000}
                value={estimationMaxXof}
                onChange={(e) => definirEstimationMaxXof(Number(e.target.value))}
                className="chiffres-tabulaires mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-medium text-[#17231f]">
                Description du projet
              </label>
              <textarea
                rows={2}
                value={descriptionProjet}
                onChange={(e) => definirDescriptionProjet(e.target.value)}
                className="mt-1 w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1.5"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2 border-t border-[#e8e8e2] pt-3">
            <button
              type="button"
              onClick={() => definirFormulaireOuvert(false)}
              className="min-h-[34px] cursor-pointer rounded-sm border border-[#e8e8e2] px-3.5 text-xs font-medium text-[#69736e]"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[34px] cursor-pointer rounded-sm bg-[#183b32] px-4 text-xs font-semibold text-white hover:bg-[#102820]"
            >
              {editionId ? 'Enregistrer les modifications' : 'Créer le devis'}
            </button>
          </div>
        </form>
      </ModaleBackoffice>

      <div className="overflow-hidden rounded-sm border border-[#e8e8e2] bg-white">
        {devisFiltres.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-[#17231f]">
              Aucune demande de devis trouvée.
            </p>
            <p className="mt-1 text-xs text-[#69736e]">
              Ajoutez un devis manuellement ou attendez les soumissions du simulateur public.
            </p>
          </div>
        ) : (
          <div className="max-h-[420px] overflow-x-auto overflow-y-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead className="sticky top-0 z-10 bg-[#fbfbf9] shadow-[0_1px_0_0_#e8e8e2]">
                <tr className="text-[#69736e]">
                  <th className="px-3.5 py-2.5 font-medium">Référence</th>
                  <th className="px-3.5 py-2.5 font-medium">Client / Société</th>
                  <th className="px-3.5 py-2.5 font-medium">Pôles & Envergure</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">
                    Fourchette HT
                  </th>
                  <th className="px-3.5 py-2.5 font-medium">Statut</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e8e8e2]/80">
                {devisPage.map((d) => (
                  <tr key={d.id} className="hover:bg-[#fbfbf9]">
                    <td className="px-3.5 py-2.5">
                      <p className="chiffres-tabulaires font-semibold text-[#17231f]">
                        {d.reference}
                      </p>
                      <p className="chiffres-tabulaires text-[11px] text-[#69736e]">
                        {new Date(d.dateSoumission).toLocaleDateString('fr-FR')}
                      </p>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <p className="font-semibold text-[#17231f]">
                        {d.client.nomComplet}
                      </p>
                      <p className="text-[11px] text-[#69736e]">
                        {d.client.entreprise || 'Particulier'} ·{' '}
                        {d.client.telephone}
                      </p>
                    </td>
                    <td className="px-3.5 py-2.5 text-[#17231f]">
                      <span className="capitalize">
                        {d.parametres.polesSelectionnes.join(' / ')}
                      </span>{' '}
                      ·{' '}
                      <span className="capitalize text-[#69736e]">
                        {d.parametres.envergure} ({d.parametres.dureeMois} mois)
                      </span>
                    </td>
                    <td className="chiffres-tabulaires px-3.5 py-2.5 text-right font-semibold text-[#9a7b45]">
                      {formaterMontant(d.estimationMinXof, devise)} –{' '}
                      {formaterMontant(d.estimationMaxXof, devise)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <select
                        aria-label={`Statut devis ${d.reference}`}
                        value={d.statut}
                        onChange={(e) =>
                          surChangerStatut(d.id, e.target.value as StatutDevis)
                        }
                        className="min-h-[30px] cursor-pointer rounded-sm border border-[#e8e8e2] bg-white px-2 py-0.5 text-xs font-medium text-[#17231f] focus:border-[#183b32] focus:outline-none"
                      >
                        {STATUTS_DEVIS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => definirSelection(d)}
                          className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#e8e8e2] bg-white px-2 text-[11px] font-medium text-[#17231f] hover:border-[#183b32]"
                        >
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>Voir</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => ouvrirEdition(d)}
                          className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#183b32]/30 bg-[#fbfbf9] px-2 text-[11px] font-semibold text-[#183b32] hover:bg-[#183b32] hover:text-white"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>Modifier</span>
                        </button>
                        {confirmationSuppression === d.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                surSupprimer(d.id);
                                definirConfirmationSuppression(null);
                                if (selection?.id === d.id) definirSelection(null);
                              }}
                              className="min-h-[28px] cursor-pointer rounded-sm bg-[#DC2626] px-2 text-[11px] font-semibold text-white"
                            >
                              Confirmer
                            </button>
                            <button
                              type="button"
                              onClick={() => definirConfirmationSuppression(null)}
                              className="min-h-[28px] cursor-pointer rounded-sm border border-[#e8e8e2] px-2 text-[11px] text-[#69736e]"
                            >
                              Non
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => definirConfirmationSuppression(d.id)}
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
          totalElements={devisFiltres.length}
          elementsParPage={taillePage}
          surChangerPage={definirPage}
          surChangerTaillePage={definirTaillePage}
        />
      </div>

      <ModaleBackoffice
        ouvert={selection !== null}
        titre={
          selection
            ? `Dossier devis ${selection.reference} — ${selection.client.nomComplet}`
            : ''
        }
        sousTitre={
          selection
            ? `${selection.client.entreprise || 'Particulier'} · ${selection.client.telephone}`
            : undefined
        }
        surFermer={() => definirSelection(null)}
        largeur="lg"
      >
        {selection && (
          <div>
            <dl className="grid gap-3 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-[#69736e]">Envergure</dt>
                <dd className="font-semibold capitalize text-[#17231f]">
                  {selection.parametres.envergure}
                </dd>
              </div>
              <div>
                <dt className="text-[#69736e]">Urgence</dt>
                <dd className="font-semibold capitalize text-[#17231f]">
                  {selection.parametres.urgence}
                </dd>
              </div>
              <div>
                <dt className="text-[#69736e]">Durée / Volume</dt>
                <dd className="chiffres-tabulaires font-semibold text-[#17231f]">
                  {selection.parametres.dureeMois} mois ·{' '}
                  {selection.parametres.surfaceOuEffectif} u.
                </dd>
              </div>
              <div>
                <dt className="text-[#69736e]">Zone</dt>
                <dd className="font-semibold text-[#17231f]">
                  {selection.parametres.zoneOperation}
                </dd>
              </div>
            </dl>

            {selection.parametres.descriptionProjet && (
              <div className="mt-3 rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] p-3 text-xs leading-relaxed text-[#17231f]">
                <p className="font-semibold text-[#69736e]">Cahier des charges :</p>
                <p className="mt-1">{selection.parametres.descriptionProjet}</p>
              </div>
            )}

            <div className="mt-4 flex justify-end border-t border-[#e8e8e2] pt-3">
              <a
                href={construireLienWhatsApp(
                  `Bonjour ${selection.client.nomComplet}, suite à votre demande de devis KODAN ${selection.reference} (${formaterMontant(selection.estimationMinXof, devise)} à ${formaterMontant(selection.estimationMaxXof, devise)}), notre bureau d'études revient vers vous.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#c5a46d] px-3 py-1.5 text-xs font-semibold text-[#17231f] hover:bg-[#e1c28c]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Répondre via WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </ModaleBackoffice>
    </div>
  );
}

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  KeyRound,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  Trash2,
} from 'lucide-react';
import type {
  MessageContact,
  ParametresSiteKodan,
  StatutMessageContact,
} from '../../modeles/kodan.types';
import {
  estBackendConnecte,
  obtenirUrlApiBackend,
  testerSanteBackend,
  type SessionAdminMemoire,
} from '../../services/securiteBackoffice';
import { construireLienWhatsApp } from '../../services/whatsapp';
import { ModaleBackoffice } from './ModaleBackoffice';
import { PaginationBackoffice } from './PaginationBackoffice';

const STATUTS_MESSAGE: StatutMessageContact[] = ['Nouveau', 'En cours', 'Traité'];

interface ProprietesVueMessages {
  messages: MessageContact[];
  surAjouter: (message: MessageContact) => void;
  surModifier: (message: MessageContact) => void;
  surChangerStatut: (id: string, statut: StatutMessageContact) => void;
  surSupprimer: (id: string) => void;
}

export function VueMessagesContact({
  messages,
  surAjouter,
  surModifier,
  surChangerStatut,
  surSupprimer,
}: ProprietesVueMessages) {
  const [filtreStatut, definirFiltreStatut] = useState<
    StatutMessageContact | 'Tous'
  >('Tous');
  const [recherche, definirRecherche] = useState('');
  const [page, definirPage] = useState(1);
  const [taillePage, definirTaillePage] = useState(5);
  const [confirmationSuppr, definirConfirmationSuppr] = useState<string | null>(
    null
  );

  // Formulaire Ajout / Modification message
  const [formOuvert, definirFormOuvert] = useState(false);
  const [editionId, definirEditionId] = useState<string | null>(null);
  const [nom, definirNom] = useState('');
  const [telephone, definirTelephone] = useState('');
  const [email, definirEmail] = useState('');
  const [besoin, definirBesoin] = useState('Pôle Sécurité & Intervention');
  const [statutForm, definirStatutForm] =
    useState<StatutMessageContact>('Nouveau');
  const [messageTexte, definirMessageTexte] = useState('');

  const ouvrirCreation = () => {
    definirEditionId(null);
    definirNom('');
    definirTelephone('');
    definirEmail('');
    definirBesoin('Pôle Sécurité & Intervention');
    definirStatutForm('Nouveau');
    definirMessageTexte('');
    definirFormOuvert(true);
  };

  const ouvrirEdition = (m: MessageContact) => {
    definirEditionId(m.id);
    definirNom(m.nom);
    definirTelephone(m.telephone);
    definirEmail(m.email);
    definirBesoin(m.besoin);
    definirStatutForm(m.statut);
    definirMessageTexte(m.message);
    definirFormOuvert(true);
  };

  const soumettre = (ev: FormEvent) => {
    ev.preventDefault();
    if (!nom.trim()) return;
    const existant = editionId
      ? messages.find((m) => m.id === editionId)
      : undefined;

    const objet: MessageContact = {
      id: editionId ?? `msg-${Date.now()}`,
      reference:
        existant?.reference ??
        `KDN-MSG-${Math.floor(500 + Math.random() * 499)}`,
      dateCreation: existant?.dateCreation ?? new Date().toISOString(),
      nom: nom.trim(),
      telephone: telephone.trim(),
      email: email.trim(),
      besoin: besoin.trim(),
      message: messageTexte.trim(),
      statut: statutForm,
    };

    if (editionId) {
      surModifier(objet);
    } else {
      surAjouter(objet);
      definirPage(1);
    }
    definirFormOuvert(false);
  };

  const messagesFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return messages.filter((m) => {
      if (filtreStatut !== 'Tous' && m.statut !== filtreStatut) return false;
      if (!q) return true;
      return (
        m.nom.toLowerCase().includes(q) ||
        m.reference.toLowerCase().includes(q) ||
        m.besoin.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filtreStatut, recherche]);

  const totalPages = Math.max(1, Math.ceil(messagesFiltres.length / taillePage));
  const pageEffective = Math.min(page, totalPages);
  const messagesPage = messagesFiltres.slice(
    (pageEffective - 1) * taillePage,
    pageEffective * taillePage
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-sm border border-[#e8e8e2] bg-white p-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-sm bg-[#f7f5ef] p-1">
          {(['Tous', ...STATUTS_MESSAGE] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                definirFiltreStatut(st);
                definirPage(1);
              }}
              className={`min-h-[30px] cursor-pointer rounded-xs px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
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
              placeholder="Nom, besoin, référence..."
              className="min-h-[34px] w-full bg-transparent py-1 pr-2.5 pl-2 text-xs text-[#17231f] focus:outline-none sm:w-52"
            />
          </div>
          <button
            type="button"
            onClick={ouvrirCreation}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm bg-[#183b32] px-3.5 text-xs font-semibold text-[#f7f5ef] whitespace-nowrap hover:bg-[#102820]"
          >
            <Plus className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
            <span>Ajouter un message</span>
          </button>
        </div>
      </div>

      <ModaleBackoffice
        ouvert={formOuvert}
        titre={editionId ? 'Modifier le message' : 'Ajouter un message client'}
        sousTitre="Enregistrez ou mettez à jour une demande reçue par téléphone, WhatsApp ou formulaire."
        surFermer={() => definirFormOuvert(false)}
        largeur="xl"
      >
        <form onSubmit={soumettre}>
          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div>
              <label className="block font-medium text-[#17231f]">Nom *</label>
              <input
                type="text"
                required
                value={nom}
                onChange={(e) => definirNom(e.target.value)}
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
            <div className="sm:col-span-2">
              <label className="block font-medium text-[#17231f]">Besoin</label>
              <input
                type="text"
                value={besoin}
                onChange={(e) => definirBesoin(e.target.value)}
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Statut</label>
              <select
                value={statutForm}
                onChange={(e) =>
                  definirStatutForm(e.target.value as StatutMessageContact)
                }
                className="mt-1 min-h-[34px] w-full rounded-sm border border-[#e8e8e2] bg-white px-2.5 py-1"
              >
                {STATUTS_MESSAGE.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block font-medium text-[#17231f]">Message</label>
              <textarea
                rows={2}
                value={messageTexte}
                onChange={(e) => definirMessageTexte(e.target.value)}
                className="mt-1 w-full rounded-sm border border-[#e8e8e2] px-2.5 py-1.5"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2 border-t border-[#e8e8e2] pt-3">
            <button
              type="button"
              onClick={() => definirFormOuvert(false)}
              className="min-h-[34px] cursor-pointer rounded-sm border border-[#e8e8e2] px-3.5 text-xs text-[#69736e]"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[34px] cursor-pointer rounded-sm bg-[#183b32] px-4 text-xs font-semibold text-white hover:bg-[#102820]"
            >
              {editionId ? 'Enregistrer' : 'Ajouter le message'}
            </button>
          </div>
        </form>
      </ModaleBackoffice>

      <div className="overflow-hidden rounded-sm border border-[#e8e8e2] bg-white">
        {messagesFiltres.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#69736e]">
            Aucun message enregistré pour ce filtre.
          </div>
        ) : (
          <div className="max-h-[420px] overflow-x-auto overflow-y-auto">
            <table className="w-full min-w-[840px] text-left text-xs">
              <thead className="sticky top-0 z-10 bg-[#fbfbf9] shadow-[0_1px_0_0_#e8e8e2]">
                <tr className="text-[#69736e]">
                  <th className="px-3.5 py-2.5 font-medium">Référence</th>
                  <th className="px-3.5 py-2.5 font-medium">Expéditeur</th>
                  <th className="px-3.5 py-2.5 font-medium">Besoin & Message</th>
                  <th className="px-3.5 py-2.5 font-medium">Statut</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e8e8e2]/80">
                {messagesPage.map((msg) => (
                  <tr key={msg.id} className="hover:bg-[#fbfbf9]">
                    <td className="px-3.5 py-2.5">
                      <p className="chiffres-tabulaires font-semibold text-[#17231f]">
                        {msg.reference}
                      </p>
                      <p className="chiffres-tabulaires text-[11px] text-[#69736e]">
                        {new Date(msg.dateCreation).toLocaleDateString('fr-FR')}
                      </p>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <p className="font-semibold text-[#17231f]">{msg.nom}</p>
                      <p className="chiffres-tabulaires text-[11px] text-[#69736e]">
                        {msg.telephone} {msg.email ? `· ${msg.email}` : ''}
                      </p>
                    </td>
                    <td className="max-w-sm px-3.5 py-2.5">
                      <p className="font-medium text-[#9a7b45]">{msg.besoin}</p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-[#17231f]">
                        {msg.message || 'Aucun détail complémentaire.'}
                      </p>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <select
                        aria-label={`Statut message ${msg.reference}`}
                        value={msg.statut}
                        onChange={(e) =>
                          surChangerStatut(
                            msg.id,
                            e.target.value as StatutMessageContact
                          )
                        }
                        className="min-h-[30px] cursor-pointer rounded-sm border border-[#e8e8e2] bg-white px-2 text-xs font-medium text-[#17231f]"
                      >
                        {STATUTS_MESSAGE.map((s) => (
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
                            `Bonjour ${msg.nom}, suite à votre message KODAN (${msg.besoin}), un conseiller vous répond.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[28px] items-center gap-1 rounded-sm bg-[#c5a46d] px-2 text-[11px] font-semibold text-[#17231f] hover:bg-[#e1c28c]"
                        >
                          <MessageCircle className="h-3 w-3" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => ouvrirEdition(msg)}
                          className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#183b32]/30 bg-[#fbfbf9] px-2 text-[11px] font-semibold text-[#183b32] hover:bg-[#183b32] hover:text-white"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>Modifier</span>
                        </button>
                        {confirmationSuppr === msg.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                surSupprimer(msg.id);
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
                            onClick={() => definirConfirmationSuppr(msg.id)}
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
          totalElements={messagesFiltres.length}
          elementsParPage={taillePage}
          surChangerPage={definirPage}
          surChangerTaillePage={definirTaillePage}
        />
      </div>
    </div>
  );
}

interface ProprietesVueParametres {
  parametres: ParametresSiteKodan;
  session: SessionAdminMemoire;
  surSauvegarderParametres: (p: Partial<ParametresSiteKodan>) => void;
  surChangerMotDePasse: (nouveauMdp: string) => Promise<void>;
  surRechargerDonnees: () => void;
}

export function VueParametresBackoffice({
  parametres,
  session,
  surSauvegarderParametres,
  surChangerMotDePasse,
  surRechargerDonnees,
}: ProprietesVueParametres) {
  const [form, definirForm] = useState<ParametresSiteKodan>({ ...parametres });
  const [sauvegardeOk, definirSauvegardeOk] = useState(false);

  useEffect(() => {
    definirForm({ ...parametres });
  }, [parametres]);

  const [nouveauMdp, definirNouveauMdp] = useState('');
  const [confirmationMdp, definirConfirmationMdp] = useState('');
  const [msgMdp, definirMsgMdp] = useState<{ type: 'ok' | 'err'; texte: string } | null>(
    null
  );
  const [synchroOk, definirSynchroOk] = useState(false);

  const [etatSante, definirEtatSante] = useState<{
    enCours: boolean;
    ok?: boolean;
    message?: string;
  }>({ enCours: false });

  const backendConnecte = estBackendConnecte();
  const urlBackend = obtenirUrlApiBackend();

  const gererSauvegardeSite = (ev: FormEvent) => {
    ev.preventDefault();
    surSauvegarderParametres(form);
    definirSauvegardeOk(true);
    window.setTimeout(() => definirSauvegardeOk(false), 3000);
  };

  const gererChangementMdp = async (ev: FormEvent) => {
    ev.preventDefault();
    definirMsgMdp(null);
    if (nouveauMdp.length < 8) {
      definirMsgMdp({
        type: 'err',
        texte: 'Le nouveau mot de passe doit contenir au moins 8 caractères.',
      });
      return;
    }
    if (nouveauMdp !== confirmationMdp) {
      definirMsgMdp({
        type: 'err',
        texte: 'La confirmation ne correspond pas au nouveau mot de passe.',
      });
      return;
    }
    try {
      await surChangerMotDePasse(nouveauMdp);
      definirNouveauMdp('');
      definirConfirmationMdp('');
      definirMsgMdp({
        type: 'ok',
        texte: 'Mot de passe administrateur mis à jour avec succès.',
      });
    } catch (err: unknown) {
      definirMsgMdp({
        type: 'err',
        texte:
          err instanceof Error
            ? err.message
            : 'Erreur lors de la mise à jour du mot de passe.',
      });
    }
  };

  const verifierConnexionBackend = async () => {
    definirEtatSante({ enCours: true });
    const resultat = await testerSanteBackend();
    definirEtatSante({
      enCours: false,
      ok: resultat.ok,
      message: resultat.message,
    });
  };

  return (
    <div className="space-y-4">
      {/* Coordonnées officielles du site */}
      <form
        onSubmit={gererSauvegardeSite}
        className="rounded-sm border border-[#e8e8e2] bg-white p-4"
      >
        <div className="border-b border-[#e8e8e2] pb-4">
          <h2 className="text-base font-semibold text-[#17231f]">
            Coordonnées officielles KODAN
          </h2>
          <p className="mt-0.5 text-xs text-[#69736e]">
            Informations affichées sur la page Contact et dans les échanges clients.
          </p>
        </div>

        <div className="mt-5 grid gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="block font-medium text-[#17231f]">
              Téléphone affiché
            </label>
            <input
              type="text"
              value={form.telephoneAffiche}
              onChange={(e) =>
                definirForm({ ...form, telephoneAffiche: e.target.value })
              }
              className="chiffres-tabulaires mt-1 min-h-[40px] w-full rounded-sm border border-[#e8e8e2] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium text-[#17231f]">
              Numéro WhatsApp (format international sans +)
            </label>
            <input
              type="text"
              value={form.whatsappNumero}
              onChange={(e) =>
                definirForm({ ...form, whatsappNumero: e.target.value })
              }
              className="chiffres-tabulaires mt-1 min-h-[40px] w-full rounded-sm border border-[#e8e8e2] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium text-[#17231f]">
              Adresse e-mail officielle
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => definirForm({ ...form, email: e.target.value })}
              className="mt-1 min-h-[40px] w-full rounded-sm border border-[#e8e8e2] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium text-[#17231f]">
              Horaires & astreinte
            </label>
            <input
              type="text"
              value={form.horaires}
              onChange={(e) => definirForm({ ...form, horaires: e.target.value })}
              className="mt-1 min-h-[40px] w-full rounded-sm border border-[#e8e8e2] px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-medium text-[#17231f]">
              Adresse du centre opérationnel
            </label>
            <input
              type="text"
              value={form.adresse}
              onChange={(e) => definirForm({ ...form, adresse: e.target.value })}
              className="mt-1 min-h-[40px] w-full rounded-sm border border-[#e8e8e2] px-3 py-2"
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4">
          {sauvegardeOk ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
              <Check className="h-4 w-4" />
              Paramètres enregistrés
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="min-h-[40px] cursor-pointer rounded-sm bg-[#183b32] px-5 text-xs font-semibold text-[#f7f5ef] hover:bg-[#102820]"
          >
            Enregistrer les coordonnées
          </button>
        </div>
      </form>

      {/* Architecture Backend découplé (Local / GitHub / Vercel) */}
      <div className="rounded-sm border border-[#e8e8e2] bg-white p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#e8e8e2] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#17231f]">
              <Server className="h-4 w-4 text-[#9a7b45]" aria-hidden="true" />
              <span>Backend API découplé (Local & Vercel)</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#69736e]">
              Le dossier <code className="chiffres-tabulaires">/backend</code> est prêt à tourner en local ou à être déployé sur Vercel via GitHub.
            </p>
          </div>
          <button
            type="button"
            onClick={verifierConnexionBackend}
            disabled={etatSante.enCours}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3.5 text-xs font-semibold text-[#17231f] whitespace-nowrap hover:border-[#183b32]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${etatSante.enCours ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Tester la connexion API</span>
          </button>
        </div>

        <dl className="mt-4 divide-y divide-[#e8e8e2] text-xs">
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row">
            <dt className="text-[#69736e]">Mode de fonctionnement actuel</dt>
            <dd className="font-semibold text-[#17231f]">
              {backendConnecte
                ? '100 % API REST (VITE_API_URL configuré)'
                : 'VITE_API_URL non défini — configurez .env'}
            </dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row">
            <dt className="text-[#69736e]">Variable VITE_API_URL</dt>
            <dd className="chiffres-tabulaires font-medium text-[#183b32]">
              {urlBackend || 'Non définie'}
            </dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row">
            <dt className="text-[#69736e]">Lancement backend en local</dt>
            <dd className="chiffres-tabulaires text-[#17231f]">
              cd backend &amp;&amp; npm install &amp;&amp; npm run dev
            </dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row">
            <dt className="text-[#69736e]">Connexion ultérieure frontend</dt>
            <dd className="chiffres-tabulaires text-[#17231f]">
              VITE_API_URL=http://localhost:4000 (ou URL Vercel)
            </dd>
          </div>
        </dl>

        {etatSante.message && (
          <p
            className={`mt-4 rounded-sm border px-3.5 py-2.5 text-xs font-medium ${
              etatSante.ok
                ? 'border-[#16A34A]/30 bg-[#16A34A]/5 text-[#15803D]'
                : 'border-[#D97706]/30 bg-[#D97706]/5 text-[#92400E]'
            }`}
          >
            {etatSante.message}
          </p>
        )}
      </div>

      {/* Sécurité administrateur & réinitialisation */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={gererChangementMdp}
          className="rounded-sm border border-[#e8e8e2] bg-white p-6"
        >
          <h3 className="flex items-center gap-2 text-base font-semibold text-[#17231f]">
            <KeyRound className="h-4 w-4 text-[#9a7b45]" aria-hidden="true" />
            <span>Modifier le mot de passe administrateur</span>
          </h3>
          <p className="mt-1 text-xs text-[#69736e]">
            Connecté en tant que <strong className="text-[#17231f]">{session.email}</strong>
          </p>

          {msgMdp && (
            <p
              className={`mt-3 rounded-sm border px-3 py-2 text-xs font-medium ${
                msgMdp.type === 'ok'
                  ? 'border-[#16A34A]/30 bg-[#16A34A]/5 text-[#15803D]'
                  : 'border-[#DC2626]/30 bg-[#DC2626]/5 text-[#991B1B]'
              }`}
            >
              {msgMdp.texte}
            </p>
          )}

          <div className="mt-4 space-y-3 text-xs">
            <div>
              <label className="block font-medium text-[#17231f]">
                Nouveau mot de passe (min. 8 caractères)
              </label>
              <input
                type="password"
                minLength={8}
                required
                value={nouveauMdp}
                onChange={(e) => definirNouveauMdp(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">
                Confirmer le nouveau mot de passe
              </label>
              <input
                type="password"
                minLength={8}
                required
                value={confirmationMdp}
                onChange={(e) => definirConfirmationMdp(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <button
              type="submit"
              className="min-h-[38px] cursor-pointer rounded-sm bg-[#183b32] px-4 text-xs font-semibold text-white hover:bg-[#102820]"
            >
              Mettre à jour le mot de passe
            </button>
          </div>
        </form>

        <div className="flex flex-col justify-between rounded-sm border border-[#e8e8e2] bg-white p-6">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#17231f]">
              <RotateCcw className="h-4 w-4 text-[#9a7b45]" aria-hidden="true" />
              <span>Synchroniser depuis le serveur API</span>
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#69736e]">
              Recharge l’intégralité du catalogue, des services, des lots 12 Villas, des commandes, devis et messages directement depuis la base du serveur backend.
            </p>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                surRechargerDonnees();
                definirSynchroOk(true);
                window.setTimeout(() => definirSynchroOk(false), 2500);
              }}
              className="min-h-[38px] cursor-pointer rounded-sm bg-[#183b32] px-4 text-xs font-semibold text-white hover:bg-[#102820]"
            >
              Actualiser les données API
            </button>
            {synchroOk && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                <Check className="h-4 w-4" />
                Synchronisé
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

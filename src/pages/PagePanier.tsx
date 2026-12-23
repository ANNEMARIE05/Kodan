import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Clock,
  FileCheck2,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  Wrench,
} from 'lucide-react';
import { animerEntreeSectionGsap } from '../animations/moteurAnimations';
import { CarteAnimeeGsap } from '../composants/CarteAnimeeGsap';
import { ImageResiliente } from '../composants/ImageResiliente';
import {
  formaterMontant,
  LOGO_KODAN,
} from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import {
  naviguerVers,
  ouvrirDetailProduit,
  revenirPagePrecedente,
} from '../magasin/trancheNavigation';
import {
  ajouterAuPanier,
  changerDevise,
  enregistrerCommande,
  modifierQuantite,
  retirerDuPanier,
  viderPanier,
} from '../magasin/tranchePanier';
import type { CommandeClient, CoordonneesClient } from '../modeles/kodan.types';
import { serviceKodan } from '../services/serviceKodan';
import { construireMessagePanier, ouvrirWhatsApp } from '../services/whatsapp';

const COORDONNEES_INITIALES: CoordonneesClient = {
  nomComplet: '',
  entreprise: '',
  email: '',
  telephone: '',
  ville: '',
  notes: '',
};

const MODES_LIVRAISON: {
  id: CommandeClient['modeLivraison'];
  titre: string;
  detail: string;
  delai: string;
  icone: 'truck' | 'wrench' | 'building';
}[] = [
  {
    id: 'Livraison sur site',
    titre: 'Livraison sur site',
    detail: 'Acheminement sécurisé par flotte KODAN sur votre site ou chantier.',
    delai: '24 à 48 h ouvrées',
    icone: 'truck',
  },
  {
    id: 'Installation clé en main',
    titre: 'Installation clé en main',
    detail: 'Livraison, pose, paramétrage et mise en service par nos techniciens.',
    delai: 'Sur créneau planifié',
    icone: 'wrench',
  },
  {
    id: 'Retrait dépôt KODAN',
    titre: 'Retrait dépôt KODAN',
    detail: 'Mise à disposition prioritaire à notre base logistique centrale.',
    delai: 'Sous 4 h ouvrées',
    icone: 'building',
  },
];

export function PagePanier() {
  const dispatch = utiliserDispatchKodan();
  const { lignes, devise, historiqueCommandes } = utiliserSelecteurKodan(
    (e) => e.panier
  );
  const utilisateur = utiliserSelecteurKodan(
    (e) => e.authentification.utilisateur
  );
  // Catalogue synchronisé depuis l'API (ou cache local en mode autonome)
  const produitsActifs = utiliserSelecteurKodan((e) => e.backoffice.produits);

  const [etape, definirEtape] = useState<'panier' | 'formulaire' | 'confirmation'>(
    'panier'
  );
  const [client, definirClient] = useState<CoordonneesClient>(COORDONNEES_INITIALES);
  const [modeLivraison, definirModeLivraison] =
    useState<CommandeClient['modeLivraison']>('Livraison sur site');
  const [erreur, definirErreur] = useState('');
  const [envoiEnCours, definirEnvoiEnCours] = useState(false);
  const [commandeConfirmee, definirCommandeConfirmee] =
    useState<CommandeClient | null>(null);
  const [confirmerVidage, definirConfirmerVidage] = useState(false);

  const conteneurRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (utilisateur) {
      definirClient((prev) => ({
        ...prev,
        nomComplet: prev.nomComplet || utilisateur.nomComplet,
        entreprise: prev.entreprise || utilisateur.entreprise,
        email: prev.email || utilisateur.email,
        telephone: prev.telephone || utilisateur.telephone,
      }));
    }
  }, [utilisateur]);

  useEffect(() => {
    if (lignes.length === 0 && etape === 'formulaire') {
      definirEtape('panier');
    }
  }, [lignes.length, etape]);

  useEffect(() => {
    const ctx = animerEntreeSectionGsap(conteneurRef.current, '[data-bloc-panier]');
    return () => {
      ctx?.revert();
    };
  }, [etape]);

  const totalArticles = useMemo(
    () => lignes.reduce((acc, l) => acc + l.quantite, 0),
    [lignes]
  );

  const sousTotalXof = useMemo(
    () => lignes.reduce((acc, l) => acc + l.produit.prixXof * l.quantite, 0),
    [lignes]
  );
  const tvaXof = Math.round(sousTotalXof * 0.18);
  const totalTtcXof = sousTotalXof + tvaXof;

  const produitsSuggestions = useMemo(() => {
    const idsDansPanier = new Set(lignes.map((l) => l.produit.id));
    const disponibles = produitsActifs.filter((p) => !idsDansPanier.has(p.id));
    return (disponibles.length > 0 ? disponibles : produitsActifs).slice(
      0,
      lignes.length === 0 ? 3 : 2
    );
  }, [lignes, produitsActifs]);

  const numeroEtapeActive =
    etape === 'panier' ? 1 : etape === 'formulaire' ? 2 : 3;

  const validerFormulaire = async (ev: FormEvent) => {
    ev.preventDefault();
    definirErreur('');

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!client.nomComplet.trim() || !client.telephone.trim()) {
      definirErreur(
        'Veuillez renseigner votre nom complet et votre numéro de téléphone.'
      );
      return;
    }
    if (!regexEmail.test(client.email.trim())) {
      definirErreur(
        'Veuillez saisir une adresse e-mail professionnelle valide.'
      );
      return;
    }

    try {
      definirEnvoiEnCours(true);
      const commande = await serviceKodan.validerCommande(
        lignes,
        client,
        modeLivraison
      );
      dispatch(enregistrerCommande(commande));
      definirCommandeConfirmee(commande);
      definirClient(COORDONNEES_INITIALES);
      definirEtape('confirmation');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      definirErreur(
        'Impossible d’enregistrer la commande. Veuillez réessayer.'
      );
    } finally {
      definirEnvoiEnCours(false);
    }
  };

  const renderIconeLivraison = (
    icone: 'truck' | 'wrench' | 'building',
    actif: boolean
  ) => {
    const classe = `h-4 w-4 shrink-0 ${actif ? 'text-[#c5a46d]' : 'text-[#183b32]'}`;
    if (icone === 'truck') return <Truck className={classe} aria-hidden="true" />;
    if (icone === 'wrench') return <Wrench className={classe} aria-hidden="true" />;
    return <Building2 className={classe} aria-hidden="true" />;
  };

  return (
    <div className="bg-[#f7f5ef]">
      {/* En-tête éditorial Obsidienne & Or */}
      <section className="trame-ingenierie-sombre bg-[#102820] text-[#f7f5ef]">
        <div className="mx-auto max-w-[1320px] px-4 pt-6 pb-10 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8">
          {/* Barre de contexte supérieure : Retour, Fil d'Ariane, Devise */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={() => dispatch(revenirPagePrecedente())}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs font-semibold text-[#f7f5ef] transition-colors hover:text-[#c5a46d]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Retour</span>
              </button>

              <nav
                aria-label="Fil d'Ariane"
                className="hidden items-center gap-2 text-xs text-[#9BA39E] sm:flex"
              >
                <button
                  type="button"
                  onClick={() => dispatch(naviguerVers('accueil'))}
                  className="cursor-pointer transition-colors hover:text-white"
                >
                  Accueil
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => dispatch(naviguerVers('catalogue'))}
                  className="cursor-pointer transition-colors hover:text-white"
                >
                  Catalogue
                </button>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-[#c5a46d]">Panier</span>
              </nav>
            </div>

            {/* Sélecteur de devise FCFA / EUR */}
            <div className="inline-flex rounded-sm border border-white/15 bg-white/5 p-1">
              {(['XOF', 'EUR'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => dispatch(changerDevise(d))}
                  className={`cursor-pointer rounded-xs px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    devise === d
                      ? 'bg-[#c5a46d] text-[#102820]'
                      : 'text-[#d0d9d3] hover:text-white'
                  }`}
                >
                  {d === 'XOF' ? 'FCFA' : 'EUR €'}
                </button>
              ))}
            </div>
          </div>

          {/* Titre éditorial + Tunnel 3 étapes */}
          <div className="mt-7 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#c5a46d]">
                KODAN — Approvisionnement & Bon de Commande Officiel
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                {etape === 'panier'
                  ? 'Votre sélection sur mesure'
                  : etape === 'formulaire'
                    ? 'Modalités de déploiement & coordonnées'
                    : 'Bon de commande officiel confirmé'}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#B9C1BC] sm:text-base">
                {etape === 'confirmation'
                  ? 'Votre dossier a été enregistré. Un chargé d’affaires KODAN coordonne désormais la préparation de votre commande.'
                  : lignes.length > 0
                    ? `${totalArticles} équipement${totalArticles > 1 ? 's' : ''} ou forfait${totalArticles > 1 ? 's' : ''} prêt${totalArticles > 1 ? 's' : ''} pour validation et planification logistique.`
                    : 'Composez votre sélection d’équipements de sécurité, matériels BTP ou forfaits logistiques depuis notre catalogue.'}
              </p>
            </div>

            {/* Indicateur d'étapes architectural */}
            <ol
              aria-label="Étapes de commande"
              className="grid grid-cols-3 gap-2 sm:gap-4 lg:min-w-[440px]"
            >
              {[
                { num: '01', titre: 'Sélection', id: 1 },
                { num: '02', titre: 'Déploiement', id: 2 },
                { num: '03', titre: 'Confirmation', id: 3 },
              ].map((step) => {
                const estTerminee = numeroEtapeActive > step.id;
                const estActive = numeroEtapeActive === step.id;
                const estCliquable = step.id === 1 && etape === 'formulaire';

                return (
                  <li key={step.num}>
                    <button
                      type="button"
                      disabled={!estCliquable}
                      onClick={() => {
                        if (estCliquable) definirEtape('panier');
                      }}
                      className={`w-full border-t-2 pt-2.5 text-left transition-colors ${
                        estActive
                          ? 'border-[#c5a46d] text-white'
                          : estTerminee
                            ? 'border-[#183b32] text-[#c5a46d]'
                            : 'border-white/15 text-[#7F8882]'
                      } ${estCliquable ? 'cursor-pointer hover:text-white' : 'cursor-default'}`}
                    >
                      <span className="chiffres-tabulaires block text-[11px] font-semibold">
                        {step.num}
                      </span>
                      <span className="mt-0.5 block truncate text-xs font-medium sm:text-sm">
                        {step.titre}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* Corps principal de la page */}
      <section ref={conteneurRef} className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {/* ÉTAPE 3 : REÇU OFFICIEL DE COMMANDE */}
          {etape === 'confirmation' && commandeConfirmee ? (
            <div data-bloc-panier className="mx-auto max-w-4xl space-y-6">
              <article className="overflow-hidden rounded-sm border border-[#e8e8e2]/60 bg-white shadow-xs">
                {/* Bandeau officiel Émeraude Profond */}
                <div className="flex flex-col justify-between gap-5 border-b border-[#c5a46d]/30 bg-[#183b32] p-6 text-[#f7f5ef] sm:flex-row sm:items-center sm:p-8">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-[#c5a46d]/40 bg-[#102820]/40">
                      <Check
                        className="h-6 w-6 text-[#c5a46d]"
                        aria-hidden="true"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#c5a46d]">
                        Confirmation enregistrée · Statut : {commandeConfirmee.statut}
                      </p>
                      <h2 className="mt-1 text-xl font-semibold text-white sm:text-2xl">
                        Bon de commande {commandeConfirmee.reference}
                      </h2>
                    </div>
                  </div>

                  <div className="inline-flex self-start rounded-sm bg-white px-3.5 py-2 sm:self-auto">
                    <img
                      src={LOGO_KODAN}
                      alt="KODAN Groupe d'Intervention"
                      referrerPolicy="no-referrer"
                      className="h-8 w-auto object-contain"
                    />
                  </div>
                </div>

                {/* Informations client & synthèse financière */}
                <div className="grid gap-6 border-b border-[#e8e8e2] p-6 sm:grid-cols-2 sm:p-8">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-[#9a7b45]">
                      Donneur d’ordre & déploiement
                    </p>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#69736e]">Contact</dt>
                        <dd className="text-right font-semibold text-[#17231f]">
                          {commandeConfirmee.client.nomComplet}
                        </dd>
                      </div>
                      {commandeConfirmee.client.entreprise && (
                        <div className="flex justify-between gap-4">
                          <dt className="text-[#69736e]">Organisation</dt>
                          <dd className="text-right font-medium text-[#17231f]">
                            {commandeConfirmee.client.entreprise}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#69736e]">Coordonnées</dt>
                        <dd className="text-right text-[#17231f]">
                          {commandeConfirmee.client.telephone} ·{' '}
                          {commandeConfirmee.client.email}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#69736e]">Mode choisi</dt>
                        <dd className="text-right font-semibold text-[#183b32]">
                          {commandeConfirmee.modeLivraison}
                        </dd>
                      </div>
                      {commandeConfirmee.client.ville && (
                        <div className="flex justify-between gap-4">
                          <dt className="text-[#69736e]">Site d’intervention</dt>
                          <dd className="text-right text-[#17231f]">
                            {commandeConfirmee.client.ville}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  <div className="rounded-sm border border-[#e8e8e2]/60 bg-[#fbfbf9] p-5">
                    <p className="text-xs font-semibold text-[#9a7b45]">
                      Synthèse financière
                    </p>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between text-[#69736e]">
                        <dt>Sous-total HT</dt>
                        <dd className="chiffres-tabulaires font-medium text-[#17231f]">
                          {formaterMontant(commandeConfirmee.sousTotalXof, devise)}
                        </dd>
                      </div>
                      <div className="flex justify-between text-[#69736e]">
                        <dt>TVA (18 %)</dt>
                        <dd className="chiffres-tabulaires font-medium text-[#17231f]">
                          {formaterMontant(commandeConfirmee.tvaXof, devise)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between border-t border-[#e8e8e2] pt-3">
                        <dt className="font-semibold text-[#17231f]">Total TTC</dt>
                        <dd className="chiffres-tabulaires text-xl font-semibold text-[#183b32]">
                          {formaterMontant(commandeConfirmee.totalTtcXof, devise)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Détail des lignes commandées */}
                <div className="p-6 sm:p-8">
                  <p className="text-xs font-semibold text-[#9a7b45]">
                    Détail des équipements & forfaits commandés
                  </p>
                  <ul className="mt-4 divide-y divide-[#e8e8e2]">
                    {commandeConfirmee.lignes.map((ligne) => (
                      <li
                        key={ligne.produit.id}
                        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={ligne.produit.image}
                            alt={ligne.produit.nom}
                            referrerPolicy="no-referrer"
                            className="h-14 w-16 shrink-0 rounded-sm border border-[#e8e8e2]/60 object-cover"
                          />
                          <div>
                            <p className="chiffres-tabulaires text-xs text-[#69736e]">
                              {ligne.produit.reference} · {ligne.produit.modeAcquisition}
                            </p>
                            <p className="text-sm font-semibold text-[#17231f]">
                              {ligne.produit.nom}
                            </p>
                            <p className="chiffres-tabulaires text-xs text-[#69736e]">
                              {formaterMontant(ligne.produit.prixXof, devise)} ×{' '}
                              {ligne.quantite}
                            </p>
                          </div>
                        </div>
                        <p className="chiffres-tabulaires text-sm font-semibold text-[#17231f] sm:text-right">
                          {formaterMontant(
                            ligne.produit.prixXof * ligne.quantite,
                            devise
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 rounded-sm border border-[#c5a46d]/30 bg-[#fbfbf9] p-4 text-xs leading-relaxed text-[#69736e]">
                    Un chargé d’affaires KODAN vous contacte sous{' '}
                    <strong className="font-semibold text-[#17231f]">
                      2 heures ouvrées
                    </strong>{' '}
                    pour confirmer votre créneau de{' '}
                    {commandeConfirmee.modeLivraison.toLowerCase()} et vous transmettre votre facture proforma définitive.
                  </div>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-5 py-2.5 text-xs font-semibold text-[#17231f] transition-colors hover:border-[#183b32] hover:bg-white"
                    >
                      <Printer className="h-4 w-4 text-[#9a7b45]" aria-hidden="true" />
                      <span>Imprimer le récapitulatif</span>
                    </button>

                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => dispatch(naviguerVers('catalogue'))}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#183b32] px-6 py-2.5 text-xs font-semibold text-[#f7f5ef] transition-colors hover:bg-[#102820]"
                      >
                        <span>Retour au catalogue</span>
                        <ArrowRight className="h-4 w-4 text-[#c5a46d]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          ) : lignes.length === 0 ? (
            /* ÉTAT PANIER VIDE — ÉDITORIAL CHIC + SUGGESTIONS DIRECTES */
            <div className="space-y-12">
              <div
                data-bloc-panier
                className="mx-auto max-w-2xl rounded-sm border border-[#e8e8e2]/55 bg-white p-8 text-center sm:p-12"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-sm border border-[#c5a46d]/35 bg-[#fbfbf9]">
                  <ShoppingBag
                    className="h-7 w-7 text-[#183b32]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-5 text-xs font-semibold text-[#9a7b45]">
                  Sélection vide
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#17231f]">
                  Votre panier KODAN attend votre sélection
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#69736e]">
                  Ajoutez des équipements de sécurité électronique, du matériel BTP ou des forfaits logistiques pour préparer votre bon de commande en quelques instants.
                </p>

                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => dispatch(naviguerVers('catalogue'))}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#183b32] px-6 py-3 text-sm font-semibold text-[#f7f5ef] transition-colors hover:bg-[#102820]"
                  >
                    <span>Explorer le catalogue</span>
                    <ArrowRight className="h-4 w-4 text-[#c5a46d]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(naviguerVers('devis'))}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-6 py-3 text-sm font-semibold text-[#17231f] transition-colors hover:border-[#183b32] hover:bg-white"
                  >
                    <span>Demander un devis sur mesure</span>
                  </button>
                </div>
              </div>

              {/* Sélection recommandée pour démarrage rapide */}
              <div data-bloc-panier>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-semibold text-[#9a7b45]">
                      Sélection rapide KODAN
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-[#17231f] sm:text-2xl">
                      Équipements et forfaits les plus sollicités
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch(naviguerVers('catalogue'))}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#183b32] hover:text-[#9a7b45]"
                  >
                    <span>Voir tout le catalogue</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-3">
                  {produitsSuggestions.map((produit) => (
                    <CarteAnimeeGsap
                      key={produit.id}
                      className="flex flex-col justify-between rounded-sm border border-[#e8e8e2]/45 bg-white"
                    >
                      <div>
                        <div className="h-44 overflow-hidden border-b border-[#e8e8e2]">
                          <ImageResiliente
                            src={produit.image}
                            alt={produit.nom}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-5">
                          <p className="chiffres-tabulaires text-xs text-[#69736e]">
                            {produit.categorie} · {produit.reference}
                          </p>
                          <h3 className="mt-1.5 text-base font-semibold text-[#17231f]">
                            {produit.nom}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#69736e]">
                            {produit.resume}
                          </p>
                        </div>
                      </div>
                      <div className="border-t border-[#e8e8e2] bg-[#fbfbf9] px-5 py-4">
                        <div className="flex items-baseline justify-between">
                          <span className="chiffres-tabulaires text-base font-semibold text-[#183b32]">
                            {formaterMontant(produit.prixXof, devise)}
                          </span>
                          <span className="text-[11px] text-[#69736e]">
                            HT · {produit.modeAcquisition}
                          </span>
                        </div>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => dispatch(ouvrirDetailProduit(produit.id))}
                            className="min-h-[40px] flex-1 cursor-pointer rounded-sm border border-[#e8e8e2] bg-white px-3 text-xs font-medium text-[#17231f] transition-colors hover:bg-[#f7f5ef]"
                          >
                            Détails
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              dispatch(ajouterAuPanier({ produit, quantite: 1 }))
                            }
                            className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#183b32] px-3 text-xs font-medium text-[#f7f5ef] transition-colors hover:bg-[#102820]"
                          >
                            <Plus className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
                            <span>Ajouter</span>
                          </button>
                        </div>
                      </div>
                    </CarteAnimeeGsap>
                  ))}
                </div>
              </div>

              {/* Aperçu discret des commandes récentes si existantes */}
              {historiqueCommandes.length > 0 && (
                <div
                  data-bloc-panier
                  className="rounded-sm border border-[#e8e8e2]/55 bg-white p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e8e2] pb-4">
                    <div>
                      <p className="text-xs font-semibold text-[#9a7b45]">
                        Historique client
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-[#17231f]">
                        Vos dernières commandes validées ({historiqueCommandes.length})
                      </h3>
                    </div>
                  </div>
                  <div className="mt-4 divide-y divide-[#e8e8e2]">
                    {historiqueCommandes.slice(0, 3).map((cmd) => (
                      <div
                        key={cmd.id}
                        className="flex flex-col justify-between gap-2 py-3.5 text-sm sm:flex-row sm:items-center"
                      >
                        <div>
                          <span className="chiffres-tabulaires font-semibold text-[#17231f]">
                            {cmd.reference}
                          </span>
                          <span className="mx-2 text-[#69736e]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs text-[#69736e]">
                            {new Date(cmd.dateCreation).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                            })}{' '}
                            — {cmd.modeLivraison}
                          </span>
                        </div>
                        <span className="chiffres-tabulaires font-semibold text-[#183b32]">
                          {formaterMontant(cmd.totalTtcXof, devise)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ÉTAPES 1 & 2 : ARCHITECTURE 2 COLONNES (LISTE / FORMULAIRE + RÉCAPITULATIF STICKY) */
            <div className="grid items-start gap-8 lg:grid-cols-12">
              {/* Colonne gauche : Articles ou Formulaire */}
              <div data-bloc-panier className="space-y-6 lg:col-span-7 xl:col-span-8">
                {etape === 'panier' ? (
                  <>
                    {/* Barre d'actions de la liste */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e8e2] pb-4">
                      <h2 className="text-base font-semibold text-[#17231f] sm:text-lg">
                        Articles dans votre sélection{' '}
                        <span className="chiffres-tabulaires text-sm font-normal text-[#69736e]">
                          ({totalArticles})
                        </span>
                      </h2>

                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => dispatch(naviguerVers('catalogue'))}
                          className="cursor-pointer text-xs font-semibold text-[#183b32] transition-colors hover:text-[#9a7b45]"
                        >
                          + Ajouter d’autres articles
                        </button>

                        {!confirmerVidage ? (
                          <button
                            type="button"
                            onClick={() => definirConfirmerVidage(true)}
                            className="cursor-pointer text-xs text-[#69736e] transition-colors hover:text-[#9a7b45]"
                          >
                            Vider le panier
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-2 text-xs">
                            <span className="text-[#69736e]">Tout retirer ?</span>
                            <button
                              type="button"
                              onClick={() => {
                                dispatch(viderPanier());
                                definirConfirmerVidage(false);
                              }}
                              className="cursor-pointer font-semibold text-[#9a7b45] underline"
                            >
                              Oui
                            </button>
                            <button
                              type="button"
                              onClick={() => definirConfirmerVidage(false)}
                              className="cursor-pointer text-[#69736e] hover:text-[#17231f]"
                            >
                              Annuler
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Liste chic des lignes du panier */}
                    <ul className="space-y-4">
                      {lignes.map((ligne) => (
                        <li
                          key={ligne.produit.id}
                          className="overflow-hidden rounded-sm border border-[#e8e8e2]/55 bg-white transition-colors hover:border-[#c5a46d]/60"
                        >
                          <div className="flex flex-col sm:flex-row">
                            {/* Miniature produit */}
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(ouvrirDetailProduit(ligne.produit.id))
                              }
                              className="h-44 w-full shrink-0 cursor-pointer overflow-hidden border-b border-[#e8e8e2] bg-[#fbfbf9] sm:h-auto sm:w-40 sm:border-r sm:border-b-0"
                              aria-label={`Voir la fiche de ${ligne.produit.nom}`}
                            >
                              <ImageResiliente
                                src={ligne.produit.image}
                                alt={ligne.produit.nom}
                                className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                              />
                            </button>

                            {/* Détails & contrôles */}
                            <div className="flex flex-1 flex-col justify-between p-5">
                              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                <div className="min-w-0">
                                  <p className="chiffres-tabulaires text-xs text-[#69736e]">
                                    {ligne.produit.categorie} ·{' '}
                                    {ligne.produit.modeAcquisition} ·{' '}
                                    {ligne.produit.reference}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      dispatch(ouvrirDetailProduit(ligne.produit.id))
                                    }
                                    className="mt-1 cursor-pointer text-left text-base font-semibold leading-snug text-[#17231f] transition-colors hover:text-[#183b32] sm:text-lg"
                                  >
                                    {ligne.produit.nom}
                                  </button>
                                  <p className="mt-1.5 text-xs text-[#69736e]">
                                    {ligne.produit.disponibilite} · Garantie :{' '}
                                    {ligne.produit.garantie}
                                  </p>
                                </div>

                                <div className="text-left sm:shrink-0 sm:text-right">
                                  <p className="chiffres-tabulaires text-lg font-semibold text-[#183b32]">
                                    {formaterMontant(
                                      ligne.produit.prixXof * ligne.quantite,
                                      devise
                                    )}
                                  </p>
                                  <p className="chiffres-tabulaires mt-0.5 text-[11px] text-[#69736e]">
                                    {formaterMontant(ligne.produit.prixXof, devise)} HT /{' '}
                                    {ligne.produit.unite}
                                  </p>
                                </div>
                              </div>

                              {/* Ligne quantité + suppression */}
                              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e8e8e2]/80 pt-4">
                                <div className="inline-flex items-center rounded-sm border border-[#e8e8e2] bg-[#fbfbf9]">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      dispatch(
                                        modifierQuantite({
                                          produitId: ligne.produit.id,
                                          quantite: ligne.quantite - 1,
                                        })
                                      )
                                    }
                                    aria-label={`Diminuer la quantité de ${ligne.produit.nom}`}
                                    className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#17231f] transition-colors hover:bg-white"
                                  >
                                    <Minus className="h-3.5 w-3.5" />
                                  </button>
                                  <span className="chiffres-tabulaires w-10 text-center text-sm font-semibold text-[#17231f]">
                                    {ligne.quantite}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      dispatch(
                                        modifierQuantite({
                                          produitId: ligne.produit.id,
                                          quantite: ligne.quantite + 1,
                                        })
                                      )
                                    }
                                    aria-label={`Augmenter la quantité de ${ligne.produit.nom}`}
                                    className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#17231f] transition-colors hover:bg-white"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    dispatch(retirerDuPanier(ligne.produit.id))
                                  }
                                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium text-[#69736e] transition-colors hover:bg-[#fbfbf9] hover:text-[#9a7b45]"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                  <span>Retirer</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    {/* Suggestions complémentaires sobres */}
                    {produitsSuggestions.length > 0 && (
                      <div className="pt-4">
                        <p className="text-xs font-semibold text-[#9a7b45]">
                          Compléter votre déploiement
                        </p>
                        <div className="mt-3 grid gap-4 sm:grid-cols-2">
                          {produitsSuggestions.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center gap-4 rounded-sm border border-[#e8e8e2]/50 bg-white p-3.5"
                            >
                              <img
                                src={item.image}
                                alt={item.nom}
                                referrerPolicy="no-referrer"
                                className="h-16 w-16 shrink-0 rounded-sm border border-[#e8e8e2]/50 object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-[#17231f]">
                                  {item.nom}
                                </p>
                                <p className="chiffres-tabulaires mt-1 text-xs font-semibold text-[#9a7b45]">
                                  {formaterMontant(item.prixXof, devise)}
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    dispatch(
                                      ajouterAuPanier({ produit: item, quantite: 1 })
                                    )
                                  }
                                  className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#183b32] hover:text-[#9a7b45]"
                                >
                                  <Plus className="h-3 w-3" aria-hidden="true" />
                                  <span>Ajouter au panier</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  /* ÉTAPE 2 : FORMULAIRE DE DÉPLOIEMENT & COORDONNÉES */
                  <form
                    id="formulaire-commande-page"
                    onSubmit={validerFormulaire}
                    className="space-y-6 rounded-sm border border-[#e8e8e2]/55 bg-white p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e8e2] pb-4">
                      <div>
                        <p className="text-xs font-semibold text-[#9a7b45]">
                          Étape 02 / 03
                        </p>
                        <h2 className="mt-1 text-xl font-semibold text-[#17231f]">
                          Livraison, installation & coordonnées
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => definirEtape('panier')}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#69736e] transition-colors hover:text-[#183b32]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Modifier le panier</span>
                      </button>
                    </div>

                    {erreur && (
                      <div
                        role="alert"
                        className="rounded-sm border border-[#9a7b45]/40 bg-[#c5a46d]/10 p-3.5 text-xs font-medium text-[#7A591E]"
                      >
                        {erreur}
                      </div>
                    )}

                    {/* Choix du mode de livraison / installation */}
                    <div>
                      <p className="text-xs font-semibold text-[#17231f]">
                        Mode de livraison ou de mise en service
                      </p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        {MODES_LIVRAISON.map((option) => {
                          const actif = modeLivraison === option.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => definirModeLivraison(option.id)}
                              className={`flex cursor-pointer flex-col justify-between rounded-sm border p-4 text-left transition-colors ${
                                actif
                                  ? 'border-[#183b32] bg-[#183b32] text-[#f7f5ef]'
                                  : 'border-[#e8e8e2] bg-[#fbfbf9] text-[#17231f] hover:border-[#183b32]/50 hover:bg-white'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  {renderIconeLivraison(option.icone, actif)}
                                  <span
                                    className={`chiffres-tabulaires text-[11px] font-medium ${
                                      actif ? 'text-[#c5a46d]' : 'text-[#9a7b45]'
                                    }`}
                                  >
                                    {option.delai}
                                  </span>
                                </div>
                                <p className="mt-3 text-sm font-semibold">
                                  {option.titre}
                                </p>
                                <p
                                  className={`mt-1 text-xs leading-relaxed ${
                                    actif ? 'text-[#d0d9d3]' : 'text-[#69736e]'
                                  }`}
                                >
                                  {option.detail}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Champs coordonnées */}
                    <div className="space-y-4 border-t border-[#e8e8e2] pt-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-xs font-semibold text-[#17231f]">
                          Informations du responsable de commande
                        </p>
                        {utilisateur && (
                          <span className="text-[11px] text-[#183b32]">
                            Pré-rempli depuis votre espace client
                          </span>
                        )}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="panier-nom"
                            className="block text-xs font-medium text-[#17231f]"
                          >
                            Nom complet *
                          </label>
                          <input
                            id="panier-nom"
                            type="text"
                            required
                            value={client.nomComplet}
                            onChange={(e) =>
                              definirClient({ ...client, nomComplet: e.target.value })
                            }
                            placeholder="Ex. Kouassi Jean-Marc"
                            className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="panier-entreprise"
                            className="block text-xs font-medium text-[#17231f]"
                          >
                            Entreprise / Organisation
                          </label>
                          <input
                            id="panier-entreprise"
                            type="text"
                            value={client.entreprise}
                            onChange={(e) =>
                              definirClient({ ...client, entreprise: e.target.value })
                            }
                            placeholder="Ex. Groupe Industriel Ivoire"
                            className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="panier-email"
                            className="block text-xs font-medium text-[#17231f]"
                          >
                            E-mail professionnel *
                          </label>
                          <input
                            id="panier-email"
                            type="email"
                            required
                            value={client.email}
                            onChange={(e) =>
                              definirClient({ ...client, email: e.target.value })
                            }
                            placeholder="nom@organisation.ci"
                            className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="panier-telephone"
                            className="block text-xs font-medium text-[#17231f]"
                          >
                            Téléphone direct *
                          </label>
                          <input
                            id="panier-telephone"
                            type="tel"
                            required
                            value={client.telephone}
                            onChange={(e) =>
                              definirClient({ ...client, telephone: e.target.value })
                            }
                            placeholder="+225 07 00 00 00 00"
                            className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="panier-ville"
                          className="block text-xs font-medium text-[#17231f]"
                        >
                          Ville / Adresse exacte de livraison ou d’intervention
                        </label>
                        <input
                          id="panier-ville"
                          type="text"
                          value={client.ville}
                          onChange={(e) =>
                            definirClient({ ...client, ville: e.target.value })
                          }
                          placeholder="Abidjan — Zone industrielle / Cocody / Bingerville..."
                          className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="panier-notes"
                          className="block text-xs font-medium text-[#17231f]"
                        >
                          Contraintes d’accès ou précisions techniques (facultatif)
                        </label>
                        <textarea
                          id="panier-notes"
                          rows={3}
                          value={client.notes}
                          onChange={(e) =>
                            definirClient({ ...client, notes: e.target.value })
                          }
                          placeholder="Horaires de réception, contact sur site, exigences particulières d'installation..."
                          className="mt-1.5 w-full rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Bouton mobile retour rapide */}
                    <div className="flex flex-col gap-3 border-t border-[#e8e8e2] pt-5 sm:flex-row sm:items-center sm:justify-between lg:hidden">
                      <button
                        type="submit"
                        disabled={envoiEnCours}
                        className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#183b32] px-6 py-3 text-sm font-semibold text-[#f7f5ef] transition-colors hover:bg-[#102820] disabled:opacity-60"
                      >
                        <span>
                          {envoiEnCours
                            ? 'Validation en cours...'
                            : 'Confirmer le bon de commande'}
                        </span>
                        <ArrowRight className="h-4 w-4 text-[#c5a46d]" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Colonne droite : Récapitulatif financier architectural (sticky desktop) */}
              <aside
                data-bloc-panier
                className="lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4"
              >
                <div className="overflow-hidden rounded-sm border border-[#e8e8e2]/60 bg-white">
                  {/* En-tête Émeraude Profond */}
                  <div className="border-b border-[#c5a46d]/30 bg-[#183b32] px-6 py-5 text-[#f7f5ef]">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#c5a46d]">
                        Récapitulatif officiel
                      </p>
                      <span className="chiffres-tabulaires text-xs text-[#d0d9d3]">
                        {totalArticles} article{totalArticles > 1 ? 's' : ''}
                      </span>
                    </div>
                    <h2 className="mt-1 text-lg font-semibold text-white">
                      Estimation bon de commande
                    </h2>
                  </div>

                  <div className="p-6">
                    {/* Rappel compact des lignes à l'étape formulaire */}
                    {etape === 'formulaire' && (
                      <ul className="mb-5 divide-y divide-[#e8e8e2]/70 border-b border-[#e8e8e2] pb-4 text-xs">
                        {lignes.map((l) => (
                          <li
                            key={l.produit.id}
                            className="flex items-baseline justify-between gap-3 py-2"
                          >
                            <span className="truncate text-[#17231f]">
                              {l.produit.nom}{' '}
                              <span className="chiffres-tabulaires text-[#69736e]">
                                × {l.quantite}
                              </span>
                            </span>
                            <span className="chiffres-tabulaires shrink-0 font-medium text-[#17231f]">
                              {formaterMontant(l.produit.prixXof * l.quantite, devise)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Détail HT / TVA / TTC */}
                    <dl className="space-y-3 text-sm">
                      <div className="flex items-center justify-between text-[#69736e]">
                        <dt>Sous-total HT</dt>
                        <dd className="chiffres-tabulaires font-medium text-[#17231f]">
                          {formaterMontant(sousTotalXof, devise)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between text-[#69736e]">
                        <dt>TVA applicable (18 %)</dt>
                        <dd className="chiffres-tabulaires font-medium text-[#17231f]">
                          {formaterMontant(tvaXof, devise)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between text-[#69736e]">
                        <dt>Logistique & mise en service</dt>
                        <dd className="text-xs font-medium text-[#183b32]">
                          {etape === 'formulaire' ? modeLivraison : 'À définir étape 02'}
                        </dd>
                      </div>

                      <div className="border-t border-[#e8e8e2] pt-4">
                        <div className="flex items-baseline justify-between gap-2">
                          <dt className="text-sm font-semibold text-[#17231f]">
                            Total TTC
                          </dt>
                          <dd className="chiffres-tabulaires text-2xl font-semibold text-[#183b32]">
                            {formaterMontant(totalTtcXof, devise)}
                          </dd>
                        </div>
                        <p className="chiffres-tabulaires mt-1 text-right text-[11px] text-[#69736e]">
                          Soit environ{' '}
                          {formaterMontant(
                            totalTtcXof,
                            devise === 'XOF' ? 'EUR' : 'XOF'
                          )}
                        </p>
                      </div>
                    </dl>

                    {/* Boutons d'action principaux */}
                    <div className="mt-6 space-y-3">
                      {etape === 'panier' ? (
                        <button
                          type="button"
                          onClick={() => {
                            definirEtape('formulaire');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#183b32] px-5 py-3 text-sm font-semibold text-[#f7f5ef] transition-colors hover:bg-[#102820]"
                        >
                          <span>Finaliser ma commande</span>
                          <ArrowRight
                            className="h-4 w-4 text-[#c5a46d]"
                            aria-hidden="true"
                          />
                        </button>
                      ) : (
                        <button
                          type="submit"
                          form="formulaire-commande-page"
                          disabled={envoiEnCours}
                          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#c5a46d] px-5 py-3 text-sm font-semibold text-[#102820] transition-colors hover:bg-[#102820] hover:text-[#f7f5ef] disabled:opacity-60"
                        >
                          <span>
                            {envoiEnCours
                              ? 'Validation en cours...'
                              : 'Confirmer le bon de commande'}
                          </span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          ouvrirWhatsApp(
                            construireMessagePanier({
                              articles: lignes.map((l) => ({
                                nom: l.produit.nom,
                                quantite: l.quantite,
                                prixUnitaire: formaterMontant(
                                  l.produit.prixXof,
                                  devise
                                ),
                              })),
                              totalTtc: formaterMontant(totalTtcXof, devise),
                              modeLivraison,
                              nomComplet: client.nomComplet,
                              telephone: client.telephone,
                            })
                          )
                        }
                        className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#c5a46d] px-4 py-2.5 text-xs font-semibold text-[#17231f] transition-colors hover:bg-[#e1c28c]"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Envoyer cette commande via WhatsApp</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => dispatch(naviguerVers('devis'))}
                        className="min-h-[42px] w-full cursor-pointer rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-4 py-2.5 text-xs font-semibold text-[#17231f] transition-colors hover:border-[#183b32] hover:bg-white"
                      >
                        Volume important ? Demander un devis dédié
                      </button>
                    </div>

                    {/* Engagements de confiance KODAN */}
                    <ul className="mt-6 space-y-3 border-t border-[#e8e8e2] pt-5 text-xs text-[#69736e]">
                      <li className="flex items-start gap-2.5">
                        <ShieldCheck
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9a7b45]"
                          aria-hidden="true"
                        />
                        <span>
                          Équipements certifiés, testés avant expédition et garantis par KODAN.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Clock
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9a7b45]"
                          aria-hidden="true"
                        />
                        <span>
                          Confirmation logistique et créneau d’intervention sous 2 heures ouvrées.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <FileCheck2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9a7b45]"
                          aria-hidden="true"
                        />
                        <span>
                          Facture proforma et bordereau de livraison délivrés pour votre comptabilité.
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

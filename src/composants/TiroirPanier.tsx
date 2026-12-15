import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formaterMontant } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import {
  basculerTiroirPanier,
  enregistrerCommande,
  modifierQuantite,
  retirerDuPanier,
} from '../magasin/tranchePanier';
import type { CommandeClient, CoordonneesClient } from '../modeles/kodan.types';
import { serviceKodan } from '../services/serviceKodan';
import { prefereMouvementReduit } from '../animations/moteurAnimations';

const COORDONNEES_INITIALES: CoordonneesClient = {
  nomComplet: '',
  entreprise: '',
  email: '',
  telephone: '',
  ville: '',
  notes: '',
};

export function TiroirPanier() {
  const dispatch = utiliserDispatchKodan();
  const { lignes, devise, tiroirOuvert } = utiliserSelecteurKodan((e) => e.panier);
  const utilisateur = utiliserSelecteurKodan(
    (e) => e.authentification.utilisateur
  );

  const [etape, definirEtape] = useState<'panier' | 'formulaire' | 'confirmation'>(
    'panier'
  );
  const [client, definirClient] = useState<CoordonneesClient>(COORDONNEES_INITIALES);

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
  const [modeLivraison, definirModeLivraison] =
    useState<CommandeClient['modeLivraison']>('Livraison sur site');
  const [erreur, definirErreur] = useState('');
  const [envoiEnCours, definirEnvoiEnCours] = useState(false);
  const [commandeConfirmee, definirCommandeConfirmee] =
    useState<CommandeClient | null>(null);

  const panneauRef = useRef<HTMLDivElement>(null);

  const sousTotalXof = useMemo(
    () => lignes.reduce((acc, l) => acc + l.produit.prixXof * l.quantite, 0),
    [lignes]
  );
  const tvaXof = Math.round(sousTotalXof * 0.18);
  const totalTtcXof = sousTotalXof + tvaXof;

  useEffect(() => {
    if (!tiroirOuvert) return;
    if (!prefereMouvementReduit() && panneauRef.current) {
      gsap.fromTo(
        panneauRef.current,
        { x: 40, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.28, ease: 'power3.out' }
      );
    }

    const gererEchap = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        dispatch(basculerTiroirPanier(false));
      }
    };
    window.addEventListener('keydown', gererEchap);
    return () => window.removeEventListener('keydown', gererEchap);
  }, [tiroirOuvert, dispatch]);

  if (!tiroirOuvert) return null;

  const fermer = () => {
    dispatch(basculerTiroirPanier(false));
    if (etape === 'confirmation') {
      definirEtape('panier');
      definirCommandeConfirmee(null);
    }
  };

  const validerFormulaire = async (ev: FormEvent) => {
    ev.preventDefault();
    definirErreur('');

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!client.nomComplet.trim() || !client.telephone.trim()) {
      definirErreur('Veuillez renseigner votre nom complet et votre numéro de téléphone.');
      return;
    }
    if (!regexEmail.test(client.email.trim())) {
      definirErreur('Veuillez saisir une adresse e-mail professionnelle valide.');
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
    } catch {
      definirErreur('Impossible d’enregistrer la commande. Veuillez réessayer.');
    } finally {
      definirEnvoiEnCours(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titre-tiroir-panier"
      className="fixed inset-0 z-50 flex justify-end bg-[#081C3A]/65 backdrop-blur-xs"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) fermer();
      }}
    >
      <div
        ref={panneauRef}
        className="flex h-full w-full max-w-lg flex-col border-l border-[#DCE3EE] bg-white"
      >
        {/* En-tête */}
        <div className="flex items-center justify-between gap-3 border-b border-[#DCE3EE] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2
              id="titre-tiroir-panier"
              className="text-base font-semibold text-[#081C3A] sm:text-lg"
            >
              {etape === 'panier'
                ? 'Votre sélection KODAN'
                : etape === 'formulaire'
                  ? 'Finaliser la commande'
                  : 'Commande confirmée'}
            </h2>
            <p className="text-xs text-[#4C5D75]">
              {etape === 'confirmation'
                ? 'Enregistrée dans votre historique local'
                : `${lignes.reduce((a, b) => a + b.quantite, 0)} article(s) sélectionné(s)`}
            </p>
          </div>
          <button
            type="button"
            onClick={fermer}
            aria-label="Fermer le panier"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#DCE3EE] text-[#081C3A] hover:bg-[#F6F8FB]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Corps scrollable */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {etape === 'confirmation' && commandeConfirmee ? (
            <div className="space-y-5">
              <div className="rounded-lg border border-[#DCE3EE] bg-[#F6F8FB] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#081C3A]">
                  <Check className="h-5 w-5 text-[#E88717]" aria-hidden="true" />
                  <span>Bon de commande validé</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4C5D75]">
                  Un chargé d’affaires KODAN vous contacte sous 2 heures ouvrées pour confirmer le créneau de {commandeConfirmee.modeLivraison.toLowerCase()}.
                </p>
                <dl className="mt-4 divide-y divide-[#DCE3EE] text-xs">
                  <div className="flex justify-between py-2">
                    <dt className="text-[#4C5D75]">Référence</dt>
                    <dd className="chiffres-tabulaires font-semibold text-[#081C3A]">
                      {commandeConfirmee.reference}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#4C5D75]">Client</dt>
                    <dd className="font-semibold text-[#081C3A]">
                      {commandeConfirmee.client.nomComplet}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#4C5D75]">Total TTC</dt>
                    <dd className="chiffres-tabulaires font-semibold text-[#C41E2B]">
                      {formaterMontant(commandeConfirmee.totalTtcXof, devise)}
                    </dd>
                  </div>
                </dl>
              </div>
              <button
                type="button"
                onClick={fermer}
                className="w-full cursor-pointer rounded-md bg-[#081C3A] px-4 py-3 text-sm font-medium text-white hover:bg-[#C41E2B]"
              >
                Fermer et continuer la visite
              </button>
            </div>
          ) : lignes.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <ShoppingBag
                className="h-10 w-10 text-[#DCE3EE]"
                aria-hidden="true"
              />
              <p className="mt-4 text-sm font-semibold text-[#081C3A]">
                Votre panier est actuellement vide
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#4C5D75]">
                Parcourez notre catalogue pour ajouter des équipements de sécurité, matériels BTP ou forfaits logistiques.
              </p>
            </div>
          ) : etape === 'panier' ? (
            <ul className="divide-y divide-[#DCE3EE]">
              {lignes.map((ligne) => (
                <li key={ligne.produit.id} className="flex gap-4 py-4">
                  <img
                    src={ligne.produit.image}
                    alt={ligne.produit.nom}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 shrink-0 rounded-md border border-[#DCE3EE] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="chiffres-tabulaires text-[11px] text-[#4C5D75]">
                      {ligne.produit.reference} · {ligne.produit.modeAcquisition}
                    </p>
                    <p className="line-clamp-2 text-sm font-semibold text-[#081C3A]">
                      {ligne.produit.nom}
                    </p>
                    <p className="chiffres-tabulaires mt-1 text-xs font-semibold text-[#C41E2B]">
                      {formaterMontant(
                        ligne.produit.prixXof * ligne.quantite,
                        devise
                      )}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded border border-[#DCE3EE]">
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
                          aria-label="Retirer une unité"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#081C3A] hover:bg-[#F6F8FB]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="chiffres-tabulaires w-8 text-center text-xs font-semibold">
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
                          aria-label="Ajouter une unité"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#081C3A] hover:bg-[#F6F8FB]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => dispatch(retirerDuPanier(ligne.produit.id))}
                        aria-label={`Supprimer ${ligne.produit.nom}`}
                        className="cursor-pointer p-1.5 text-[#4C5D75] hover:text-[#C41E2B]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <form id="formulaire-commande" onSubmit={validerFormulaire} className="space-y-4">
              {erreur && (
                <div
                  role="alert"
                  className="rounded-md border border-[#C41E2B]/30 bg-[#C41E2B]/5 p-3 text-xs font-medium text-[#C41E2B]"
                >
                  {erreur}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#081C3A]">
                  Mode de livraison / déploiement
                </label>
                <div className="mt-1.5 grid grid-cols-1 gap-2">
                  {(
                    [
                      'Livraison sur site',
                      'Installation clé en main',
                      'Retrait dépôt KODAN',
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => definirModeLivraison(mode)}
                      className={`cursor-pointer rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        modeLivraison === mode
                          ? 'border-[#081C3A] bg-[#081C3A] text-white'
                          : 'border-[#DCE3EE] bg-white text-[#182942] hover:bg-[#F6F8FB]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#081C3A]">
                    Nom complet *
                  </label>
                  <input
                    type="text"
                    required
                    value={client.nomComplet}
                    onChange={(e) =>
                      definirClient({ ...client, nomComplet: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#DCE3EE] px-3 py-2 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#081C3A]">
                    Entreprise / Organisation
                  </label>
                  <input
                    type="text"
                    value={client.entreprise}
                    onChange={(e) =>
                      definirClient({ ...client, entreprise: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#DCE3EE] px-3 py-2 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#081C3A]">
                    E-mail professionnel *
                  </label>
                  <input
                    type="email"
                    required
                    value={client.email}
                    onChange={(e) =>
                      definirClient({ ...client, email: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#DCE3EE] px-3 py-2 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#081C3A]">
                    Téléphone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={client.telephone}
                    onChange={(e) =>
                      definirClient({ ...client, telephone: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#DCE3EE] px-3 py-2 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#081C3A]">
                  Ville / Adresse d’intervention
                </label>
                <input
                  type="text"
                  value={client.ville}
                  onChange={(e) =>
                    definirClient({ ...client, ville: e.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-[#DCE3EE] px-3 py-2 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#081C3A]">
                  Précisions techniques (facultatif)
                </label>
                <textarea
                  rows={2}
                  value={client.notes}
                  onChange={(e) =>
                    definirClient({ ...client, notes: e.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-[#DCE3EE] px-3 py-2 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                />
              </div>
            </form>
          )}
        </div>

        {/* Pied de panier récapitulatif */}
        {lignes.length > 0 && etape !== 'confirmation' && (
          <div className="border-t border-[#DCE3EE] bg-[#F6F8FB] px-4 py-4 sm:px-6">
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#4C5D75]">
                <dt>Sous-total HT</dt>
                <dd className="chiffres-tabulaires font-medium text-[#081C3A]">
                  {formaterMontant(sousTotalXof, devise)}
                </dd>
              </div>
              <div className="flex justify-between text-[#4C5D75]">
                <dt>TVA (18 %)</dt>
                <dd className="chiffres-tabulaires font-medium text-[#081C3A]">
                  {formaterMontant(tvaXof, devise)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#DCE3EE] pt-2 text-sm font-semibold text-[#081C3A]">
                <dt>Total TTC</dt>
                <dd className="chiffres-tabulaires text-[#C41E2B]">
                  {formaterMontant(totalTtcXof, devise)}
                </dd>
              </div>
            </dl>

            {etape === 'panier' ? (
              <button
                type="button"
                onClick={() => definirEtape('formulaire')}
                className="mt-4 w-full cursor-pointer rounded-md bg-[#081C3A] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#C41E2B]"
              >
                Poursuivre vers la commande
              </button>
            ) : (
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => definirEtape('panier')}
                  className="cursor-pointer rounded-md border border-[#DCE3EE] bg-white px-4 py-3 text-xs font-medium text-[#081C3A]"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  form="formulaire-commande"
                  disabled={envoiEnCours}
                  className="flex-1 cursor-pointer rounded-md bg-[#C41E2B] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#081C3A] disabled:opacity-60"
                >
                  {envoiEnCours ? 'Validation en cours...' : 'Confirmer la commande'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

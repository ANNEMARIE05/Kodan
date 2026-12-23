import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, MessageCircle, Printer, RotateCcw } from 'lucide-react';
import { animerMontantEstimeAnimeJs } from '../animations/moteurAnimations';
import { formaterMontant, LOGO_KODAN } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import {
  basculerPoleDevis,
  basculerServiceDevis,
  enregistrerDevisSoumis,
  mettreAJourParametresDevis,
  reinitialiserBrouillonDevis,
} from '../magasin/trancheDevis';
import { changerDevise } from '../magasin/tranchePanier';
import type { CoordonneesClient, DemandeDevisEnregistree } from '../modeles/kodan.types';
import { serviceKodan } from '../services/serviceKodan';
import { construireMessageDevis, ouvrirWhatsApp } from '../services/whatsapp';

const COORDONNEES_VIDES: CoordonneesClient = {
  nomComplet: '',
  entreprise: '',
  email: '',
  telephone: '',
  ville: '',
  notes: '',
};

export function PageDevis() {
  const dispatch = utiliserDispatchKodan();
  const { brouillon, historiqueDevis } = utiliserSelecteurKodan((e) => e.devis);
  const devise = utiliserSelecteurKodan((e) => e.panier.devise);
  // Données synchronisées exclusivement depuis l'API
  const servicesActifs = utiliserSelecteurKodan((e) => e.backoffice.services);
  const polesActivite = utiliserSelecteurKodan(
    (e) => e.backoffice.contenuEditorial?.polesActivite ?? []
  );
  const utilisateur = utiliserSelecteurKodan(
    (e) => e.authentification.utilisateur
  );

  const [client, definirClient] = useState<CoordonneesClient>(COORDONNEES_VIDES);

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
  const [erreur, definirErreur] = useState('');
  const [envoiEnCours, definirEnvoiEnCours] = useState(false);
  const [confirmationDevis, definirConfirmationDevis] =
    useState<DemandeDevisEnregistree | null>(null);

  const minRef = useRef<HTMLSpanElement>(null);
  const maxRef = useRef<HTMLSpanElement>(null);
  const precedentMontant = useRef({ min: 0, max: 0 });

  const servicesDisponibles = useMemo(
    () =>
      servicesActifs.filter((s) => brouillon.polesSelectionnes.includes(s.pole)),
    [brouillon.polesSelectionnes, servicesActifs]
  );

  const estimation = useMemo(
    () => serviceKodan.calculerEstimationDevis(brouillon, servicesActifs),
    [brouillon, servicesActifs]
  );

  useEffect(() => {
    const a1 = animerMontantEstimeAnimeJs(
      minRef.current,
      precedentMontant.current.min,
      estimation.minXof,
      (v) => formaterMontant(v, devise)
    );
    const a2 = animerMontantEstimeAnimeJs(
      maxRef.current,
      precedentMontant.current.max,
      estimation.maxXof,
      (v) => formaterMontant(v, devise)
    );
    precedentMontant.current = {
      min: estimation.minXof,
      max: estimation.maxXof,
    };
    return () => {
      a1?.revert();
      a2?.revert();
    };
  }, [estimation.minXof, estimation.maxXof, devise]);

  const soumettreDevis = async (ev: FormEvent) => {
    ev.preventDefault();
    definirErreur('');

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!client.nomComplet.trim() || !client.telephone.trim()) {
      definirErreur('Veuillez indiquer votre nom complet et votre téléphone.');
      return;
    }
    if (!regexEmail.test(client.email.trim())) {
      definirErreur('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    try {
      definirEnvoiEnCours(true);
      const dossier = await serviceKodan.soumettreDemandeDevis(brouillon, client);
      dispatch(enregistrerDevisSoumis(dossier));
      definirConfirmationDevis(dossier);
      definirClient(COORDONNEES_VIDES);
    } catch {
      definirErreur('Une erreur est survenue lors de l’envoi du devis.');
    } finally {
      definirEnvoiEnCours(false);
    }
  };

  return (
    <div className="bg-[#f7f5ef]">
      {/* En-tête */}
      <section className="trame-ingenierie-sombre bg-[#102820] py-14 text-white">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
          <div>
            <p className="text-xs font-medium text-[#c5a46d]">
              KODAN — Bureau d’Études & Chiffrage
            </p>
            <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Simulateur & demande de devis officiel
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base tracking-[0.01em]">
              Combinez nos pôles Sécurité, Immobilier et Distribution pour obtenir immédiatement une fourchette budgétaire indicative et transmettre votre cahier des charges.
            </p>
          </div>

          <div className="inline-flex self-start rounded-md border border-white/20 bg-white/10 p-1 lg:self-auto">
            {(['XOF', 'EUR'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => dispatch(changerDevise(d))}
                className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  devise === d
                    ? 'bg-white text-[#17231f]'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                {d === 'XOF' ? 'FCFA' : 'EUR €'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Corps du configurateur */}
      <section className="py-8 sm:py-12">
        <div className="mx-auto grid max-w-[1320px] gap-6 px-4 sm:gap-8 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Colonne gauche : Configurateur + Formulaire */}
          <div className="space-y-6 sm:space-y-8 lg:col-span-7">
            {/* Étape 01 : Sélection des pôles & services */}
            <div className="rounded-sm border border-[#e8e8e2]/45 bg-white p-5 sm:p-8">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#17231f]">
                  01. Périmètre d’intervention
                </h2>
                <button
                  type="button"
                  onClick={() => dispatch(reinitialiserBrouillonDevis())}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#69736e] hover:text-[#17231f]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Réinitialiser</span>
                </button>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {polesActivite.map((pole) => {
                  const selectionne = brouillon.polesSelectionnes.includes(pole.id);
                  return (
                    <button
                      key={pole.id}
                      type="button"
                      onClick={() => dispatch(basculerPoleDevis(pole.id))}
                      className={`cursor-pointer rounded-lg border p-4 text-left transition-colors ${
                        selectionne
                          ? 'border-[#183b32] bg-[#183b32] text-white'
                          : 'border-[#e8e8e2] bg-[#f7f5ef] text-[#17231f] hover:border-[#183b32]/40'
                      }`}
                    >
                      <p
                        className={`chiffres-tabulaires text-xs font-semibold ${
                          selectionne ? 'text-[#c5a46d]' : 'text-[#9a7b45]'
                        }`}
                      >
                        {pole.numero} · {pole.code}
                      </p>
                      <p className="mt-1 text-sm font-semibold">{pole.nom}</p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-[#e8e8e2] pt-5">
                <p className="text-xs font-semibold text-[#17231f]">
                  Prestations souhaitées ({brouillon.servicesIds.length} sélectionnée(s))
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {servicesDisponibles.map((srv) => {
                    const coche = brouillon.servicesIds.includes(srv.id);
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => dispatch(basculerServiceDevis(srv.id))}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-left text-xs transition-colors ${
                          coche
                            ? 'border-[#183b32] bg-[#f7f5ef] text-[#17231f]'
                            : 'border-[#e8e8e2] bg-white text-[#69736e] hover:border-[#183b32]/30'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            coche
                              ? 'border-[#183b32] bg-[#183b32] text-white'
                              : 'border-[#CBD5E1] bg-white'
                          }`}
                        >
                          {coche && <Check className="h-3 w-3" aria-hidden="true" />}
                        </span>
                        <span className="leading-snug font-medium">{srv.titre}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Étape 02 : Dimensionnement technique */}
            <div className="rounded-sm border border-[#e8e8e2]/45 bg-white p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-[#17231f]">
                02. Dimensionnement opérationnel
              </h2>

              <div className="mt-5 grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#17231f]">
                    Envergure du dispositif
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-lg bg-[#f7f5ef] p-1">
                    {(
                      [
                        { id: 'standard', label: 'Standard' },
                        { id: 'entreprise', label: 'Entreprise' },
                        { id: 'industriel', label: 'Industriel' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          dispatch(mettreAJourParametresDevis({ envergure: opt.id }))
                        }
                        className={`cursor-pointer rounded-md py-2 text-xs font-medium transition-colors ${
                          brouillon.envergure === opt.id
                            ? 'bg-white text-[#17231f] shadow-xs'
                            : 'text-[#69736e]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17231f]">
                    Niveau d’urgence
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-lg bg-[#f7f5ef] p-1">
                    {(
                      [
                        { id: 'planifie', label: 'Planifié' },
                        { id: 'prioritaire', label: 'Prioritaire' },
                        { id: 'immediat', label: 'Immédiat' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          dispatch(mettreAJourParametresDevis({ urgence: opt.id }))
                        }
                        className={`cursor-pointer rounded-md py-2 text-xs font-medium transition-colors ${
                          brouillon.urgence === opt.id
                            ? 'bg-white text-[#17231f] shadow-xs'
                            : 'text-[#69736e]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="curseur-duree"
                      className="font-semibold text-[#17231f]"
                    >
                      Durée d’engagement estimée
                    </label>
                    <span className="chiffres-tabulaires font-semibold text-[#9a7b45]">
                      {brouillon.dureeMois} mois
                    </span>
                  </div>
                  <input
                    id="curseur-duree"
                    type="range"
                    min={1}
                    max={36}
                    value={brouillon.dureeMois}
                    onChange={(e) =>
                      dispatch(
                        mettreAJourParametresDevis({
                          dureeMois: Number(e.target.value),
                        })
                      )
                    }
                    className="mt-2 w-full accent-[#183b32]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="curseur-volume"
                      className="font-semibold text-[#17231f]"
                    >
                      Indice de volume (agents / points / m² ×10)
                    </label>
                    <span className="chiffres-tabulaires font-semibold text-[#9a7b45]">
                      {brouillon.surfaceOuEffectif} unités
                    </span>
                  </div>
                  <input
                    id="curseur-volume"
                    type="range"
                    min={10}
                    max={400}
                    step={10}
                    value={brouillon.surfaceOuEffectif}
                    onChange={(e) =>
                      dispatch(
                        mettreAJourParametresDevis({
                          surfaceOuEffectif: Number(e.target.value),
                        })
                      )
                    }
                    className="mt-2 w-full accent-[#183b32]"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-xs font-semibold text-[#17231f]">
                  Zone géographique d’exploitation
                </label>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {(
                    [
                      { id: 'urbaine', label: 'Zone urbaine' },
                      { id: 'nationale', label: 'Multi-sites nationale' },
                      { id: 'offshore_international', label: 'Maritime / International' },
                    ] as const
                  ).map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() =>
                        dispatch(mettreAJourParametresDevis({ zoneOperation: z.id }))
                      }
                      className={`cursor-pointer rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                        brouillon.zoneOperation === z.id
                          ? 'border-[#183b32] bg-[#183b32] text-white'
                          : 'border-[#e8e8e2] bg-white text-[#17231f] hover:bg-[#f7f5ef]'
                      }`}
                    >
                      {z.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Étape 03 : Coordonnées & Transmission */}
            <form
              onSubmit={soumettreDevis}
              className="rounded-sm border border-[#e8e8e2]/45 bg-white p-6 sm:p-8"
            >
              <h2 className="text-lg font-semibold text-[#17231f]">
                03. Coordonnées & cahier des charges
              </h2>

              {erreur && (
                <div
                  role="alert"
                  className="mt-4 rounded-md border border-[#9a7b45]/30 bg-[#c5a46d]/10 p-3 text-xs font-medium text-[#9a7b45]"
                >
                  {erreur}
                </div>
              )}

              {confirmationDevis && (
                <div
                  role="status"
                  className="mt-4 rounded-lg border border-[#183b32]/20 bg-[#f7f5ef] p-4"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#17231f]">
                    <Check className="h-4 w-4 text-[#c5a46d]" aria-hidden="true" />
                    <span>
                      Demande de devis enregistrée sous la référence{' '}
                      <span className="chiffres-tabulaires">
                        {confirmationDevis.reference}
                      </span>
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#69736e]">
                    Notre bureau d’études KODAN vous transmettra la proposition formelle sous 24 heures ouvrées.
                  </p>
                </div>
              )}

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#17231f]">
                    Nom et prénom *
                  </label>
                  <input
                    type="text"
                    required
                    value={client.nomComplet}
                    onChange={(e) =>
                      definirClient({ ...client, nomComplet: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#e8e8e2] px-3 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#17231f]">
                    Société / Institution
                  </label>
                  <input
                    type="text"
                    value={client.entreprise}
                    onChange={(e) =>
                      definirClient({ ...client, entreprise: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#e8e8e2] px-3 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#17231f]">
                    E-mail professionnel *
                  </label>
                  <input
                    type="email"
                    required
                    value={client.email}
                    onChange={(e) =>
                      definirClient({ ...client, email: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#e8e8e2] px-3 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#17231f]">
                    Téléphone direct *
                  </label>
                  <input
                    type="tel"
                    required
                    value={client.telephone}
                    onChange={(e) =>
                      definirClient({ ...client, telephone: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#e8e8e2] px-3 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-medium text-[#17231f]">
                  Description du site, contraintes techniques ou calendrier souhaité
                </label>
                <textarea
                  rows={3}
                  value={brouillon.descriptionProjet}
                  onChange={(e) =>
                    dispatch(
                      mettreAJourParametresDevis({
                        descriptionProjet: e.target.value,
                      })
                    )
                  }
                  placeholder="Exemple : sécurisation d'un entrepôt de 3 000 m² avec contrôle d'accès biométrique et 4 agents 24/7..."
                  className="mt-1 w-full rounded-md border border-[#e8e8e2] px-3 py-2.5 text-sm text-[#17231f] placeholder:text-[#69736e]/70 focus:border-[#183b32] focus:outline-none"
                />
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                  type="submit"
                  disabled={envoiEnCours}
                  className="w-full cursor-pointer rounded-md bg-[#183b32] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#102820] disabled:opacity-60"
                >
                  {envoiEnCours
                    ? 'Transmission au bureau d’études KODAN...'
                    : 'Soumettre ma demande de devis'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const polesNoms = polesActivite.filter((p) =>
                      brouillon.polesSelectionnes.includes(p.id)
                    ).map((p) => p.nom);
                    const servicesNoms = servicesActifs.filter((s) =>
                      brouillon.servicesIds.includes(s.id)
                    ).map((s) => s.titre);
                    const zoneLibelle =
                      brouillon.zoneOperation === 'offshore_international'
                        ? 'Maritime / International'
                        : brouillon.zoneOperation === 'nationale'
                          ? 'Multi-sites nationale'
                          : 'Zone urbaine';
                    ouvrirWhatsApp(
                      construireMessageDevis({
                        poles: polesNoms,
                        services: servicesNoms,
                        envergure: brouillon.envergure,
                        urgence: brouillon.urgence,
                        dureeMois: brouillon.dureeMois,
                        zone: zoneLibelle,
                        estimationFormatee: `${formaterMontant(estimation.minXof, devise)} à ${formaterMontant(estimation.maxXof, devise)}`,
                        nomComplet: client.nomComplet,
                        entreprise: client.entreprise,
                        telephone: client.telephone,
                        email: client.email,
                        description: brouillon.descriptionProjet,
                      })
                    );
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#c5a46d] px-6 py-3.5 text-sm font-semibold text-[#17231f] transition-colors hover:bg-[#e1c28c]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Envoyer ce devis via WhatsApp</span>
                </button>
              </div>
            </form>
          </div>

          {/* Colonne droite : Aperçu officiel temps réel + Historique persisté */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-6 lg:sticky lg:top-24">
              <div className="rounded-sm border border-[#e8e8e2]/45 bg-white p-5 sm:p-7">
                <div className="flex items-center justify-between gap-3 border-b border-[#e8e8e2] pb-4">
                  <img
                    src={LOGO_KODAN}
                    alt="KODAN"
                    referrerPolicy="no-referrer"
                    className="h-9 w-auto object-contain sm:h-10"
                  />
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#e8e8e2] px-3 py-1.5 text-xs font-medium text-[#17231f] hover:bg-[#f7f5ef]"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Imprimer</span>
                  </button>
                </div>

                <div className="mt-5">
                  <p className="text-xs text-[#69736e]">
                    Estimation budgétaire indicative (HT)
                  </p>
                  <div className="chiffres-tabulaires mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xl font-semibold text-[#17231f] sm:text-2xl">
                    <span ref={minRef}>
                      {formaterMontant(estimation.minXof, devise)}
                    </span>
                    <span className="text-sm font-normal text-[#69736e]">à</span>
                    <span ref={maxRef} className="text-[#9a7b45]">
                      {formaterMontant(estimation.maxXof, devise)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#69736e]">
                    Montant ajusté après visite technique par un ingénieur KODAN.
                  </p>
                </div>

                <dl className="mt-5 divide-y divide-[#e8e8e2] border-t border-[#e8e8e2] text-xs">
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#69736e]">Pôles mobilisés</dt>
                    <dd className="font-semibold text-[#17231f]">
                      {brouillon.polesSelectionnes.length} pôle(s)
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#69736e]">Envergure</dt>
                    <dd className="font-semibold capitalize text-[#17231f]">
                      {brouillon.envergure}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#69736e]">Urgence</dt>
                    <dd className="font-semibold capitalize text-[#17231f]">
                      {brouillon.urgence}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#69736e]">Durée</dt>
                    <dd className="chiffres-tabulaires font-semibold text-[#17231f]">
                      {brouillon.dureeMois} mois
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#69736e]">Zone</dt>
                    <dd className="font-semibold text-[#17231f]">
                      {brouillon.zoneOperation === 'offshore_international'
                        ? 'Maritime / International'
                        : brouillon.zoneOperation === 'nationale'
                          ? 'Multi-sites nationale'
                          : 'Zone urbaine'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Historique des devis soumis (persistés dans Redux-Persist) */}
              <div className="rounded-sm border border-[#e8e8e2]/45 bg-white p-6">
                <h3 className="text-sm font-semibold text-[#17231f]">
                  Devis sauvegardés ({historiqueDevis.length})
                </h3>
                {historiqueDevis.length === 0 ? (
                  <p className="mt-2 text-xs leading-relaxed text-[#69736e]">
                    Vos demandes soumises apparaîtront ici et resteront enregistrées automatiquement sur votre navigateur.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#e8e8e2]">
                    {historiqueDevis.slice(0, 4).map((d) => (
                      <li key={d.id} className="py-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="chiffres-tabulaires font-semibold text-[#17231f]">
                            {d.reference}
                          </span>
                          <span className="text-[#69736e]">{d.statut}</span>
                        </div>
                        <p className="mt-1 text-[#69736e]">
                          {d.client.entreprise || d.client.nomComplet} ·{' '}
                          <span className="chiffres-tabulaires font-medium text-[#17231f]">
                            {formaterMontant(d.estimationMinXof, devise)} –{' '}
                            {formaterMontant(d.estimationMaxXof, devise)}
                          </span>
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

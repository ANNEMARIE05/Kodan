import { useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LogOut,
  User,
} from 'lucide-react';
import { prefereMouvementReduit } from '../animations/moteurAnimations';
import {
  formaterMontant,
  IMAGES_KODAN,
  LOGO_KODAN,
} from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import {
  connecterUtilisateur,
  deconnecterUtilisateur,
} from '../magasin/trancheAuthentification';
import { definirHistoriqueDevis } from '../magasin/trancheDevis';
import {
  naviguerVers,
  revenirPagePrecedente,
} from '../magasin/trancheNavigation';
import { definirHistoriqueCommandes } from '../magasin/tranchePanier';
import { ImageResiliente } from '../composants/ImageResiliente';
import {
  definirJetonClientApi,
  extraireMessageErreurApi,
} from '../services/clientApi';
import { serviceClientAuth } from '../services/serviceClientAuth';

export function PageConnexion() {
  const dispatch = utiliserDispatchKodan();
  const utilisateur = utiliserSelecteurKodan(
    (e) => e.authentification.utilisateur
  );
  const parametresSite = utiliserSelecteurKodan(
    (e) => e.backoffice.parametresSite
  );
  const { historiqueCommandes, devise } = utiliserSelecteurKodan(
    (e) => e.panier
  );
  const historiqueDevis = utiliserSelecteurKodan((e) => e.devis.historiqueDevis);

  const [mode, definirMode] = useState<'connexion' | 'inscription'>('connexion');
  const [nomComplet, definirNomComplet] = useState('');
  const [entreprise, definirEntreprise] = useState('');
  const [email, definirEmail] = useState('');
  const [telephone, definirTelephone] = useState('');
  const [motDePasse, definirMotDePasse] = useState('');
  const [confirmationMdp, definirConfirmationMdp] = useState('');
  const [afficherMdp, definirAfficherMdp] = useState(false);
  const [erreur, definirErreur] = useState('');
  const [chargement, definirChargement] = useState(false);

  const formulaireRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefereMouvementReduit() || !formulaireRef.current) return;
    gsap.fromTo(
      formulaireRef.current,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.35,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [mode, utilisateur]);

  const gererDeconnexion = () => {
    definirJetonClientApi(null);
    dispatch(deconnecterUtilisateur());
    dispatch(definirHistoriqueCommandes([]));
    dispatch(definirHistoriqueDevis([]));
  };

  const soumettre = async (ev: FormEvent) => {
    ev.preventDefault();
    definirErreur('');

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(email.trim())) {
      definirErreur('Veuillez saisir une adresse e-mail professionnelle valide.');
      return;
    }

    if (mode === 'inscription') {
      if (!nomComplet.trim()) {
        definirErreur('Veuillez renseigner votre nom et prénom.');
        return;
      }
      if (motDePasse.length < 8) {
        definirErreur('Le mot de passe doit contenir au moins 8 caractères.');
        return;
      }
      if (motDePasse !== confirmationMdp) {
        definirErreur('Les mots de passe saisis ne correspondent pas.');
        return;
      }
    } else if (!motDePasse) {
      definirErreur('Veuillez saisir votre mot de passe.');
      return;
    }

    try {
      definirChargement(true);
      const reponse =
        mode === 'inscription'
          ? await serviceClientAuth.inscrire({
              nomComplet: nomComplet.trim(),
              entreprise: entreprise.trim(),
              email: email.trim(),
              telephone: telephone.trim(),
              motDePasse,
            })
          : await serviceClientAuth.connecter({
              email: email.trim(),
              motDePasse,
            });

      definirJetonClientApi(reponse.token);
      dispatch(
        connecterUtilisateur({
          jetonBearer: reponse.token,
          utilisateur: {
            id: reponse.client.id,
            nomComplet: reponse.client.nomComplet,
            entreprise: reponse.client.entreprise || 'Client KODAN',
            email: reponse.client.email,
            telephone: reponse.client.telephone,
            dateConnexion: new Date().toISOString(),
          },
        })
      );

      try {
        const historique = await serviceClientAuth.recupererHistorique(
          reponse.token
        );
        dispatch(definirHistoriqueCommandes(historique.commandes));
        dispatch(definirHistoriqueDevis(historique.devis));
      } catch {
        // L'historique sera rechargé par le cycle principal si besoin
      }

      definirMotDePasse('');
      definirConfirmationMdp('');
    } catch (err) {
      definirErreur(
        extraireMessageErreurApi(
          err,
          mode === 'inscription'
            ? 'Impossible de créer le compte client.'
            : 'Adresse e-mail ou mot de passe incorrect.'
        )
      );
    } finally {
      definirChargement(false);
    }
  };

  return (
    <div className="trame-ingenierie min-h-[calc(100vh-4rem)] bg-[#f7f5ef] py-10 lg:py-14">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Barre supérieure retour */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
          <button
            type="button"
            onClick={() => dispatch(revenirPagePrecedente())}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-semibold text-[#17231f] transition-colors hover:text-[#9a7b45]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour</span>
          </button>

          <span className="text-xs text-[#69736e]">
            Espace Client · KODAN
          </span>
        </div>

        {/* Conteneur principal 2 colonnes (formulaire prioritaire sur mobile) */}
        <div className="grid items-stretch overflow-hidden rounded-sm border border-[#e8e8e2]/45 bg-white lg:grid-cols-12">
          {/* Colonne gauche éditoriale KODAN */}
          <div className="relative order-2 flex flex-col justify-between bg-[#183b32] p-6 text-white sm:p-10 lg:order-1 lg:col-span-5">
            <div className="absolute inset-0">
              <ImageResiliente
                src={IMAGES_KODAN.heroSecurite}
                alt="Centre opérationnel KODAN"
                className="h-full w-full object-cover opacity-30"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#102820]/92 via-[#183b32]/85 to-[#102820]/96"
              />
            </div>

            <div className="relative z-10">
              <div className="inline-block rounded-sm bg-[#fbfbf9] px-4 py-2.5">
                <img
                  src={LOGO_KODAN}
                  alt="KODAN Groupe d'Intervention"
                  referrerPolicy="no-referrer"
                  className="h-10 w-auto object-contain"
                />
              </div>

              <h1 className="mt-8 text-3xl font-semibold tracking-tight text-white">
                {utilisateur
                  ? `Bienvenue, ${utilisateur.nomComplet}`
                  : 'Pilotez vos devis et commandes KODAN depuis un seul espace.'}
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 tracking-[0.01em]">
                Retrouvez l’historique de vos dossiers Sécurité, Immobilier et Distribution, suivez vos livraisons et pré-remplissez automatiquement vos formulaires.
              </p>

              <ul className="mt-8 space-y-3 border-t border-white/15 pt-6 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                    aria-hidden="true"
                  />
                  <span>Suivi centralisé de vos devis et commandes validées</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                    aria-hidden="true"
                  />
                  <span>Pré-remplissage instantané de vos coordonnées société</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                    aria-hidden="true"
                  />
                  <span>Accès prioritaire à nos chargés d’affaires 24/7</span>
                </li>
              </ul>
            </div>

            {parametresSite.telephoneAffiche && (
              <div className="relative z-10 mt-10 border-t border-white/15 pt-5 text-xs text-slate-400">
                Permanence opérationnelle :{' '}
                <span className="chiffres-tabulaires text-slate-200">
                  {parametresSite.telephoneAffiche}
                </span>
              </div>
            )}
          </div>

          {/* Colonne droite : Connexion / Inscription OU Profil connecté */}
          <div
            ref={formulaireRef}
            className="order-1 flex flex-col justify-center p-5 sm:p-10 lg:order-2 lg:col-span-7 lg:p-12"
          >
            {utilisateur ? (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e8e8e2] pb-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#183b32] text-white">
                      <User className="h-6 w-6 text-[#c5a46d]" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-semibold text-[#17231f]">
                        {utilisateur.nomComplet}
                      </h2>
                      <p className="text-xs text-[#69736e]">
                        {utilisateur.entreprise} · {utilisateur.email}
                      </p>
                      {utilisateur.telephone && (
                        <p className="chiffres-tabulaires mt-0.5 text-xs text-[#69736e]">
                          {utilisateur.telephone}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={gererDeconnexion}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#e8e8e2] px-4 py-2 text-xs font-semibold text-[#9a7b45] transition-colors hover:bg-[#183b32] hover:text-white"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Se déconnecter</span>
                  </button>
                </div>

                {/* Synthèse des dossiers */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-sm border border-[#e8e8e2]/45 bg-[#f7f5ef] p-5">
                    <p className="text-xs text-[#69736e]">Commandes passées</p>
                    <p className="chiffres-tabulaires mt-1 text-3xl font-semibold text-[#17231f]">
                      {historiqueCommandes.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => dispatch(naviguerVers('catalogue'))}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#17231f] hover:text-[#9a7b45]"
                    >
                      <span>Voir le catalogue & mes commandes</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="rounded-sm border border-[#e8e8e2]/45 bg-[#f7f5ef] p-5">
                    <p className="text-xs text-[#69736e]">Devis soumis</p>
                    <p className="chiffres-tabulaires mt-1 text-3xl font-semibold text-[#9a7b45]">
                      {historiqueDevis.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => dispatch(naviguerVers('devis'))}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#17231f] hover:text-[#9a7b45]"
                    >
                      <span>Ouvrir le simulateur de devis</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Derniers devis ou commandes */}
                {historiqueDevis.length > 0 && (
                  <div className="rounded-sm border border-[#e8e8e2]/45 p-5">
                    <h3 className="text-sm font-semibold text-[#17231f]">
                      Dernières demandes de devis
                    </h3>
                    <ul className="mt-3 divide-y divide-[#e8e8e2] text-xs">
                      {historiqueDevis.slice(0, 3).map((d) => (
                        <li
                          key={d.id}
                          className="flex items-center justify-between py-2.5"
                        >
                          <span className="chiffres-tabulaires font-semibold text-[#17231f]">
                            {d.reference}
                          </span>
                          <span className="chiffres-tabulaires text-[#69736e]">
                            {formaterMontant(d.estimationMinXof, devise)} –{' '}
                            {formaterMontant(d.estimationMaxXof, devise)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div>
                {/* Onglets Connexion / Créer un compte */}
                <div className="inline-grid w-full max-w-sm grid-cols-2 gap-1 rounded-lg bg-[#f7f5ef] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      definirMode('connexion');
                      definirErreur('');
                    }}
                    className={`cursor-pointer rounded-md py-2.5 text-xs font-semibold transition-colors ${
                      mode === 'connexion'
                        ? 'bg-[#183b32] text-white'
                        : 'text-[#69736e] hover:text-[#17231f]'
                    }`}
                  >
                    Connexion
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      definirMode('inscription');
                      definirErreur('');
                    }}
                    className={`cursor-pointer rounded-md py-2.5 text-xs font-semibold transition-colors ${
                      mode === 'inscription'
                        ? 'bg-[#183b32] text-white'
                        : 'text-[#69736e] hover:text-[#17231f]'
                    }`}
                  >
                    Créer un compte
                  </button>
                </div>

                <div className="mt-6">
                  <h2 className="text-2xl font-semibold text-[#17231f]">
                    {mode === 'connexion'
                      ? 'Accéder à votre espace client'
                      : 'Créer votre compte client KODAN'}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#69736e]">
                    {mode === 'connexion'
                      ? 'Saisissez vos identifiants pour consulter vos devis et commandes.'
                      : 'Renseignez vos coordonnées professionnelles en quelques secondes.'}
                  </p>
                </div>

                <form onSubmit={soumettre} className="mt-6 space-y-4">
                  {erreur && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#DC2626]/30 bg-[#DC2626]/5 p-3.5 text-xs font-medium text-[#991B1B]"
                    >
                      {erreur}
                    </div>
                  )}

                  {mode === 'inscription' && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-[#17231f]">
                          Nom et prénom *
                        </label>
                        <input
                          type="text"
                          required
                          value={nomComplet}
                          onChange={(e) => definirNomComplet(e.target.value)}
                          placeholder="Ex. Jean-Marc Kouadio"
                          className="mt-1.5 w-full rounded-md border border-[#e8e8e2] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-[#17231f]">
                            Entreprise / Organisation
                          </label>
                          <input
                            type="text"
                            value={entreprise}
                            onChange={(e) => definirEntreprise(e.target.value)}
                            placeholder="Nom de votre société"
                            className="mt-1.5 w-full rounded-md border border-[#e8e8e2] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#17231f]">
                            Téléphone direct
                          </label>
                          <input
                            type="tel"
                            value={telephone}
                            onChange={(e) => definirTelephone(e.target.value)}
                            placeholder="+225 01 00 00 00 00"
                            className="mt-1.5 w-full rounded-md border border-[#e8e8e2] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#17231f]">
                      Adresse e-mail professionnelle *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => definirEmail(e.target.value)}
                      placeholder="nom@entreprise.com"
                      className="mt-1.5 w-full rounded-md border border-[#e8e8e2] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                    />
                  </div>

                  <div
                    className={
                      mode === 'inscription' ? 'grid gap-4 sm:grid-cols-2' : ''
                    }
                  >
                    <div>
                      <label className="block text-xs font-semibold text-[#17231f]">
                        Mot de passe *
                      </label>
                      <div className="relative mt-1.5">
                        <input
                          type={afficherMdp ? 'text' : 'password'}
                          required
                          minLength={mode === 'inscription' ? 8 : 1}
                          value={motDePasse}
                          onChange={(e) => definirMotDePasse(e.target.value)}
                          placeholder={
                            mode === 'inscription'
                              ? 'Minimum 8 caractères'
                              : 'Votre mot de passe'
                          }
                          className="w-full rounded-md border border-[#e8e8e2] py-2.5 pr-10 pl-3.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => definirAfficherMdp((v) => !v)}
                          aria-label={
                            afficherMdp
                              ? 'Masquer le mot de passe'
                              : 'Afficher le mot de passe'
                          }
                          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#69736e] hover:text-[#17231f]"
                        >
                          {afficherMdp ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {mode === 'inscription' && (
                      <div>
                        <label className="block text-xs font-semibold text-[#17231f]">
                          Confirmer le mot de passe *
                        </label>
                        <input
                          type={afficherMdp ? 'text' : 'password'}
                          required
                          minLength={8}
                          value={confirmationMdp}
                          onChange={(e) => definirConfirmationMdp(e.target.value)}
                          placeholder="Répétez le mot de passe"
                          className="mt-1.5 w-full rounded-md border border-[#e8e8e2] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={chargement}
                    className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#183b32] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#102820] disabled:opacity-60"
                  >
                    <span>
                      {chargement
                        ? 'Authentification en cours...'
                        : mode === 'connexion'
                          ? 'Se connecter à mon espace'
                          : 'Créer mon compte KODAN'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <p className="pt-2 text-center text-xs text-[#69736e]">
                    {mode === 'connexion' ? (
                      <>
                        Nouveau client KODAN ?{' '}
                        <button
                          type="button"
                          onClick={() => {
                            definirMode('inscription');
                            definirErreur('');
                          }}
                          className="cursor-pointer font-semibold text-[#17231f] underline underline-offset-2 hover:text-[#9a7b45]"
                        >
                          Créer un compte
                        </button>
                      </>
                    ) : (
                      <>
                        Déjà titulaire d’un compte ?{' '}
                        <button
                          type="button"
                          onClick={() => {
                            definirMode('connexion');
                            definirErreur('');
                          }}
                          className="cursor-pointer font-semibold text-[#17231f] underline underline-offset-2 hover:text-[#9a7b45]"
                        >
                          Se connecter
                        </button>
                      </>
                    )}
                  </p>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

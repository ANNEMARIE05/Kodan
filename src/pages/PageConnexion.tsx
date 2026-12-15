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
import {
  naviguerVers,
  revenirPagePrecedente,
} from '../magasin/trancheNavigation';
import { ImageResiliente } from '../composants/ImageResiliente';

export function PageConnexion() {
  const dispatch = utiliserDispatchKodan();
  const utilisateur = utiliserSelecteurKodan(
    (e) => e.authentification.utilisateur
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

  const soumettre = (ev: FormEvent) => {
    ev.preventDefault();
    definirErreur('');

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(email.trim())) {
      definirErreur('Veuillez saisir une adresse e-mail professionnelle valide.');
      return;
    }
    if (motDePasse.trim().length < 6) {
      definirErreur('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    if (mode === 'inscription') {
      if (!nomComplet.trim()) {
        definirErreur('Veuillez renseigner votre nom et prénom.');
        return;
      }
      if (motDePasse !== confirmationMdp) {
        definirErreur('Les mots de passe saisis ne correspondent pas.');
        return;
      }
    }

    const nomFinal =
      nomComplet.trim() ||
      email
        .trim()
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());

    dispatch(
      connecterUtilisateur({
        id: `usr-${Date.now()}`,
        nomComplet: nomFinal,
        entreprise: entreprise.trim() || 'Client KODAN',
        email: email.trim(),
        telephone: telephone.trim(),
        dateConnexion: new Date().toISOString(),
      })
    );

    definirMotDePasse('');
    definirConfirmationMdp('');
  };

  return (
    <div className="trame-ingenierie min-h-[calc(100vh-4rem)] bg-[#F6F8FB] py-6 sm:py-10 lg:py-14">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Barre supérieure retour */}
        <div className="mb-5 flex flex-col items-start gap-2 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => dispatch(revenirPagePrecedente())}
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#081C3A] transition-colors hover:text-[#C41E2B]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour à la page précédente</span>
          </button>

          <span className="text-xs text-[#4C5D75]">
            Espace Client · KODAN Groupe d’Intervention
          </span>
        </div>

        {/* Conteneur principal 2 colonnes équilibrées */}
        <div className="grid items-stretch overflow-hidden rounded-2xl border border-[#DCE3EE] bg-white lg:grid-cols-12">
          {/* Colonne gauche éditoriale KODAN */}
          <div className="relative flex flex-col justify-between bg-[#081C3A] p-5 text-white sm:p-10 lg:col-span-5">
            <div className="absolute inset-0">
              <ImageResiliente
                src={IMAGES_KODAN.heroSecurite}
                alt="Centre opérationnel KODAN"
                className="h-full w-full object-cover opacity-30"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#081C3A]/92 via-[#081C3A]/85 to-[#081C3A]/96"
              />
            </div>

            <div className="relative z-10">
              <div className="inline-block rounded-md bg-white px-3.5 py-2">
                <img
                  src={LOGO_KODAN}
                  alt="KODAN Groupe d'Intervention"
                  referrerPolicy="no-referrer"
                  className="h-12 w-auto object-contain"
                />
              </div>

              <h1 className="mt-6 text-2xl font-semibold tracking-tight text-white sm:mt-8 sm:text-3xl">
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
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#E88717]"
                    aria-hidden="true"
                  />
                  <span>Suivi centralisé de vos devis et commandes validées</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#E88717]"
                    aria-hidden="true"
                  />
                  <span>Pré-remplissage instantané de vos coordonnées société</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#E88717]"
                    aria-hidden="true"
                  />
                  <span>Accès prioritaire à nos chargés d’affaires 24/7</span>
                </li>
              </ul>
            </div>

            <div className="relative z-10 mt-10 border-t border-white/15 pt-5 text-xs text-slate-400">
              Permanence opérationnelle :{' '}
              <span className="chiffres-tabulaires text-slate-200">
                +228 22 40 00 88
              </span>
            </div>
          </div>

          {/* Colonne droite : Connexion / Inscription OU Profil connecté */}
          <div
            ref={formulaireRef}
            className="flex flex-col justify-center p-5 sm:p-10 lg:col-span-7 lg:p-12"
          >
            {utilisateur ? (
              <div className="space-y-6 sm:space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE3EE] pb-5 sm:pb-6">
                  <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#081C3A] text-white sm:h-14 sm:w-14">
                      <User className="h-5 w-5 text-[#E88717] sm:h-6 sm:w-6" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-xl font-semibold text-[#081C3A] sm:text-2xl">
                        {utilisateur.nomComplet}
                      </h2>
                      <p className="break-all text-xs text-[#4C5D75]">
                        {utilisateur.entreprise} · {utilisateur.email}
                      </p>
                      {utilisateur.telephone && (
                        <p className="chiffres-tabulaires mt-0.5 text-xs text-[#4C5D75]">
                          {utilisateur.telephone}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(deconnecterUtilisateur())}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#DCE3EE] px-4 py-2 text-xs font-semibold text-[#C41E2B] transition-colors hover:bg-[#C41E2B] hover:text-white"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Se déconnecter</span>
                  </button>
                </div>

                {/* Synthèse des dossiers */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#DCE3EE] bg-[#F6F8FB] p-5">
                    <p className="text-xs text-[#4C5D75]">Commandes passées</p>
                    <p className="chiffres-tabulaires mt-1 text-3xl font-semibold text-[#081C3A]">
                      {historiqueCommandes.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => dispatch(naviguerVers('catalogue'))}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#081C3A] hover:text-[#C41E2B]"
                    >
                      <span>Voir le catalogue & mes commandes</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="rounded-xl border border-[#DCE3EE] bg-[#F6F8FB] p-5">
                    <p className="text-xs text-[#4C5D75]">Devis soumis</p>
                    <p className="chiffres-tabulaires mt-1 text-3xl font-semibold text-[#C41E2B]">
                      {historiqueDevis.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => dispatch(naviguerVers('devis'))}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#081C3A] hover:text-[#C41E2B]"
                    >
                      <span>Ouvrir le simulateur de devis</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Derniers devis ou commandes */}
                {historiqueDevis.length > 0 && (
                  <div className="rounded-xl border border-[#DCE3EE] p-5">
                    <h3 className="text-sm font-semibold text-[#081C3A]">
                      Dernières demandes de devis
                    </h3>
                    <ul className="mt-3 divide-y divide-[#DCE3EE] text-xs">
                      {historiqueDevis.slice(0, 3).map((d) => (
                        <li
                          key={d.id}
                          className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <span className="chiffres-tabulaires font-semibold text-[#081C3A]">
                            {d.reference}
                          </span>
                          <span className="chiffres-tabulaires text-[#4C5D75]">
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
                <div className="inline-grid w-full max-w-sm grid-cols-2 gap-1 rounded-lg bg-[#F6F8FB] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      definirMode('connexion');
                      definirErreur('');
                    }}
                    className={`cursor-pointer rounded-md py-2.5 text-xs font-semibold transition-colors ${
                      mode === 'connexion'
                        ? 'bg-[#081C3A] text-white'
                        : 'text-[#4C5D75] hover:text-[#081C3A]'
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
                        ? 'bg-[#081C3A] text-white'
                        : 'text-[#4C5D75] hover:text-[#081C3A]'
                    }`}
                  >
                    Créer un compte
                  </button>
                </div>

                <div className="mt-5 sm:mt-6">
                  <h2 className="text-xl font-semibold text-[#081C3A] sm:text-2xl">
                    {mode === 'connexion'
                      ? 'Accéder à votre espace client'
                      : 'Créer votre compte client KODAN'}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#4C5D75]">
                    {mode === 'connexion'
                      ? 'Saisissez vos identifiants pour consulter vos devis et commandes.'
                      : 'Renseignez vos coordonnées professionnelles en quelques secondes.'}
                  </p>
                </div>

                <form onSubmit={soumettre} className="mt-6 space-y-4">
                  {erreur && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#C41E2B]/30 bg-[#C41E2B]/5 p-3.5 text-xs font-medium text-[#C41E2B]"
                    >
                      {erreur}
                    </div>
                  )}

                  {mode === 'inscription' && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-[#081C3A]">
                          Nom et prénom *
                        </label>
                        <input
                          type="text"
                          required
                          value={nomComplet}
                          onChange={(e) => definirNomComplet(e.target.value)}
                          placeholder="Ex. Jean-Marc Kouadio"
                          className="mt-1.5 w-full rounded-md border border-[#DCE3EE] px-3.5 py-2.5 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-[#081C3A]">
                            Entreprise / Organisation
                          </label>
                          <input
                            type="text"
                            value={entreprise}
                            onChange={(e) => definirEntreprise(e.target.value)}
                            placeholder="Nom de votre société"
                            className="mt-1.5 w-full rounded-md border border-[#DCE3EE] px-3.5 py-2.5 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#081C3A]">
                            Téléphone direct
                          </label>
                          <input
                            type="tel"
                            value={telephone}
                            onChange={(e) => definirTelephone(e.target.value)}
                            placeholder="+228 90 00 00 00"
                            className="mt-1.5 w-full rounded-md border border-[#DCE3EE] px-3.5 py-2.5 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#081C3A]">
                      Adresse e-mail professionnelle *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => definirEmail(e.target.value)}
                      placeholder="nom@entreprise.com"
                      className="mt-1.5 w-full rounded-md border border-[#DCE3EE] px-3.5 py-2.5 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                    />
                  </div>

                  <div
                    className={
                      mode === 'inscription' ? 'grid gap-4 sm:grid-cols-2' : ''
                    }
                  >
                    <div>
                      <label className="block text-xs font-semibold text-[#081C3A]">
                        Mot de passe *
                      </label>
                      <div className="relative mt-1.5">
                        <input
                          type={afficherMdp ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={motDePasse}
                          onChange={(e) => definirMotDePasse(e.target.value)}
                          placeholder="Minimum 6 caractères"
                          className="w-full rounded-md border border-[#DCE3EE] py-2.5 pr-10 pl-3.5 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => definirAfficherMdp((v) => !v)}
                          aria-label={
                            afficherMdp
                              ? 'Masquer le mot de passe'
                              : 'Afficher le mot de passe'
                          }
                          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#4C5D75] hover:text-[#081C3A]"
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
                        <label className="block text-xs font-semibold text-[#081C3A]">
                          Confirmer le mot de passe *
                        </label>
                        <input
                          type={afficherMdp ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={confirmationMdp}
                          onChange={(e) => definirConfirmationMdp(e.target.value)}
                          placeholder="Répétez le mot de passe"
                          className="mt-1.5 w-full rounded-md border border-[#DCE3EE] px-3.5 py-2.5 text-sm text-[#081C3A] focus:border-[#081C3A] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#081C3A] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#C41E2B]"
                  >
                    <span>
                      {mode === 'connexion'
                        ? 'Se connecter à mon espace'
                        : 'Créer mon compte KODAN'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <p className="pt-2 text-center text-xs text-[#4C5D75]">
                    {mode === 'connexion' ? (
                      <>
                        Nouveau client KODAN ?{' '}
                        <button
                          type="button"
                          onClick={() => {
                            definirMode('inscription');
                            definirErreur('');
                          }}
                          className="cursor-pointer font-semibold text-[#081C3A] underline underline-offset-2 hover:text-[#C41E2B]"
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
                          className="cursor-pointer font-semibold text-[#081C3A] underline underline-offset-2 hover:text-[#C41E2B]"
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

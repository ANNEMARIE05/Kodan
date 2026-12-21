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
    <div className="trame-ingenierie min-h-[calc(100vh-4rem)] bg-[#F4F1EA] py-10 lg:py-14">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Barre supérieure retour */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
          <button
            type="button"
            onClick={() => dispatch(revenirPagePrecedente())}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-semibold text-[#141715] transition-colors hover:text-[#96712E]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour</span>
          </button>

          <span className="text-xs text-[#5D635E]">
            Espace Client · KODAN
          </span>
        </div>

        {/* Conteneur principal 2 colonnes (formulaire prioritaire sur mobile) */}
        <div className="grid items-stretch overflow-hidden rounded-sm border border-[#E2DBD0]/45 bg-white lg:grid-cols-12">
          {/* Colonne gauche éditoriale KODAN */}
          <div className="relative order-2 flex flex-col justify-between bg-[#123A2D] p-6 text-white sm:p-10 lg:order-1 lg:col-span-5">
            <div className="absolute inset-0">
              <ImageResiliente
                src={IMAGES_KODAN.heroSecurite}
                alt="Centre opérationnel KODAN"
                className="h-full w-full object-cover opacity-30"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#111513]/92 via-[#123A2D]/85 to-[#111513]/96"
              />
            </div>

            <div className="relative z-10">
              <div className="inline-block rounded-sm bg-[#FAF8F4] px-4 py-2.5">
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
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]"
                    aria-hidden="true"
                  />
                  <span>Suivi centralisé de vos devis et commandes validées</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]"
                    aria-hidden="true"
                  />
                  <span>Pré-remplissage instantané de vos coordonnées société</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]"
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
            className="order-1 flex flex-col justify-center p-5 sm:p-10 lg:order-2 lg:col-span-7 lg:p-12"
          >
            {utilisateur ? (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DBD0] pb-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#123A2D] text-white">
                      <User className="h-6 w-6 text-[#C5A059]" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-semibold text-[#141715]">
                        {utilisateur.nomComplet}
                      </h2>
                      <p className="text-xs text-[#5D635E]">
                        {utilisateur.entreprise} · {utilisateur.email}
                      </p>
                      {utilisateur.telephone && (
                        <p className="chiffres-tabulaires mt-0.5 text-xs text-[#5D635E]">
                          {utilisateur.telephone}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(deconnecterUtilisateur())}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#E2DBD0] px-4 py-2 text-xs font-semibold text-[#96712E] transition-colors hover:bg-[#123A2D] hover:text-white"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Se déconnecter</span>
                  </button>
                </div>

                {/* Synthèse des dossiers */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-sm border border-[#E2DBD0]/45 bg-[#F4F1EA] p-5">
                    <p className="text-xs text-[#5D635E]">Commandes passées</p>
                    <p className="chiffres-tabulaires mt-1 text-3xl font-semibold text-[#141715]">
                      {historiqueCommandes.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => dispatch(naviguerVers('catalogue'))}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#141715] hover:text-[#96712E]"
                    >
                      <span>Voir le catalogue & mes commandes</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="rounded-sm border border-[#E2DBD0]/45 bg-[#F4F1EA] p-5">
                    <p className="text-xs text-[#5D635E]">Devis soumis</p>
                    <p className="chiffres-tabulaires mt-1 text-3xl font-semibold text-[#96712E]">
                      {historiqueDevis.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => dispatch(naviguerVers('devis'))}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#141715] hover:text-[#96712E]"
                    >
                      <span>Ouvrir le simulateur de devis</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Derniers devis ou commandes */}
                {historiqueDevis.length > 0 && (
                  <div className="rounded-sm border border-[#E2DBD0]/45 p-5">
                    <h3 className="text-sm font-semibold text-[#141715]">
                      Dernières demandes de devis
                    </h3>
                    <ul className="mt-3 divide-y divide-[#E2DBD0] text-xs">
                      {historiqueDevis.slice(0, 3).map((d) => (
                        <li
                          key={d.id}
                          className="flex items-center justify-between py-2.5"
                        >
                          <span className="chiffres-tabulaires font-semibold text-[#141715]">
                            {d.reference}
                          </span>
                          <span className="chiffres-tabulaires text-[#5D635E]">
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
                <div className="inline-grid w-full max-w-sm grid-cols-2 gap-1 rounded-lg bg-[#F4F1EA] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      definirMode('connexion');
                      definirErreur('');
                    }}
                    className={`cursor-pointer rounded-md py-2.5 text-xs font-semibold transition-colors ${
                      mode === 'connexion'
                        ? 'bg-[#123A2D] text-white'
                        : 'text-[#5D635E] hover:text-[#141715]'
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
                        ? 'bg-[#123A2D] text-white'
                        : 'text-[#5D635E] hover:text-[#141715]'
                    }`}
                  >
                    Créer un compte
                  </button>
                </div>

                <div className="mt-6">
                  <h2 className="text-2xl font-semibold text-[#141715]">
                    {mode === 'connexion'
                      ? 'Accéder à votre espace client'
                      : 'Créer votre compte client KODAN'}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#5D635E]">
                    {mode === 'connexion'
                      ? 'Saisissez vos identifiants pour consulter vos devis et commandes.'
                      : 'Renseignez vos coordonnées professionnelles en quelques secondes.'}
                  </p>
                </div>

                <form onSubmit={soumettre} className="mt-6 space-y-4">
                  {erreur && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#96712E]/30 bg-[#C5A059]/10 p-3.5 text-xs font-medium text-[#96712E]"
                    >
                      {erreur}
                    </div>
                  )}

                  {mode === 'inscription' && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-[#141715]">
                          Nom et prénom *
                        </label>
                        <input
                          type="text"
                          required
                          value={nomComplet}
                          onChange={(e) => definirNomComplet(e.target.value)}
                          placeholder="Ex. Jean-Marc Kouadio"
                          className="mt-1.5 w-full rounded-md border border-[#E2DBD0] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#123A2D] focus:outline-none"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-[#141715]">
                            Entreprise / Organisation
                          </label>
                          <input
                            type="text"
                            value={entreprise}
                            onChange={(e) => definirEntreprise(e.target.value)}
                            placeholder="Nom de votre société"
                            className="mt-1.5 w-full rounded-md border border-[#E2DBD0] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#123A2D] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#141715]">
                            Téléphone direct
                          </label>
                          <input
                            type="tel"
                            value={telephone}
                            onChange={(e) => definirTelephone(e.target.value)}
                            placeholder="+228 90 00 00 00"
                            className="mt-1.5 w-full rounded-md border border-[#E2DBD0] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#123A2D] focus:outline-none"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#141715]">
                      Adresse e-mail professionnelle *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => definirEmail(e.target.value)}
                      placeholder="nom@entreprise.com"
                      className="mt-1.5 w-full rounded-md border border-[#E2DBD0] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#123A2D] focus:outline-none"
                    />
                  </div>

                  <div
                    className={
                      mode === 'inscription' ? 'grid gap-4 sm:grid-cols-2' : ''
                    }
                  >
                    <div>
                      <label className="block text-xs font-semibold text-[#141715]">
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
                          className="w-full rounded-md border border-[#E2DBD0] py-2.5 pr-10 pl-3.5 text-sm text-[#141715] focus:border-[#123A2D] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => definirAfficherMdp((v) => !v)}
                          aria-label={
                            afficherMdp
                              ? 'Masquer le mot de passe'
                              : 'Afficher le mot de passe'
                          }
                          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#5D635E] hover:text-[#141715]"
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
                        <label className="block text-xs font-semibold text-[#141715]">
                          Confirmer le mot de passe *
                        </label>
                        <input
                          type={afficherMdp ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={confirmationMdp}
                          onChange={(e) => definirConfirmationMdp(e.target.value)}
                          placeholder="Répétez le mot de passe"
                          className="mt-1.5 w-full rounded-md border border-[#E2DBD0] px-3.5 py-2.5 text-sm text-[#141715] focus:border-[#123A2D] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#123A2D] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#123A2D]"
                  >
                    <span>
                      {mode === 'connexion'
                        ? 'Se connecter à mon espace'
                        : 'Créer mon compte KODAN'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <p className="pt-2 text-center text-xs text-[#5D635E]">
                    {mode === 'connexion' ? (
                      <>
                        Nouveau client KODAN ?{' '}
                        <button
                          type="button"
                          onClick={() => {
                            definirMode('inscription');
                            definirErreur('');
                          }}
                          className="cursor-pointer font-semibold text-[#141715] underline underline-offset-2 hover:text-[#96712E]"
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
                          className="cursor-pointer font-semibold text-[#141715] underline underline-offset-2 hover:text-[#96712E]"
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

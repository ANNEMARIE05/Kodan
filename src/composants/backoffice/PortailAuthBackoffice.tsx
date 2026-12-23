import { useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { prefereMouvementReduit } from '../../animations/moteurAnimations';
import { MarqueKodanSombre } from '../MarqueKodanSombre';
import {
  connecterAdminBackend,
  initialiserAdminBackend,
  verifierStatutAuthBackend,
  type SessionAdminMemoire,
} from '../../services/securiteBackoffice';

interface ProprietesPortailAuth {
  surAuthentification: (session: SessionAdminMemoire) => void;
  surQuitterSitePublic: () => void;
}

export function PortailAuthBackoffice({
  surAuthentification,
  surQuitterSitePublic,
}: ProprietesPortailAuth) {
  const [verificationBackend, definirVerificationBackend] = useState(true);
  const [backendInitialise, definirBackendInitialise] = useState(true);

  const estPremierAcces = !backendInitialise;

  const [nomComplet, definirNomComplet] = useState('');
  const [email, definirEmail] = useState('');
  const [motDePasse, definirMotDePasse] = useState('');
  const [confirmationMdp, definirConfirmationMdp] = useState('');
  const [afficherMdp, definirAfficherMdp] = useState(false);
  const [erreur, definirErreur] = useState('');
  const [chargement, definirChargement] = useState(false);
  const conteneurAuthRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefereMouvementReduit() || !conteneurAuthRef.current) return;
    const blocs = conteneurAuthRef.current.querySelectorAll('[data-auth-anime]');
    if (!blocs.length) return;
    const tween = gsap.fromTo(
      blocs,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.62,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      }
    );
    return () => {
      tween.kill();
    };
  }, []);

  useEffect(() => {
    let actif = true;
    verifierStatutAuthBackend()
      .then((statut) => {
        if (!actif) return;
        definirBackendInitialise(Boolean(statut.initialise));
        definirVerificationBackend(false);
      })
      .catch((err: unknown) => {
        if (!actif) return;
        definirErreur(
          err instanceof Error
            ? err.message
            : 'Impossible de joindre le serveur API KODAN.'
        );
        definirVerificationBackend(false);
      });
    return () => {
      actif = false;
    };
  }, []);

  const gererSoumission = async (ev: FormEvent) => {
    ev.preventDefault();
    definirErreur('');

    const identifiantPropre = email.trim();
    if (identifiantPropre.length < 4) {
      definirErreur('Veuillez saisir votre identifiant administrateur.');
      return;
    }

    if (motDePasse.length < 8) {
      definirErreur('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (estPremierAcces) {
      if (!nomComplet.trim()) {
        definirErreur('Veuillez indiquer le nom complet du responsable.');
        return;
      }
      if (motDePasse !== confirmationMdp) {
        definirErreur('Les deux mots de passe saisis ne correspondent pas.');
        return;
      }
    }

    try {
      definirChargement(true);

      if (estPremierAcces) {
        const session = await initialiserAdminBackend({
          nomComplet: nomComplet.trim(),
          email: identifiantPropre,
          motDePasse,
        });
        surAuthentification(session);
      } else {
        const session = await connecterAdminBackend({
          email: identifiantPropre,
          motDePasse,
        });
        surAuthentification(session);
      }
    } catch (err: unknown) {
      definirErreur(
        err instanceof Error
          ? err.message
          : 'Une erreur est survenue lors de l’authentification.'
      );
    } finally {
      definirChargement(false);
    }
  };

  return (
    <div
      ref={conteneurAuthRef}
      className="trame-ingenierie-sombre flex min-h-screen flex-col justify-between bg-[#102820] px-4 py-7 text-[#f7f5ef] sm:px-6 lg:px-8"
    >
      <div
        data-auth-anime
        className="mx-auto flex w-full max-w-[1160px] items-center justify-between border-b border-[#c5a46d]/20 pb-5"
      >
        <MarqueKodanSombre sousTitre="Administration" />
        <button
          type="button"
          onClick={surQuitterSitePublic}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-medium text-[#d0d9d3] whitespace-nowrap transition-colors hover:text-[#c5a46d]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Retour au site public</span>
        </button>
      </div>

      <div className="mx-auto my-10 grid w-full max-w-[1040px] items-stretch gap-8 lg:grid-cols-12">
        {/* Colonne éditoriale gauche */}
        <div
          data-auth-anime
          className="flex flex-col justify-between rounded-sm border border-[#c5a46d]/25 bg-[#183b32]/65 p-7 sm:p-10 lg:col-span-5"
        >
          <div>
            <p className="text-xs font-medium text-[#c5a46d]">
              Console d’administration interne
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Backoffice KODAN
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#d0d9d3]">
              Pilotez en un seul espace les commandes catalogue, les demandes de devis, les lots et visites du programme 12 Villas Duplex, vos prestations et les messages clients.
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-xs text-[#d0d9d3]">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                aria-hidden="true"
              />
              <span>
                Accès réservé par chemin direct, non référencé sur le site public.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                aria-hidden="true"
              />
              <span>
                Session authentifiée par jeton Bearer conservé uniquement en mémoire active.
              </span>
            </div>
          </div>
        </div>

        {/* Formulaire droit */}
        <div
          data-auth-anime
          className="rounded-sm border border-[#e8e8e2] bg-white p-7 text-[#17231f] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.55)] sm:p-10 lg:col-span-7"
        >
          {verificationBackend ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
              <p className="text-sm font-semibold text-[#17231f]">
                Vérification de la connexion au serveur...
              </p>
            </div>
          ) : (
            <form onSubmit={gererSoumission} className="space-y-5">
              <div className="border-b border-[#e8e8e2] pb-4">
                <p className="text-xs font-semibold text-[#9a7b45]">
                  {estPremierAcces
                    ? 'Première configuration administrateur'
                    : 'Authentification requise'}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-[#17231f] sm:text-2xl">
                  {estPremierAcces
                    ? 'Créer votre accès administrateur KODAN'
                    : 'Connexion au Backoffice KODAN'}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#69736e]">
                  {estPremierAcces
                    ? 'Définissez votre identifiant et votre mot de passe administrateur (8 caractères minimum).'
                    : 'Saisissez vos identifiants administrateur pour ouvrir la console de gestion.'}
                </p>
              </div>

              {erreur && (
                <div
                  role="alert"
                  className="rounded-sm border border-[#DC2626]/30 bg-[#DC2626]/5 px-4 py-3 text-xs font-medium text-[#991B1B]"
                >
                  {erreur}
                </div>
              )}

              {estPremierAcces && (
                <div>
                  <label
                    htmlFor="admin-nom"
                    className="block text-xs font-semibold text-[#17231f]"
                  >
                    Nom complet du responsable *
                  </label>
                  <input
                    id="admin-nom"
                    type="text"
                    required
                    value={nomComplet}
                    onChange={(e) => definirNomComplet(e.target.value)}
                    placeholder="Direction Générale KODAN"
                    className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3.5 py-2 text-sm text-[#17231f] focus:border-[#183b32] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-[#17231f]"
                >
                  Numéro administrateur *
                </label>
                <input
                  id="admin-email"
                  type="tel"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => definirEmail(e.target.value)}
                  placeholder="07 00 00 00 00"
                  className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3.5 py-2 text-sm text-[#17231f] focus:border-[#183b32] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-mdp"
                  className="block text-xs font-semibold text-[#17231f]"
                >
                  Mot de passe *
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-mdp"
                    type={afficherMdp ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete={
                      estPremierAcces ? 'new-password' : 'current-password'
                    }
                    value={motDePasse}
                    onChange={(e) => definirMotDePasse(e.target.value)}
                    placeholder="Minimum 8 caractères"
                    className="min-h-[44px] w-full rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] py-2 pr-11 pl-3.5 text-sm text-[#17231f] focus:border-[#183b32] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => definirAfficherMdp((v) => !v)}
                    aria-label={
                      afficherMdp
                        ? 'Masquer le mot de passe'
                        : 'Afficher le mot de passe'
                    }
                    className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center text-[#69736e] hover:text-[#17231f]"
                  >
                    {afficherMdp ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {estPremierAcces && (
                <div>
                  <label
                    htmlFor="admin-mdp-confirm"
                    className="block text-xs font-semibold text-[#17231f]"
                  >
                    Confirmer le mot de passe *
                  </label>
                  <input
                    id="admin-mdp-confirm"
                    type={afficherMdp ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmationMdp}
                    onChange={(e) => definirConfirmationMdp(e.target.value)}
                    placeholder="Saisissez de nouveau le mot de passe"
                    className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#e8e8e2] bg-[#fbfbf9] px-3.5 py-2 text-sm text-[#17231f] focus:border-[#183b32] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={chargement}
                className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-sm bg-[#183b32] px-6 py-3 text-sm font-semibold text-[#f7f5ef] transition-colors hover:bg-[#102820] disabled:opacity-60"
              >
                {chargement
                  ? 'Vérification en cours...'
                  : estPremierAcces
                    ? 'Initialiser et ouvrir le Backoffice'
                    : 'Se connecter au Backoffice'}
              </button>
            </form>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-[#9CA39E]">
        KODAN — Groupe d’Intervention · Accès privé d’administration
      </p>
    </div>
  );
}

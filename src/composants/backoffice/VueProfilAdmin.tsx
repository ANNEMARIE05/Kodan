import { useEffect, useState, type FormEvent } from 'react';
import { Check, KeyRound, LogOut, ShieldCheck, User } from 'lucide-react';
import type { SessionAdminMemoire } from '../../services/securiteBackoffice';

interface ProprietesVueProfilAdmin {
  session: SessionAdminMemoire;
  surMettreAJourProfil: (donnees: {
    nomComplet: string;
    email: string;
  }) => Promise<void>;
  surChangerMotDePasse: (nouveauMdp: string) => Promise<void>;
  surDeconnexion: () => void;
}

export function VueProfilAdmin({
  session,
  surMettreAJourProfil,
  surChangerMotDePasse,
  surDeconnexion,
}: ProprietesVueProfilAdmin) {
  const [nomComplet, definirNomComplet] = useState(session.nomComplet);
  const [identifiant, definirIdentifiant] = useState(session.email);
  const [msgProfil, definirMsgProfil] = useState<{
    type: 'ok' | 'err';
    texte: string;
  } | null>(null);
  const [sauvegardeProfil, definirSauvegardeProfil] = useState(false);

  const [nouveauMdp, definirNouveauMdp] = useState('');
  const [confirmationMdp, definirConfirmationMdp] = useState('');
  const [msgMdp, definirMsgMdp] = useState<{
    type: 'ok' | 'err';
    texte: string;
  } | null>(null);
  const [sauvegardeMdp, definirSauvegardeMdp] = useState(false);

  useEffect(() => {
    definirNomComplet(session.nomComplet);
    definirIdentifiant(session.email);
  }, [session.nomComplet, session.email]);

  const initiales = session.nomComplet
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const gererSauvegardeProfil = async (ev: FormEvent) => {
    ev.preventDefault();
    definirMsgProfil(null);
    if (nomComplet.trim().length < 2) {
      definirMsgProfil({
        type: 'err',
        texte: 'Le nom complet doit contenir au moins 2 caractères.',
      });
      return;
    }
    if (identifiant.trim().length < 4) {
      definirMsgProfil({
        type: 'err',
        texte: 'L’identifiant doit contenir au moins 4 caractères.',
      });
      return;
    }
    try {
      definirSauvegardeProfil(true);
      await surMettreAJourProfil({
        nomComplet: nomComplet.trim(),
        email: identifiant.trim(),
      });
      definirMsgProfil({
        type: 'ok',
        texte: 'Profil administrateur mis à jour avec succès.',
      });
    } catch (err: unknown) {
      definirMsgProfil({
        type: 'err',
        texte:
          err instanceof Error
            ? err.message
            : 'Erreur lors de la mise à jour du profil.',
      });
    } finally {
      definirSauvegardeProfil(false);
    }
  };

  const gererChangementMdp = async (ev: FormEvent) => {
    ev.preventDefault();
    definirMsgMdp(null);
    if (nouveauMdp.length < 8) {
      definirMsgMdp({
        type: 'err',
        texte: 'Le mot de passe doit contenir au moins 8 caractères.',
      });
      return;
    }
    if (nouveauMdp !== confirmationMdp) {
      definirMsgMdp({
        type: 'err',
        texte: 'Les deux mots de passe ne correspondent pas.',
      });
      return;
    }
    try {
      definirSauvegardeMdp(true);
      await surChangerMotDePasse(nouveauMdp);
      definirNouveauMdp('');
      definirConfirmationMdp('');
      definirMsgMdp({
        type: 'ok',
        texte: 'Mot de passe mis à jour avec succès.',
      });
    } catch (err: unknown) {
      definirMsgMdp({
        type: 'err',
        texte:
          err instanceof Error
            ? err.message
            : 'Impossible de modifier le mot de passe.',
      });
    } finally {
      definirSauvegardeMdp(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* En-tête identité administrateur */}
      <div className="flex flex-col justify-between gap-4 rounded-sm border border-[#e8e8e2] bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-[#183b32] text-sm font-semibold text-[#c5a46d]">
            {initiales || <User className="h-5 w-5" aria-hidden="true" />}
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#17231f]">
              {session.nomComplet}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#69736e]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#9a7b45]" aria-hidden="true" />
              <span>
                Administrateur Backoffice · Connecté le{' '}
                {new Date(session.dateConnexion).toLocaleString('fr-FR', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={surDeconnexion}
          className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#e8e8e2] px-4 text-xs font-semibold text-[#17231f] transition-colors hover:border-[#DC2626]/40 hover:text-[#DC2626]"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Déconnexion</span>
        </button>
      </div>

      {/* Formulaires Profil & Sécurité */}
      <div className="grid gap-4 lg:grid-cols-2">
        <form
          onSubmit={gererSauvegardeProfil}
          className="rounded-sm border border-[#e8e8e2] bg-white p-5"
        >
          <h3 className="flex items-center gap-2 text-base font-semibold text-[#17231f]">
            <User className="h-4 w-4 text-[#9a7b45]" aria-hidden="true" />
            <span>Informations du profil</span>
          </h3>
          <p className="mt-1 text-xs text-[#69736e]">
            Modifiez votre nom affiché et votre identifiant de connexion administrateur.
          </p>

          {msgProfil && (
            <p
              className={`mt-3 rounded-sm border px-3 py-2 text-xs font-medium ${
                msgProfil.type === 'ok'
                  ? 'border-[#16A34A]/30 bg-[#16A34A]/5 text-[#15803D]'
                  : 'border-[#DC2626]/30 bg-[#DC2626]/5 text-[#991B1B]'
              }`}
            >
              {msgProfil.texte}
            </p>
          )}

          <div className="mt-4 space-y-3 text-xs">
            <div>
              <label className="block font-medium text-[#17231f]">
                Nom complet
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={nomComplet}
                onChange={(e) => definirNomComplet(e.target.value)}
                placeholder="Ex. Direction Générale"
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">
                Numéro administrateur
              </label>
              <input
                type="tel"
                required
                minLength={4}
                value={identifiant}
                onChange={(e) => definirIdentifiant(e.target.value)}
                placeholder="07 00 00 00 00"
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={sauvegardeProfil}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-sm bg-[#183b32] px-4 text-xs font-semibold text-white hover:bg-[#102820] disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {sauvegardeProfil ? 'Enregistrement...' : 'Enregistrer le profil'}
              </span>
            </button>
          </div>
        </form>

        <form
          onSubmit={gererChangementMdp}
          className="rounded-sm border border-[#e8e8e2] bg-white p-5"
        >
          <h3 className="flex items-center gap-2 text-base font-semibold text-[#17231f]">
            <KeyRound className="h-4 w-4 text-[#9a7b45]" aria-hidden="true" />
            <span>Sécurité & mot de passe</span>
          </h3>
          <p className="mt-1 text-xs text-[#69736e]">
            Définissez un nouveau mot de passe d’accès au Backoffice (8 caractères minimum).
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
                Nouveau mot de passe
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={nouveauMdp}
                onChange={(e) => definirNouveauMdp(e.target.value)}
                placeholder="Minimum 8 caractères"
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">
                Confirmer le mot de passe
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmationMdp}
                onChange={(e) => definirConfirmationMdp(e.target.value)}
                placeholder="Répétez le nouveau mot de passe"
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={sauvegardeMdp}
              className="min-h-[38px] cursor-pointer rounded-sm bg-[#183b32] px-4 text-xs font-semibold text-white hover:bg-[#102820] disabled:opacity-60"
            >
              {sauvegardeMdp
                ? 'Mise à jour...'
                : 'Mettre à jour le mot de passe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

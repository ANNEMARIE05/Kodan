/**
 * Utilitaires de sécurité et d'authentification API pour le Backoffice KODAN.
 * Toute l'authentification passe exclusivement par le serveur backend (Bearer token en mémoire React uniquement).
 */

export interface SessionAdminMemoire {
  email: string;
  nomComplet: string;
  jetonBearer: string;
  mode: 'backend';
  dateConnexion: string;
}

export function obtenirUrlApiBackend(): string {
  const brut = import.meta.env.VITE_API_URL;
  if (typeof brut !== 'string') return '';
  return brut.trim().replace(/\/+$/, '');
}

export function estBackendConnecte(): boolean {
  return obtenirUrlApiBackend().length > 0;
}

/**
 * Valide qu'une URL d'image est sûre (chemin relatif ou http/https uniquement).
 */
export function estUrlImageSure(url: string): boolean {
  const propre = url.trim();
  if (!propre) return false;
  if (propre.startsWith('/') && !propre.startsWith('//')) return true;
  try {
    const parsed = new URL(propre);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function verifierStatutAuthBackend(): Promise<{
  initialise: boolean;
  emailAdmin?: string;
}> {
  const base = obtenirUrlApiBackend();
  const res = await fetch(`${base}/api/auth/status`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Impossible de joindre le serveur backend KODAN.');
  }
  return res.json();
}

export async function initialiserAdminBackend(donnees: {
  nomComplet: string;
  email: string;
  motDePasse: string;
}): Promise<SessionAdminMemoire> {
  const base = obtenirUrlApiBackend();
  const res = await fetch(`${base}/api/auth/bootstrap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(donnees),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      payload?.message || 'Erreur lors de la création du compte administrateur.'
    );
  }
  return {
    email: payload.admin.email,
    nomComplet: payload.admin.nomComplet,
    jetonBearer: payload.token,
    mode: 'backend',
    dateConnexion: new Date().toISOString(),
  };
}

export async function connecterAdminBackend(donnees: {
  email: string;
  motDePasse: string;
}): Promise<SessionAdminMemoire> {
  const base = obtenirUrlApiBackend();
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(donnees),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.message || 'Identifiants administrateur invalides.');
  }
  return {
    email: payload.admin.email,
    nomComplet: payload.admin.nomComplet,
    jetonBearer: payload.token,
    mode: 'backend',
    dateConnexion: new Date().toISOString(),
  };
}

export async function mettreAJourProfilAdminBackend(
  token: string,
  donnees: { nomComplet?: string; email?: string }
): Promise<SessionAdminMemoire> {
  const base = obtenirUrlApiBackend();
  const res = await fetch(`${base}/api/auth/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(donnees),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      payload?.message || 'Impossible de mettre à jour le profil administrateur.'
    );
  }
  return {
    email: payload.admin.email,
    nomComplet: payload.admin.nomComplet,
    jetonBearer: payload.token,
    mode: 'backend',
    dateConnexion: new Date().toISOString(),
  };
}

export async function changerMotDePasseAdminBackend(
  token: string,
  nouveauMotDePasse: string
): Promise<void> {
  const base = obtenirUrlApiBackend();
  const res = await fetch(`${base}/api/auth/change-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ nouveauMotDePasse }),
  });
  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    throw new Error(
      payload?.message || 'Impossible de modifier le mot de passe.'
    );
  }
}

export async function testerSanteBackend(): Promise<{
  ok: boolean;
  message: string;
}> {
  const base = obtenirUrlApiBackend();
  if (!base) {
    return {
      ok: false,
      message: 'Variable VITE_API_URL non configurée.',
    };
  }
  try {
    const res = await fetch(`${base}/api/health`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return {
        ok: false,
        message: `Le serveur a répondu avec le statut HTTP ${res.status}.`,
      };
    }
    const data = await res.json();
    return {
      ok: true,
      message: `Connexion établie (${data.service ?? 'KODAN API'} · stockage ${data.storage ?? 'actif'}).`,
    };
  } catch {
    return {
      ok: false,
      message:
        'Serveur injoignable. Vérifiez que le backend tourne bien en local ou sur Vercel.',
    };
  }
}

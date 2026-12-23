let numeroWhatsAppActif = '';

/** Met à jour le numéro WhatsApp officiel à partir des paramètres chargés depuis l'API. */
export function definirNumeroWhatsAppActif(numero: string): void {
  numeroWhatsAppActif = numero.replace(/\D/g, '');
}

/**
 * Construit un lien WhatsApp officiel (wa.me) avec message pré-rempli.
 */
export function construireLienWhatsApp(message: string): string {
  const numeroPropre = numeroWhatsAppActif.replace(/\D/g, '');
  return `https://wa.me/${numeroPropre}?text=${encodeURIComponent(message)}`;
}

/**
 * Ouvre WhatsApp dans un nouvel onglet avec un message pré-rempli.
 */
export function ouvrirWhatsApp(message: string): void {
  const url = construireLienWhatsApp(message);
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function construireMessageDirect(): string {
  return 'Bonjour KODAN, je vous contacte depuis votre site web et je souhaite échanger avec un conseiller à propos de mon projet.';
}

export function construireMessageContact(donnees: {
  nom: string;
  telephone: string;
  email?: string;
  besoin: string;
  message?: string;
}): string {
  return [
    'Bonjour KODAN, je vous contacte depuis votre site web.',
    `Nom : ${donnees.nom.trim() || 'Non renseigné'}`,
    `Téléphone / WhatsApp : ${donnees.telephone.trim() || 'Non renseigné'}`,
    `Email : ${donnees.email?.trim() || 'Non renseigné'}`,
    `Besoin : ${donnees.besoin || 'Autre demande'}`,
    `Message : ${donnees.message?.trim() || 'Non renseigné'}`,
  ].join('\n');
}

export function construireMessageDevis(donnees: {
  poles: string[];
  services: string[];
  envergure: string;
  urgence: string;
  dureeMois: number;
  zone: string;
  estimationFormatee: string;
  nomComplet?: string;
  entreprise?: string;
  telephone?: string;
  email?: string;
  description?: string;
}): string {
  return [
    'Bonjour KODAN, je souhaite recevoir un devis détaillé suite à ma simulation en ligne.',
    `Pôles : ${donnees.poles.join(', ') || 'Non précisé'}`,
    `Prestations : ${donnees.services.length > 0 ? donnees.services.join(' | ') : 'À définir ensemble'}`,
    `Envergure : ${donnees.envergure} · Urgence : ${donnees.urgence} · Durée : ${donnees.dureeMois} mois`,
    `Zone : ${donnees.zone}`,
    `Estimation indicative : ${donnees.estimationFormatee}`,
    donnees.nomComplet ? `Nom : ${donnees.nomComplet}` : '',
    donnees.entreprise ? `Société : ${donnees.entreprise}` : '',
    donnees.telephone ? `Téléphone : ${donnees.telephone}` : '',
    donnees.email ? `Email : ${donnees.email}` : '',
    donnees.description ? `Détails : ${donnees.description}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function construireMessageVisiteVilla(donnees: {
  lot: string;
  objectif: string;
  nomComplet: string;
  telephone: string;
  email?: string;
  message?: string;
}): string {
  return [
    'Bonjour KODAN Immobilier, je souhaite obtenir le dossier et planifier une visite pour la Résidence KODAN I (12 Villas Duplex — Bingerville, Village Anan).',
    `Lot souhaité : ${donnees.lot}`,
    `Objectif : ${donnees.objectif}`,
    `Nom : ${donnees.nomComplet.trim() || 'Non renseigné'}`,
    `Téléphone / WhatsApp : ${donnees.telephone.trim() || 'Non renseigné'}`,
    `Email : ${donnees.email?.trim() || 'Non renseigné'}`,
    `Précisions : ${donnees.message?.trim() || 'Aucune'}`,
  ].join('\n');
}

export function construireMessagePanier(donnees: {
  articles: { nom: string; quantite: number; prixUnitaire: string }[];
  totalTtc: string;
  modeLivraison: string;
  nomComplet?: string;
  telephone?: string;
}): string {
  const listeArticles = donnees.articles
    .map((a) => `- ${a.quantite} × ${a.nom} (${a.prixUnitaire})`)
    .join('\n');

  return [
    'Bonjour KODAN, je souhaite finaliser ma commande via WhatsApp :',
    listeArticles,
    `Mode de livraison : ${donnees.modeLivraison}`,
    `Total TTC estimé : ${donnees.totalTtc}`,
    donnees.nomComplet ? `Nom : ${donnees.nomComplet}` : '',
    donnees.telephone ? `Téléphone : ${donnees.telephone}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

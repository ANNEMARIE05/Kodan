/**
 * Ressources graphiques statiques et utilitaire de formatage monétaire KODAN.
 * Toutes les données métier et éditoriales (catalogue, services, lots, pôles,
 * témoignages, réalisations, coordonnées) sont servies exclusivement par l'API REST backend.
 */

export const LOGO_KODAN = '/assets/aistudio/logo_kodan.png';
export const EMBLEME_KODAN = '/assets/aistudio/embleme_kodan.png';

export const IMAGES_KODAN = {
  heroSecurite: '/assets/images/kodan_hero_securite_1797322779303.jpg',
  poleSecurite: '/assets/images/kodan_pole_securite_1797322776703.jpg',
  maritimeOffshore: '/assets/images/kodan_maritime_offshore_1797322778371.jpg',
  poleImmobilier: '/assets/images/kodan_pole_immobilier_1797322779540.jpg',
  chantierMateriel: '/assets/images/kodan_chantier_materiel_1797322778667.jpg',
  poleDistribution: '/assets/images/kodan_pole_distribution_1797322781232.jpg',
} as const;

export const IMAGES_PROMO_VILLAS = {
  facade: '/assets/images/kodan_villa_duplex_bingerville_1797959258827.jpg',
  perspectiveHd: '/assets/images/kodan_pole_immobilier_1797322779540.jpg',
} as const;

export const TAUX_CONVERSION_EUR = 655.957;

export function formaterMontant(montantXof: number, devise: 'XOF' | 'EUR'): string {
  if (devise === 'EUR') {
    const montantEur = montantXof / TAUX_CONVERSION_EUR;
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(montantEur);
  }
  return `${new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(Math.round(montantXof))} FCFA`;
}

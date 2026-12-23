import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { formaterMontant, IMAGES_KODAN } from '../../donnees/donneesKodan';
import type {
  DeviseActive,
  IdentifiantPole,
  ProduitCatalogue,
  ServiceKodan,
} from '../../modeles/kodan.types';
import { estUrlImageSure } from '../../services/securiteBackoffice';
import { ModaleBackoffice } from './ModaleBackoffice';
import { PaginationBackoffice } from './PaginationBackoffice';

const IMAGES_PRESETS = [
  { libelle: 'Sécurité & Vidéosurveillance', url: IMAGES_KODAN.poleSecurite },
  { libelle: 'Intervention & Brigade', url: IMAGES_KODAN.heroSecurite },
  { libelle: 'Maritime & Offshore', url: IMAGES_KODAN.maritimeOffshore },
  { libelle: 'Immobilier & Architecture', url: IMAGES_KODAN.poleImmobilier },
  { libelle: 'Chantier & Matériel BTP', url: IMAGES_KODAN.chantierMateriel },
  { libelle: 'Distribution & Logistique', url: IMAGES_KODAN.poleDistribution },
];

interface ProprietesVueProduits {
  produits: ProduitCatalogue[];
  devise: DeviseActive;
  ouvrirAjoutSignal?: number;
  surAjouter: (produit: ProduitCatalogue) => void;
  surModifier: (produit: ProduitCatalogue) => void;
  surSupprimer: (id: string) => void;
}

export function VueCatalogueProduits({
  produits,
  devise,
  ouvrirAjoutSignal = 0,
  surAjouter,
  surModifier,
  surSupprimer,
}: ProprietesVueProduits) {
  const [recherche, definirRecherche] = useState('');
  const [filtrePole, definirFiltrePole] = useState<IdentifiantPole | 'tous'>('tous');
  const [page, definirPage] = useState(1);
  const [taillePage, definirTaillePage] = useState(5);
  const [formulaireOuvert, definirFormulaireOuvert] = useState(false);
  const [editionId, definirEditionId] = useState<string | null>(null);
  const [confirmationSuppr, definirConfirmationSuppr] = useState<string | null>(null);

  const [reference, definirReference] = useState('');
  const [pole, definirPole] = useState<IdentifiantPole>('securite');
  const [categorie, definirCategorie] = useState('');
  const [nom, definirNom] = useState('');
  const [resume, definirResume] = useState('');
  const [description, definirDescription] = useState('');
  const [prixXof, definirPrixXof] = useState(500000);
  const [modeAcquisition, definirModeAcquisition] =
    useState<ProduitCatalogue['modeAcquisition']>('Achat');
  const [unite, definirUnite] = useState('unité');
  const [disponibilite, definirDisponibilite] =
    useState<ProduitCatalogue['disponibilite']>('En stock');
  const [garantie, definirGarantie] = useState('24 mois');
  const [image, definirImage] = useState<string>(IMAGES_KODAN.poleSecurite);

  const produitsFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return produits.filter((p) => {
      if (filtrePole !== 'tous' && p.pole !== filtrePole) return false;
      if (!q) return true;
      return (
        p.nom.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        p.categorie.toLowerCase().includes(q)
      );
    });
  }, [produits, recherche, filtrePole]);

  const totalPages = Math.max(1, Math.ceil(produitsFiltres.length / taillePage));
  const pageEffective = Math.min(page, totalPages);
  const produitsPage = produitsFiltres.slice(
    (pageEffective - 1) * taillePage,
    pageEffective * taillePage
  );

  const ouvrirCreation = () => {
    definirEditionId(null);
    definirReference(`KDN-EQ-${Math.floor(400 + Math.random() * 500)}`);
    definirPole('securite');
    definirCategorie('Sécurité Électronique');
    definirNom('');
    definirResume('');
    definirDescription('');
    definirPrixXof(500000);
    definirModeAcquisition('Achat');
    definirUnite('unité');
    definirDisponibilite('En stock');
    definirGarantie('24 mois');
    definirImage(IMAGES_KODAN.poleSecurite);
    definirFormulaireOuvert(true);
  };

  useEffect(() => {
    if (ouvrirAjoutSignal > 0) {
      ouvrirCreation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvrirAjoutSignal]);

  const ouvrirEdition = (p: ProduitCatalogue) => {
    definirEditionId(p.id);
    definirReference(p.reference);
    definirPole(p.pole);
    definirCategorie(p.categorie);
    definirNom(p.nom);
    definirResume(p.resume);
    definirDescription(p.description);
    definirPrixXof(p.prixXof);
    definirModeAcquisition(p.modeAcquisition);
    definirUnite(p.unite);
    definirDisponibilite(p.disponibilite);
    definirGarantie(p.garantie);
    definirImage(p.image);
    definirFormulaireOuvert(true);
  };

  const soumettre = (ev: FormEvent) => {
    ev.preventDefault();
    if (!nom.trim() || !reference.trim()) return;
    const existant = editionId
      ? produits.find((p) => p.id === editionId)
      : undefined;
    const imageValide = estUrlImageSure(image)
      ? image.trim()
      : IMAGES_KODAN.poleSecurite;

    const objet: ProduitCatalogue = {
      id: editionId ?? `prod-${Date.now()}`,
      reference: reference.trim(),
      pole,
      categorie: categorie.trim() || 'Équipement KODAN',
      nom: nom.trim(),
      resume: resume.trim() || nom.trim(),
      description: description.trim() || resume.trim() || nom.trim(),
      image: imageValide,
      prixXof: Math.max(0, Number(prixXof) || 0),
      modeAcquisition,
      unite: unite.trim() || 'unité',
      disponibilite,
      garantie: garantie.trim() || '12 mois',
      specifications: existant?.specifications ?? [
        { libelle: 'Mode', valeur: modeAcquisition },
        { libelle: 'Disponibilité', valeur: disponibilite },
        { libelle: 'Garantie', valeur: garantie.trim() || '12 mois' },
      ],
      pointsForts: existant?.pointsForts ?? [
        'Déploiement et support technique assurés par KODAN',
        'Conformité aux standards professionnels en vigueur',
      ],
    };

    if (editionId) {
      surModifier(objet);
    } else {
      surAjouter(objet);
    }
    definirFormulaireOuvert(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-sm border border-[#e8e8e2] bg-white p-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-sm bg-[#f7f5ef] p-1">
          {(
            [
              { id: 'tous', label: 'Tous pôles' },
              { id: 'securite', label: 'Sécurité' },
              { id: 'immobilier', label: 'Immobilier' },
              { id: 'distribution', label: 'Distribution' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                definirFiltrePole(f.id);
                definirPage(1);
              }}
              className={`min-h-[30px] cursor-pointer rounded-xs px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                filtrePole === f.id
                  ? 'bg-[#183b32] text-[#f7f5ef]'
                  : 'text-[#69736e] hover:text-[#17231f]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex items-center rounded-sm border border-[#e8e8e2] bg-[#fbfbf9]">
            <Search
              className="pointer-events-none ml-2.5 h-3.5 w-3.5 text-[#69736e]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={recherche}
              onChange={(e) => {
                definirRecherche(e.target.value);
                definirPage(1);
              }}
              placeholder="Nom, référence..."
              className="min-h-[34px] w-full bg-transparent py-1 pr-2.5 pl-2 text-xs text-[#17231f] focus:outline-none sm:w-52"
            />
          </div>
          <button
            type="button"
            onClick={ouvrirCreation}
            className="inline-flex min-h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#183b32] px-3.5 text-xs font-semibold text-[#f7f5ef] whitespace-nowrap hover:bg-[#102820]"
          >
            <Plus className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
            <span>Ajouter un produit</span>
          </button>
        </div>
      </div>

      {/* Modale de création / édition produit */}
      <ModaleBackoffice
        ouvert={formulaireOuvert}
        titre={editionId ? 'Modifier le produit' : 'Nouveau produit catalogue'}
        sousTitre="Les produits publiés apparaissent immédiatement sur le catalogue public."
        surFermer={() => definirFormulaireOuvert(false)}
        largeur="xl"
      >
        <form onSubmit={soumettre}>
          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div>
              <label className="block font-medium text-[#17231f]">Référence *</label>
              <input
                type="text"
                required
                value={reference}
                onChange={(e) => definirReference(e.target.value)}
                className="chiffres-tabulaires mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Pôle *</label>
              <select
                value={pole}
                onChange={(e) => definirPole(e.target.value as IdentifiantPole)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] bg-white px-3 py-1.5"
              >
                <option value="securite">Pôle Sécurité</option>
                <option value="immobilier">Pôle Immobilier</option>
                <option value="distribution">Pôle Distribution</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Catégorie</label>
              <input
                type="text"
                value={categorie}
                onChange={(e) => definirCategorie(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-medium text-[#17231f]">
                Nom du produit / forfait *
              </label>
              <input
                type="text"
                required
                value={nom}
                onChange={(e) => definirNom(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">
                Prix HT (FCFA) *
              </label>
              <input
                type="number"
                required
                min={0}
                step={5000}
                value={prixXof}
                onChange={(e) => definirPrixXof(Number(e.target.value))}
                className="chiffres-tabulaires mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Acquisition</label>
              <select
                value={modeAcquisition}
                onChange={(e) =>
                  definirModeAcquisition(
                    e.target.value as ProduitCatalogue['modeAcquisition']
                  )
                }
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] bg-white px-3 py-1.5"
              >
                <option value="Achat">Achat</option>
                <option value="Location">Location</option>
                <option value="Forfait">Forfait</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Disponibilité</label>
              <select
                value={disponibilite}
                onChange={(e) =>
                  definirDisponibilite(
                    e.target.value as ProduitCatalogue['disponibilite']
                  )
                }
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] bg-white px-3 py-1.5"
              >
                <option value="En stock">En stock</option>
                <option value="Déploiement 48h">Déploiement 48h</option>
                <option value="Sur commande">Sur commande</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Visuel</label>
              <select
                value={image}
                onChange={(e) => definirImage(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] bg-white px-3 py-1.5"
              >
                {IMAGES_PRESETS.map((img) => (
                  <option key={img.url} value={img.url}>
                    {img.libelle}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Unité</label>
              <input
                type="text"
                value={unite}
                onChange={(e) => definirUnite(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-medium text-[#17231f]">Garantie</label>
              <input
                type="text"
                value={garantie}
                onChange={(e) => definirGarantie(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-medium text-[#17231f]">Résumé court</label>
              <input
                type="text"
                value={resume}
                onChange={(e) => definirResume(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-medium text-[#17231f]">
                Description complète
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => definirDescription(e.target.value)}
                className="mt-1 w-full rounded-sm border border-[#e8e8e2] px-3 py-2"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2 border-t border-[#e8e8e2] pt-3">
            <button
              type="button"
              onClick={() => definirFormulaireOuvert(false)}
              className="min-h-[34px] cursor-pointer rounded-sm border border-[#e8e8e2] px-4 text-xs font-medium text-[#69736e]"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[34px] cursor-pointer rounded-sm bg-[#183b32] px-5 text-xs font-semibold text-white hover:bg-[#102820]"
            >
              {editionId ? 'Enregistrer les modifications' : 'Publier au catalogue'}
            </button>
          </div>
        </form>
      </ModaleBackoffice>

      {/* Liste produits paginée & scrollable */}
      <div className="overflow-hidden rounded-sm border border-[#e8e8e2] bg-white">
        <div className="max-h-[420px] overflow-x-auto overflow-y-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[#fbfbf9] shadow-[0_1px_0_0_#e8e8e2]">
              <tr className="text-[#69736e]">
                <th className="px-3.5 py-2.5 font-medium">Référence</th>
                <th className="px-3.5 py-2.5 font-medium">Désignation</th>
                <th className="px-3.5 py-2.5 font-medium">Pôle · Mode</th>
                <th className="px-3.5 py-2.5 text-right font-medium">Tarif HT</th>
                <th className="px-3.5 py-2.5 font-medium">Disponibilité</th>
                <th className="px-3.5 py-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8e8e2]/80">
              {produitsPage.map((p) => (
                <tr key={p.id} className="hover:bg-[#fbfbf9]">
                  <td className="chiffres-tabulaires px-3.5 py-2.5 font-semibold text-[#17231f]">
                    {p.reference}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <p className="font-semibold text-[#17231f]">{p.nom}</p>
                    <p className="text-[11px] text-[#69736e]">{p.categorie}</p>
                  </td>
                  <td className="px-3.5 py-2.5 capitalize text-[#69736e]">
                    {p.pole} · {p.modeAcquisition}
                  </td>
                  <td className="chiffres-tabulaires px-3.5 py-2.5 text-right font-semibold text-[#183b32]">
                    {formaterMontant(p.prixXof, devise)}
                  </td>
                  <td className="px-3.5 py-2.5 text-[#17231f]">
                    {p.disponibilite}
                  </td>
                  <td className="px-3.5 py-2.5 text-right">
                    <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => ouvrirEdition(p)}
                        className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#183b32]/30 bg-[#fbfbf9] px-2.5 text-[11px] font-semibold text-[#183b32] hover:bg-[#183b32] hover:text-white"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Modifier</span>
                      </button>
                      {confirmationSuppr === p.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              surSupprimer(p.id);
                              definirConfirmationSuppr(null);
                            }}
                            className="min-h-[28px] cursor-pointer rounded-sm bg-[#DC2626] px-2.5 text-[11px] font-semibold text-white"
                          >
                            Confirmer
                          </button>
                          <button
                            type="button"
                            onClick={() => definirConfirmationSuppr(null)}
                            className="min-h-[28px] cursor-pointer rounded-sm border border-[#e8e8e2] px-2 text-[11px] text-[#69736e]"
                          >
                            Non
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => definirConfirmationSuppr(p.id)}
                          className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#DC2626]/25 bg-white px-2.5 text-[11px] font-medium text-[#DC2626] hover:bg-[#DC2626] hover:text-white"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Supprimer</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {produitsPage.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-xs text-[#69736e]"
                  >
                    Aucun produit pour ce filtre.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <PaginationBackoffice
          pageCourante={pageEffective}
          totalElements={produitsFiltres.length}
          elementsParPage={taillePage}
          surChangerPage={definirPage}
          surChangerTaillePage={definirTaillePage}
        />
      </div>
    </div>
  );
}

interface ProprietesVueServices {
  services: ServiceKodan[];
  devise: DeviseActive;
  ouvrirAjoutSignal?: number;
  surAjouter: (service: ServiceKodan) => void;
  surModifier: (service: ServiceKodan) => void;
  surSupprimer: (id: string) => void;
}

export function VueServicesExpertises({
  services,
  devise,
  ouvrirAjoutSignal = 0,
  surAjouter,
  surModifier,
  surSupprimer,
}: ProprietesVueServices) {
  const [recherche, definirRecherche] = useState('');
  const [filtrePole, definirFiltrePole] = useState<IdentifiantPole | 'tous'>('tous');
  const [page, definirPage] = useState(1);
  const [taillePage, definirTaillePage] = useState(5);
  const [formulaireOuvert, definirFormulaireOuvert] = useState(false);
  const [editionId, definirEditionId] = useState<string | null>(null);
  const [confirmationSuppr, definirConfirmationSuppr] = useState<string | null>(null);

  const [codeReference, definirCodeReference] = useState('');
  const [pole, definirPole] = useState<IdentifiantPole>('securite');
  const [categorie, definirCategorie] = useState('');
  const [titre, definirTitre] = useState('');
  const [resume, definirResume] = useState('');
  const [descriptionComplete, definirDescriptionComplete] = useState('');
  const [tarifIndicatifXof, definirTarifIndicatifXof] = useState(950000);
  const [uniteTarif, definirUniteTarif] = useState('par prestation');
  const [delaiDeploiement, definirDelaiDeploiement] = useState('48 à 72 heures');
  const [zoneCouverture, definirZoneCouverture] = useState('Nationale & sous-régionale');
  const [image, definirImage] = useState<string>(IMAGES_KODAN.poleSecurite);

  const servicesFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return services.filter((s) => {
      if (filtrePole !== 'tous' && s.pole !== filtrePole) return false;
      if (!q) return true;
      return (
        s.titre.toLowerCase().includes(q) ||
        s.codeReference.toLowerCase().includes(q) ||
        s.categorie.toLowerCase().includes(q)
      );
    });
  }, [services, filtrePole, recherche]);

  const totalPages = Math.max(1, Math.ceil(servicesFiltres.length / taillePage));
  const pageEffective = Math.min(page, totalPages);
  const servicesPage = servicesFiltres.slice(
    (pageEffective - 1) * taillePage,
    pageEffective * taillePage
  );

  const ouvrirCreation = () => {
    definirEditionId(null);
    definirCodeReference(`KDN-SRV-${Math.floor(10 + Math.random() * 89)}`);
    definirPole('securite');
    definirCategorie('Expertise Sécurité');
    definirTitre('');
    definirResume('');
    definirDescriptionComplete('');
    definirTarifIndicatifXof(950000);
    definirUniteTarif('par mission');
    definirDelaiDeploiement('5 jours ouvrés');
    definirZoneCouverture('Côte d’Ivoire & sous-région');
    definirImage(IMAGES_KODAN.poleSecurite);
    definirFormulaireOuvert(true);
  };

  useEffect(() => {
    if (ouvrirAjoutSignal > 0) {
      ouvrirCreation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvrirAjoutSignal]);

  const ouvrirEdition = (s: ServiceKodan) => {
    definirEditionId(s.id);
    definirCodeReference(s.codeReference);
    definirPole(s.pole);
    definirCategorie(s.categorie);
    definirTitre(s.titre);
    definirResume(s.resume);
    definirDescriptionComplete(s.descriptionComplete);
    definirTarifIndicatifXof(s.tarifIndicatifXof);
    definirUniteTarif(s.uniteTarif);
    definirDelaiDeploiement(s.delaiDeploiement);
    definirZoneCouverture(s.zoneCouverture);
    definirImage(s.image);
    definirFormulaireOuvert(true);
  };

  const soumettre = (ev: FormEvent) => {
    ev.preventDefault();
    if (!titre.trim() || !codeReference.trim()) return;
    const existant = editionId
      ? services.find((s) => s.id === editionId)
      : undefined;
    const imageValide = estUrlImageSure(image)
      ? image.trim()
      : IMAGES_KODAN.poleSecurite;

    const objet: ServiceKodan = {
      id: editionId ?? `srv-${Date.now()}`,
      codeReference: codeReference.trim(),
      pole,
      categorie: categorie.trim() || 'Prestation KODAN',
      titre: titre.trim(),
      resume: resume.trim() || titre.trim(),
      descriptionComplete:
        descriptionComplete.trim() || resume.trim() || titre.trim(),
      image: imageValide,
      delaiDeploiement: delaiDeploiement.trim() || 'Sur planification',
      zoneCouverture: zoneCouverture.trim() || 'Nationale',
      tarifIndicatifXof: Math.max(0, Number(tarifIndicatifXof) || 0),
      uniteTarif: uniteTarif.trim() || 'par mission',
      livrables: existant?.livrables ?? [
        'Étude de cadrage et déploiement encadré par KODAN',
        'Suivi opérationnel et compte rendu d’exécution',
      ],
      specifications: existant?.specifications ?? [
        { libelle: 'Délai', valeur: delaiDeploiement.trim() || 'Sur mesure' },
        { libelle: 'Zone', valeur: zoneCouverture.trim() || 'Nationale' },
      ],
      protocole: existant?.protocole ?? [
        {
          numero: '01',
          titre: 'Cadrage & audit',
          description: 'Analyse de vos objectifs et contraintes de terrain.',
        },
        {
          numero: '02',
          titre: 'Déploiement',
          description: 'Exécution selon les standards qualité KODAN.',
        },
      ],
    };

    if (editionId) {
      surModifier(objet);
    } else {
      surAjouter(objet);
    }
    definirFormulaireOuvert(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-sm border border-[#e8e8e2] bg-white p-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-sm bg-[#f7f5ef] p-1">
          {(
            [
              { id: 'tous', label: 'Tous pôles' },
              { id: 'securite', label: 'Sécurité' },
              { id: 'immobilier', label: 'Immobilier' },
              { id: 'distribution', label: 'Distribution' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                definirFiltrePole(f.id);
                definirPage(1);
              }}
              className={`min-h-[30px] cursor-pointer rounded-xs px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                filtrePole === f.id
                  ? 'bg-[#183b32] text-[#f7f5ef]'
                  : 'text-[#69736e] hover:text-[#17231f]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex items-center rounded-sm border border-[#e8e8e2] bg-[#fbfbf9]">
            <Search
              className="pointer-events-none ml-2.5 h-3.5 w-3.5 text-[#69736e]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={recherche}
              onChange={(e) => {
                definirRecherche(e.target.value);
                definirPage(1);
              }}
              placeholder="Titre, code..."
              className="min-h-[34px] w-full bg-transparent py-1 pr-2.5 pl-2 text-xs text-[#17231f] focus:outline-none sm:w-48"
            />
          </div>
          <button
            type="button"
            onClick={ouvrirCreation}
            className="inline-flex min-h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#183b32] px-3.5 text-xs font-semibold text-[#f7f5ef] whitespace-nowrap hover:bg-[#102820]"
          >
            <Plus className="h-3.5 w-3.5 text-[#c5a46d]" aria-hidden="true" />
            <span>Ajouter un service</span>
          </button>
        </div>
      </div>

      <ModaleBackoffice
        ouvert={formulaireOuvert}
        titre={editionId ? 'Modifier le service' : 'Nouvelle prestation'}
        sousTitre="Les prestations mises à jour s'affichent immédiatement sur la page Expertises."
        surFermer={() => definirFormulaireOuvert(false)}
        largeur="xl"
      >
        <form onSubmit={soumettre}>
          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div>
              <label className="block font-medium text-[#17231f]">Code *</label>
              <input
                type="text"
                required
                value={codeReference}
                onChange={(e) => definirCodeReference(e.target.value)}
                className="chiffres-tabulaires mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Pôle *</label>
              <select
                value={pole}
                onChange={(e) => definirPole(e.target.value as IdentifiantPole)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] bg-white px-3 py-1.5"
              >
                <option value="securite">Pôle Sécurité</option>
                <option value="immobilier">Pôle Immobilier</option>
                <option value="distribution">Pôle Distribution</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Catégorie</label>
              <input
                type="text"
                value={categorie}
                onChange={(e) => definirCategorie(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-medium text-[#17231f]">
                Titre de la prestation *
              </label>
              <input
                type="text"
                required
                value={titre}
                onChange={(e) => definirTitre(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">
                Tarif indicatif (FCFA)
              </label>
              <input
                type="number"
                min={0}
                step={10000}
                value={tarifIndicatifXof}
                onChange={(e) => definirTarifIndicatifXof(Number(e.target.value))}
                className="chiffres-tabulaires mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Unité tarifaire</label>
              <input
                type="text"
                value={uniteTarif}
                onChange={(e) => definirUniteTarif(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">
                Délai de déploiement
              </label>
              <input
                type="text"
                value={delaiDeploiement}
                onChange={(e) => definirDelaiDeploiement(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-[#17231f]">Visuel</label>
              <select
                value={image}
                onChange={(e) => definirImage(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] bg-white px-3 py-1.5"
              >
                {IMAGES_PRESETS.map((img) => (
                  <option key={img.url} value={img.url}>
                    {img.libelle}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block font-medium text-[#17231f]">Résumé</label>
              <input
                type="text"
                value={resume}
                onChange={(e) => definirResume(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-sm border border-[#e8e8e2] px-3 py-1.5"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-medium text-[#17231f]">
                Description complète
              </label>
              <textarea
                rows={3}
                value={descriptionComplete}
                onChange={(e) => definirDescriptionComplete(e.target.value)}
                className="mt-1 w-full rounded-sm border border-[#e8e8e2] px-3 py-2"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2 border-t border-[#e8e8e2] pt-3">
            <button
              type="button"
              onClick={() => definirFormulaireOuvert(false)}
              className="min-h-[34px] cursor-pointer rounded-sm border border-[#e8e8e2] px-4 text-xs font-medium text-[#69736e]"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[34px] cursor-pointer rounded-sm bg-[#183b32] px-5 text-xs font-semibold text-white hover:bg-[#102820]"
            >
              {editionId ? 'Mettre à jour' : 'Créer le service'}
            </button>
          </div>
        </form>
      </ModaleBackoffice>

      <div className="overflow-hidden rounded-sm border border-[#e8e8e2] bg-white">
        <div className="max-h-[420px] overflow-x-auto overflow-y-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[#fbfbf9] shadow-[0_1px_0_0_#e8e8e2]">
              <tr className="text-[#69736e]">
                <th className="px-3.5 py-2.5 font-medium">Code</th>
                <th className="px-3.5 py-2.5 font-medium">Prestation</th>
                <th className="px-3.5 py-2.5 font-medium">Pôle · Déploiement</th>
                <th className="px-3.5 py-2.5 text-right font-medium">
                  Base indicative
                </th>
                <th className="px-3.5 py-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8e8e2]/80">
              {servicesPage.map((s) => (
                <tr key={s.id} className="hover:bg-[#fbfbf9]">
                  <td className="chiffres-tabulaires px-3.5 py-2.5 font-semibold text-[#17231f]">
                    {s.codeReference}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <p className="font-semibold text-[#17231f]">{s.titre}</p>
                    <p className="text-[11px] text-[#69736e]">{s.categorie}</p>
                  </td>
                  <td className="px-3.5 py-2.5 capitalize text-[#69736e]">
                    {s.pole} · {s.delaiDeploiement}
                  </td>
                  <td className="chiffres-tabulaires px-3.5 py-2.5 text-right font-semibold text-[#9a7b45]">
                    {formaterMontant(s.tarifIndicatifXof, devise)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right">
                    <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => ouvrirEdition(s)}
                        className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#183b32]/30 bg-[#fbfbf9] px-2.5 text-[11px] font-semibold text-[#183b32] hover:bg-[#183b32] hover:text-white"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Modifier</span>
                      </button>
                      {confirmationSuppr === s.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              surSupprimer(s.id);
                              definirConfirmationSuppr(null);
                            }}
                            className="min-h-[28px] cursor-pointer rounded-sm bg-[#DC2626] px-2.5 text-[11px] font-semibold text-white"
                          >
                            Confirmer
                          </button>
                          <button
                            type="button"
                            onClick={() => definirConfirmationSuppr(null)}
                            className="min-h-[28px] cursor-pointer rounded-sm border border-[#e8e8e2] px-2 text-[11px] text-[#69736e]"
                          >
                            Non
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => definirConfirmationSuppr(s.id)}
                          className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-sm border border-[#DC2626]/25 bg-white px-2.5 text-[11px] font-medium text-[#DC2626] hover:bg-[#DC2626] hover:text-white"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Supprimer</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {servicesPage.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-xs text-[#69736e]"
                  >
                    Aucun service pour ce filtre.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <PaginationBackoffice
          pageCourante={pageEffective}
          totalElements={servicesFiltres.length}
          elementsParPage={taillePage}
          surChangerPage={definirPage}
          surChangerTaillePage={definirTaillePage}
        />
      </div>
    </div>
  );
}

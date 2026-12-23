import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, MapPin, MessageCircle } from 'lucide-react';
import { animerEntreeSectionGsap } from '../animations/moteurAnimations';
import { formaterMontant, IMAGES_PROMO_VILLAS } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import { ajouterReservationVilla } from '../magasin/trancheBackoffice';
import {
  naviguerVers,
  revenirPagePrecedente,
} from '../magasin/trancheNavigation';
import { CarteAnimeeGsap } from '../composants/CarteAnimeeGsap';
import { ImageResiliente } from '../composants/ImageResiliente';
import { PlansVillaDuplexSvg } from '../composants/PlansVillaDuplexSvg';
import { extraireMessageErreurApi } from '../services/clientApi';
import { serviceKodan } from '../services/serviceKodan';
import { construireMessageVisiteVilla, ouvrirWhatsApp } from '../services/whatsapp';

/**
 * Page dédiée au programme immobilier neuf :
 * Résidence KODAN I — 12 Villas Duplex d'Exception à Bingerville (Village Anan).
 */
export function PagePromoVillas() {
  const dispatch = utiliserDispatchKodan();
  const utilisateur = utiliserSelecteurKodan(
    (e) => e.authentification.utilisateur
  );
  const lotsVillas = utiliserSelecteurKodan((e) => e.backoffice.lotsVillas);
  const programme = utiliserSelecteurKodan(
    (e) => e.backoffice.contenuEditorial?.programme12Villas ?? null
  );
  const devise = utiliserSelecteurKodan((e) => e.panier.devise);

  const [vueArchitecture, definirVueArchitecture] = useState<'facade' | 'plans'>(
    'facade'
  );
  const [lotChoisi, definirLotChoisi] = useState<string>(
    lotsVillas[0]?.id ?? ''
  );

  useEffect(() => {
    if (!lotChoisi && lotsVillas.length > 0) {
      definirLotChoisi(lotsVillas[0].id);
    }
  }, [lotChoisi, lotsVillas]);
  const [objectif, definirObjectif] = useState<string>('Résidence familiale');
  const [nomComplet, definirNomComplet] = useState(
    utilisateur?.nomComplet ?? ''
  );
  const [email, definirEmail] = useState(utilisateur?.email ?? '');
  const [telephone, definirTelephone] = useState(utilisateur?.telephone ?? '');
  const [message, definirMessage] = useState('');
  const [erreur, definirErreur] = useState('');
  const [referenceConfirmee, definirReferenceConfirmee] = useState<string | null>(
    null
  );

  const chiffresRef = useRef<HTMLElement>(null);
  const strategiesRef = useRef<HTMLElement>(null);
  const formulaireRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx1 = animerEntreeSectionGsap(chiffresRef.current, '[data-villa-bloc]');
    const ctx2 = animerEntreeSectionGsap(
      strategiesRef.current,
      '[data-villa-strategie]'
    );
    return () => {
      ctx1?.revert();
      ctx2?.revert();
    };
  }, []);

  const allerFormulaire = () => {
    formulaireRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const soumettreDemandeVisite = async (ev: FormEvent) => {
    ev.preventDefault();
    definirErreur('');
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nomComplet.trim() || !telephone.trim()) {
      definirErreur('Veuillez renseigner votre nom complet et votre numéro de téléphone.');
      return;
    }
    if (!regexEmail.test(email.trim())) {
      definirErreur('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    const lotObj = lotsVillas.find((l) => l.id === lotChoisi);
    try {
      const reservation = await serviceKodan.soumettreReservationVilla({
        lotId: lotChoisi || lotsVillas[0]?.id || 'lot-standard',
        lotNom: lotObj?.nom ?? lotChoisi,
        objectif,
        nomComplet: nomComplet.trim(),
        telephone: telephone.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      dispatch(ajouterReservationVilla(reservation));
      definirReferenceConfirmee(reservation.reference);
    } catch (err) {
      definirErreur(
        extraireMessageErreurApi(
          err,
          'Impossible d’enregistrer votre demande de visite. Veuillez réessayer.'
        )
      );
    }
  };

  if (!programme) {
    return (
      <div className="min-h-[60vh] bg-[#f7f5ef] py-20 text-center text-sm text-[#69736e]">
        Chargement du programme 12 Villas Duplex...
      </div>
    );
  }

  return (
    <div className="bg-[#f7f5ef]">
      {/* 1. Hero architectural split (Slide 1) */}
      <section className="trame-ingenierie-sombre bg-[#102820] text-[#f7f5ef]">
        <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
            <button
              type="button"
              onClick={() => dispatch(revenirPagePrecedente())}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-medium text-slate-200 transition-colors hover:text-[#c5a46d]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Retour</span>
            </button>

            <span className="chiffres-tabulaires text-xs text-[#c5a46d]">
              {programme.code} · {programme.localisation}
            </span>
          </div>

          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-medium text-[#c5a46d]">
                  {programme.surtitre}
                </p>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#f7f5ef] sm:text-4xl lg:text-5xl">
                  12 Villas Duplex d’Exception
                </h1>
                <p className="mt-3 flex items-center gap-2 text-sm font-medium text-[#c5a46d]">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{programme.district}</span>
                </p>
                <p className="mt-5 text-sm leading-relaxed text-[#e6e9e5] sm:text-base tracking-[0.01em]">
                  {programme.accroche}
                </p>
              </div>

              <div className="mt-8 space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={allerFormulaire}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#c5a46d] px-6 py-3 text-sm font-semibold text-[#102820] transition-colors hover:bg-[#f7f5ef] sm:w-auto sm:whitespace-nowrap"
                  >
                    <span>Réserver une visite privée</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(naviguerVers('devis'))}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-md border border-[#c5a46d]/35 bg-[#183b32]/70 px-5 py-3 text-sm font-medium text-[#f7f5ef] transition-colors hover:bg-[#f7f5ef] hover:text-[#102820] sm:w-auto sm:whitespace-nowrap"
                  >
                    Simuler un financement / devis
                  </button>
                </div>

                <p className="border-t border-white/10 pt-4 text-xs text-[#9CA39E]">
                  12 villas seulement · Domaine privé & sécurisé 24/7 par KODAN
                </p>
              </div>
            </div>

            <div className="relative min-h-[280px] overflow-hidden rounded-sm border border-[#c5a46d]/20 sm:min-h-[380px] lg:col-span-6">
              <ImageResiliente
                src={IMAGES_PROMO_VILLAS.facade}
                alt="Perspective extérieure — Résidence KODAN I 12 Villas Duplex à Bingerville"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Le programme en chiffres & 4 Piliers (Slides 2 & 4) */}
      <section ref={chiffresRef} className="bg-[#fbfbf9] py-14 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#9a7b45]">
              01. Le projet en chiffres
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#17231f] sm:text-4xl">
              Une nouvelle adresse de valeur à taille humaine
            </h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Carte signature vert émeraude : 12 Villas Duplex */}
            <div
              data-villa-bloc
              className="flex flex-col justify-between rounded-sm bg-[#183b32] p-7 text-[#f7f5ef] sm:p-9 lg:col-span-4"
            >
              <div>
                <p className="text-xs font-medium text-[#c5a46d]">
                  Exclusivité résidentielle
                </p>
                <p className="chiffres-tabulaires mt-4 text-6xl font-semibold text-[#f7f5ef] sm:text-7xl">
                  {programme.chiffres.unites}
                </p>
                <p className="mt-2 text-base font-semibold text-[#c5a46d]">
                  Villas Duplex Contemporaines
                </p>
              </div>
              <p className="mt-6 border-t border-white/15 pt-4 text-sm leading-relaxed text-[#d0d9d3]">
                {programme.chiffres.unitesDetail}
              </p>
            </div>

            {/* 3 cartes de surfaces */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-8">
              {[
                {
                  valeur: programme.chiffres.superficieTotale,
                  titre: 'Superficie totale du projet',
                  detail: programme.chiffres.superficieTotaleDetail,
                },
                {
                  valeur: programme.chiffres.parcelles,
                  titre: 'Surfaces des parcelles',
                  detail: programme.chiffres.parcellesDetail,
                },
                {
                  valeur: programme.chiffres.surfaceUtile,
                  titre: 'Surface utile moyenne par villa',
                  detail: programme.chiffres.surfaceUtileDetail,
                },
              ].map((metrique) => (
                <div
                  key={metrique.titre}
                  data-villa-bloc
                  className="flex flex-col justify-between gap-2 rounded-sm border border-[#e8e8e2]/55 bg-white p-5 sm:flex-row sm:items-center sm:p-6"
                >
                  <p className="chiffres-tabulaires text-2xl font-semibold text-[#183b32] sm:w-56 sm:shrink-0 sm:text-3xl">
                    {metrique.valeur}
                  </p>
                  <div className="flex-1 sm:border-l sm:border-[#e8e8e2] sm:pl-6">
                    <p className="text-sm font-semibold text-[#17231f]">
                      {metrique.titre}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#69736e]">
                      {metrique.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4 Atouts résidentiels */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {programme.piliers.map((pilier) => (
              <CarteAnimeeGsap
                key={pilier.numero}
                attributAnimation="data-villa-bloc"
                className="rounded-sm border border-[#e8e8e2]/50 bg-white p-5 sm:p-6"
              >
                <p className="chiffres-tabulaires text-xs font-semibold text-[#9a7b45]">
                  {pilier.numero}
                </p>
                <h3 className="mt-2 text-base font-semibold text-[#17231f]">
                  {pilier.titre}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#69736e]">
                  {pilier.description}
                </p>
              </CarteAnimeeGsap>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Emplacement connecté Bingerville–Anan avec carte architecturale SVG haute définition (Slide 3) */}
      <section className="trame-ingenierie-sombre border-y border-[#c5a46d]/20 bg-[#102820] py-14 text-[#f7f5ef] sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#c5a46d]">
              02. L’emplacement stratégique
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#f7f5ef] sm:text-4xl">
              Bingerville–Anan : une adresse connectée à son environnement
            </h2>
          </div>

          <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-12">
            {/* Carte vectorielle schématique ultra-nette inspirée du dossier */}
            <div className="overflow-hidden rounded-sm border border-[#c5a46d]/20 bg-[#102820] p-4 sm:p-6 lg:col-span-7">
              <svg
                viewBox="0 0 680 380"
                role="img"
                aria-label="Carte de repérage schématique reliant Cocody, Abatta, Bingerville Centre et Village Anan au bord de la Lagune Ébrié"
                className="h-auto w-full"
              >
                {/* Zone territoriale Bingerville */}
                <polygon
                  points="55,95 160,38 390,34 595,88 635,165 565,220 390,248 165,205 55,155"
                  fill="#1f4a3f"
                  stroke="#c5a46d"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
                {/* Lagune Ébrié */}
                <polygon
                  points="20,222 250,262 560,295 660,335 635,368 420,345 145,295 40,262"
                  fill="#0A2018"
                  stroke="#c5a46d"
                  strokeOpacity="0.18"
                  strokeWidth="1"
                />
                {/* Axes routiers principaux */}
                <path
                  d="M 140 105 Q 290 135 450 162 L 535 205"
                  fill="none"
                  stroke="#c5a46d"
                  strokeWidth="2.2"
                />
                <path
                  d="M 305 88 L 472 216"
                  fill="none"
                  stroke="#c5a46d"
                  strokeOpacity="0.65"
                  strokeWidth="1.5"
                />
                <path
                  d="M 200 180 Q 345 160 548 188"
                  fill="none"
                  stroke="#c5a46d"
                  strokeOpacity="0.5"
                  strokeWidth="1.4"
                />

                {/* Nord */}
                <g transform="translate(612, 42)">
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill="#f7f5ef"
                    fontSize="11"
                    fontWeight="600"
                  >
                    N
                  </text>
                  <line
                    x1="0"
                    y1="8"
                    x2="0"
                    y2="34"
                    stroke="#f7f5ef"
                    strokeWidth="1.4"
                  />
                  <polygon points="0,6 -4,14 4,14" fill="#c5a46d" />
                </g>

                {/* Repères urbains */}
                <circle cx="192" cy="96" r="4" fill="#f7f5ef" />
                <text x="150" y="92" fill="#D4D8D2" fontSize="11" fontWeight="600">
                  COCODY
                </text>

                <circle cx="110" cy="154" r="4" fill="#f7f5ef" />
                <text x="48" y="148" fill="#D4D8D2" fontSize="11" fontWeight="600">
                  ABIDJAN
                </text>

                <circle cx="292" cy="134" r="4.5" fill="#f7f5ef" />
                <text x="306" y="128" fill="#D4D8D2" fontSize="11" fontWeight="600">
                  ABATTA
                </text>

                <circle cx="462" cy="164" r="4.5" fill="#f7f5ef" />
                <text x="476" y="154" fill="#f7f5ef" fontSize="11" fontWeight="600">
                  BINGERVILLE
                </text>
                <text x="476" y="168" fill="#d0d9d3" fontSize="10">
                  CENTRE
                </text>

                {/* Point clé : Village Anan — Résidence KODAN I */}
                <circle
                  cx="536"
                  cy="205"
                  r="14"
                  fill="#c5a46d"
                  fillOpacity="0.22"
                />
                <circle
                  cx="536"
                  cy="205"
                  r="7"
                  fill="#102820"
                  stroke="#c5a46d"
                  strokeWidth="3"
                />
                <text
                  x="556"
                  y="204"
                  fill="#c5a46d"
                  fontSize="12"
                  fontWeight="700"
                >
                  VILLAGE ANAN
                </text>
                <text x="556" y="219" fill="#f7f5ef" fontSize="10">
                  12 Villas Duplex KODAN
                </text>

                {/* Légende Lagune */}
                <text
                  x="335"
                  y="314"
                  textAnchor="middle"
                  fill="#d0d9d3"
                  fillOpacity="0.8"
                  fontSize="12"
                  letterSpacing="4"
                >
                  LAGUNE ÉBRIÉ
                </text>
              </svg>
              <p className="mt-3 text-center text-[11px] text-[#9CA39E]">
                Carte de repérage schématique · Non contractuelle · Secteur Bingerville – Village Anan
              </p>
            </div>

            {/* Détails d'accessibilité */}
            <div className="flex flex-col justify-between rounded-sm border border-white/10 bg-[#183b32]/60 p-6 sm:p-8 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold text-[#c5a46d]">
                  {programme.localisation}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-[#f7f5ef]">
                  {programme.district}
                </h3>

                <div className="mt-6 border-y border-white/15 py-5">
                  <p className="chiffres-tabulaires text-4xl font-semibold text-[#c5a46d]">
                    {programme.chiffres.tempsAcces}
                  </p>
                  <p className="mt-1 text-sm text-[#E7E5DE]">
                    {programme.chiffres.tempsAccesDetail}
                  </p>
                </div>

                <ul className="mt-6 space-y-3 text-sm text-[#e6e9e5]">
                  <li className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                      aria-hidden="true"
                    />
                    <span>Environnement résidentiel calme à proximité de la Lagune Ébrié</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                      aria-hidden="true"
                    />
                    <span>Connexion fluide vers Cocody, Abatta et le plateau urbain d’Abidjan</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                      aria-hidden="true"
                    />
                    <span>Secteur en transition rapide vers un pôle résidentiel recherché</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={allerFormulaire}
                className="mt-7 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#c5a46d] px-5 py-3 text-xs font-semibold text-[#102820] transition-colors hover:bg-[#f7f5ef]"
              >
                <span>Planifier une visite sur site</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Architecture & Plans de distribution RDC / Étage (Slides 5 & 6) */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#9a7b45]">
                03. Architecture & volumes intérieurs
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#17231f] sm:text-4xl">
                L’élégance comme standard, des plans pensés pour la vie familiale
              </h2>
            </div>

            <div className="inline-grid grid-cols-2 rounded-md border border-[#e8e8e2] bg-[#f7f5ef] p-1 sm:inline-flex">
              <button
                type="button"
                onClick={() => definirVueArchitecture('facade')}
                className={`min-h-[40px] cursor-pointer rounded px-4 py-2 text-xs font-semibold transition-colors sm:min-h-0 ${
                  vueArchitecture === 'facade'
                    ? 'bg-[#183b32] text-[#f7f5ef]'
                    : 'text-[#69736e] hover:text-[#17231f]'
                }`}
              >
                Façade & matériaux
              </button>
              <button
                type="button"
                onClick={() => definirVueArchitecture('plans')}
                className={`min-h-[40px] cursor-pointer rounded px-4 py-2 text-xs font-semibold transition-colors sm:min-h-0 ${
                  vueArchitecture === 'plans'
                    ? 'bg-[#183b32] text-[#f7f5ef]'
                    : 'text-[#69736e] hover:text-[#17231f]'
                }`}
              >
                Plans RDC & Étage
              </button>
            </div>
          </div>

          <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-12">
            <div className="overflow-hidden rounded-sm border border-[#e8e8e2]/55 bg-[#fbfbf9] lg:col-span-7">
              {vueArchitecture === 'facade' ? (
                <ImageResiliente
                  src={IMAGES_PROMO_VILLAS.facade}
                  alt="Écriture architecturale contemporaine des Villas Duplex KODAN"
                  className="h-full min-h-[280px] w-full object-cover sm:min-h-[420px]"
                />
              ) : (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-white p-4 sm:min-h-[420px] sm:p-6">
                  <PlansVillaDuplexSvg />
                  <p className="mt-4 text-center text-xs text-[#69736e]">
                    Séparation claire entre les espaces de réception au rez-de-chaussée et l’espace nuit à l’étage.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between rounded-sm border border-[#e8e8e2]/55 bg-[#fbfbf9] p-6 sm:p-8 lg:col-span-5">
              <div>
                <h3 className="text-xl font-semibold text-[#17231f]">
                  Confort, intimité et ouverture
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#69736e]">
                  Chaque villa distingue nettement les pièces de vie conviviales au rez-de-chaussée et l’espace nuit autonome à l’étage.
                </p>

                <ul className="mt-6 space-y-3 border-t border-[#e8e8e2] pt-5 text-sm text-[#17231f]">
                  {programme.distribution.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#9a7b45]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-[#e8e8e2] pt-5">
                <p className="text-xs font-semibold text-[#9a7b45]">
                  Signature des matériaux
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                  {programme.materiaux.map((mat) => (
                    <div
                      key={mat.numero}
                      className="rounded-sm border border-[#e8e8e2]/55 bg-white px-3 py-2"
                    >
                      <span className="chiffres-tabulaires font-semibold text-[#9a7b45]">
                        {mat.numero}
                      </span>{' '}
                      <span className="text-[#17231f]">{mat.libelle}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Stratégies patrimoniales & 5 Raisons de choisir cette adresse (Slides 7 & 9) */}
      <section ref={strategiesRef} className="bg-[#f7f5ef] py-14 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#9a7b45]">
              04. Vision patrimoniale
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#17231f] sm:text-4xl">
              Un actif immobilier adaptable à vos objectifs
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {programme.strategiesPatrimoniales.map((strat) => (
              <CarteAnimeeGsap
                key={strat.numero}
                attributAnimation="data-villa-strategie"
                className="flex flex-col justify-between rounded-sm border border-[#e8e8e2]/55 bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="chiffres-tabulaires font-semibold text-[#9a7b45]">
                      {strat.numero}
                    </span>
                    <span className="text-[#69736e]">{strat.horizon}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-[#17231f]">
                    {strat.titre}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#69736e]">
                    {strat.description}
                  </p>
                </div>
              </CarteAnimeeGsap>
            ))}
          </div>

          {/* Panneau signature Vert Émeraude : 5 Raisons (Slide 9) */}
          <div className="mt-10 rounded-sm bg-[#183b32] p-6 text-[#f7f5ef] sm:p-10">
            <p className="text-xs font-medium text-[#c5a46d]">
              La proposition KODAN Immobilier
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-[#f7f5ef] sm:text-3xl">
              Cinq raisons de considérer cette adresse
            </h3>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {programme.cinqRaisons.map((raison) => (
                <div
                  key={raison.numero}
                  className="rounded-sm border border-[#c5a46d]/20 bg-[#102820]/90 p-5"
                >
                  <p className="chiffres-tabulaires text-xs font-semibold text-[#c5a46d]">
                    {raison.numero}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#f7f5ef]">
                    {raison.titre}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#d0d9d3]">
                    {raison.detail}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-7 border-t border-white/15 pt-5 text-center text-sm font-medium text-[#c5a46d]">
              Une adresse rare. Une architecture contemporaine. Une logique de patrimoine.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Disponibilité des lots & Réservation de visite privée (Slide 10) */}
      <section
        ref={formulaireRef}
        className="border-t border-[#e8e8e2] bg-white py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Sélection de lot */}
            <div className="space-y-6 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold text-[#9a7b45]">
                  05. Dossier d’acquisition & visite
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#17231f] sm:text-3xl">
                  Rejoignez les propriétaires de la Résidence KODAN I
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#69736e]">
                  Sélectionnez la typologie de parcelle qui vous intéresse pour recevoir la grille tarifaire officielle, les plans côtés et convenir d’une visite privée à Bingerville — Village Anan.
                </p>
              </div>

              <div className="space-y-3">
                {lotsVillas.map((lot) => {
                  const actif = lotChoisi === lot.id;
                  return (
                    <button
                      key={lot.id}
                      type="button"
                      onClick={() => definirLotChoisi(lot.id)}
                      className={`w-full cursor-pointer rounded-sm border p-4 text-left transition-colors ${
                        actif
                          ? 'border-[#183b32] bg-[#183b32] text-[#f7f5ef]'
                          : 'border-[#e8e8e2]/70 bg-[#fbfbf9] text-[#17231f] hover:border-[#183b32]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{lot.nom}</span>
                        <span
                          className={`chiffres-tabulaires text-xs font-semibold ${
                            actif ? 'text-[#c5a46d]' : 'text-[#9a7b45]'
                          }`}
                        >
                          {lot.parcelle} · {formaterMontant(lot.prixIndicatifXof, devise)}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-xs ${
                          actif ? 'text-[#d0d9d3]' : 'text-[#69736e]'
                        }`}
                      >
                        Surface utile {lot.surfaceUtile} · {lot.atout} ·{' '}
                        {lot.lotsDisponibles}/{lot.lotsTotaux} lots disponibles
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Formulaire de contact promotion immobilière */}
            <form
              onSubmit={soumettreDemandeVisite}
              className="rounded-sm border border-[#e8e8e2]/55 bg-[#fbfbf9] p-5 sm:p-8 lg:col-span-7"
            >
              <h3 className="text-lg font-semibold text-[#17231f]">
                Demander le dossier complet ou réserver une visite
              </h3>

              {erreur && (
                <div
                  role="alert"
                  className="mt-4 rounded-sm border border-[#9a7b45]/30 bg-white p-3 text-xs font-medium text-[#9a7b45]"
                >
                  {erreur}
                </div>
              )}

              {referenceConfirmee && (
                <div
                  role="status"
                  className="mt-4 rounded-sm border border-[#183b32]/25 bg-white p-4"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#183b32]">
                    <Check className="h-4 w-4 text-[#9a7b45]" aria-hidden="true" />
                    <span>
                      Demande enregistrée · Réf.{' '}
                      <span className="chiffres-tabulaires">
                        {referenceConfirmee}
                      </span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#69736e]">
                    Un conseiller KODAN Immobilier vous transmettra la brochure complète et vous contactera sous 24 heures ouvrées pour organiser votre visite à Bingerville — Village Anan.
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
                    value={nomComplet}
                    onChange={(e) => definirNomComplet(e.target.value)}
                    placeholder="Kouassi Jean-Marc"
                    className="mt-1 min-h-[44px] w-full rounded-md border border-[#e8e8e2] bg-white px-3 py-2 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17231f]">
                    Téléphone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={telephone}
                    onChange={(e) => definirTelephone(e.target.value)}
                    placeholder="+225 / +228 ..."
                    className="mt-1 min-h-[44px] w-full rounded-md border border-[#e8e8e2] bg-white px-3 py-2 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17231f]">
                    Adresse e-mail *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => definirEmail(e.target.value)}
                    placeholder="contact@exemple.com"
                    className="mt-1 min-h-[44px] w-full rounded-md border border-[#e8e8e2] bg-white px-3 py-2 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17231f]">
                    Objectif d’acquisition
                  </label>
                  <select
                    value={objectif}
                    onChange={(e) => definirObjectif(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-md border border-[#e8e8e2] bg-white px-3 py-2 text-sm text-[#17231f] focus:border-[#183b32] focus:outline-none"
                  >
                    <option value="Résidence familiale">Résidence familiale</option>
                    <option value="Location résidentielle">Location résidentielle</option>
                    <option value="Conservation / Revente">Conservation / Revente</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-medium text-[#17231f]">
                  Disponibilités pour visite ou précisions souhaitées
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => definirMessage(e.target.value)}
                  placeholder="Exemple : souhait d'une visite en fin de semaine et réception des modalités d'échelonnement..."
                  className="mt-1 w-full rounded-md border border-[#e8e8e2] bg-white px-3 py-2.5 text-sm text-[#17231f] placeholder:text-[#69736e]/70 focus:border-[#183b32] focus:outline-none"
                />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#183b32] px-5 py-3 text-sm font-semibold text-[#f7f5ef] transition-colors hover:bg-[#102820]"
                >
                  <span>Recevoir le dossier & planifier une visite</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const lotSelectionne =
                      programme.lotsTypes.find((l) => l.id === lotChoisi)
                        ?.nom ?? lotChoisi;
                    ouvrirWhatsApp(
                      construireMessageVisiteVilla({
                        lot: lotSelectionne,
                        objectif,
                        nomComplet,
                        telephone,
                        email,
                        message,
                      })
                    );
                  }}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#c5a46d] px-5 py-3 text-sm font-semibold text-[#17231f] transition-colors hover:bg-[#e1c28c]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Envoyer via WhatsApp</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

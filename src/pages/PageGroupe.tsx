import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { animerEntreeSectionGsap } from '../animations/moteurAnimations';
import {
  IMAGES_KODAN,
  LOGO_KODAN,
  TEMOIGNAGES_KODAN,
} from '../donnees/donneesKodan';
import { utiliserDispatchKodan } from '../magasin/crochets';
import { naviguerVers } from '../magasin/trancheNavigation';
import { CarteAnimeeGsap } from '../composants/CarteAnimeeGsap';
import { ImageResiliente } from '../composants/ImageResiliente';

const PRINCIPES_INGENIERIE = [
  {
    numero: '01',
    titre: 'Méthode & audits systématiques',
    texte:
      'Chaque mission KODAN débute par un relevé technique terrain, une matrice des risques documentée et des engagements mesurables.',
  },
  {
    numero: '02',
    titre: 'Équipes certifiées & discipline terrain',
    texte:
      'Nos agents de sécurité, équipages maritimes, conducteurs de travaux et logisticiens suivent une formation continue vérifiée.',
  },
  {
    numero: '03',
    titre: 'Synergie multi-pôles intégrée',
    texte:
      'Un seul interlocuteur capable de construire un site immobilier, de le sécuriser électroniquement et d’assurer ses flux logistiques.',
  },
  {
    numero: '04',
    titre: 'Traçabilité & astreinte 24/7',
    texte:
      'Rapports horodatés, supervision continue et intervention rapide coordonnée depuis notre centre opérationnel.',
  },
];

export function PageGroupe() {
  const dispatch = utiliserDispatchKodan();
  const principesRef = useRef<HTMLElement>(null);
  const temoignagesRef = useRef<HTMLElement>(null);

  const [nom, definirNom] = useState('');
  const [email, definirEmail] = useState('');
  const [sujet, definirSujet] = useState('Sécurité & Intervention');
  const [message, definirMessage] = useState('');
  const [erreur, definirErreur] = useState('');
  const [envoye, definirEnvoye] = useState(false);

  useEffect(() => {
    const ctx1 = animerEntreeSectionGsap(principesRef.current, '[data-principe]');
    const ctx2 = animerEntreeSectionGsap(
      temoignagesRef.current,
      '[data-temoignage]'
    );
    return () => {
      ctx1?.revert();
      ctx2?.revert();
    };
  }, []);

  const envoyerMessage = (ev: FormEvent) => {
    ev.preventDefault();
    definirErreur('');
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!nom.trim() || !message.trim()) {
      definirErreur('Veuillez compléter votre nom et votre message.');
      return;
    }
    if (!regexEmail.test(email.trim())) {
      definirErreur('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    definirEnvoye(true);
    definirNom('');
    definirEmail('');
    definirMessage('');
  };

  return (
    <div className="bg-[#F4F1EA]">
      {/* En-tête institutionnel */}
      <section className="trame-ingenierie-sombre bg-[#111513] py-10 text-white sm:py-16">
        <div className="mx-auto grid max-w-[1320px] items-stretch gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-medium text-[#C5A059]">
              À propos de KODAN — Groupe d’Intervention
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Les professionnels de la sécurité, de l’intervention et de l’ingénierie opérationnelle.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:mt-5 sm:text-base tracking-[0.01em]">
              KODAN fédère des experts terrain autour de trois pôles structurants — Sécurité, Immobilier et Distribution — pour accompagner les entreprises, institutions et investisseurs avec une exigence d’ingénieur.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
              <button
                type="button"
                onClick={() => {
                  dispatch(naviguerVers('devis'));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C5A059] px-5 py-3 text-sm font-semibold text-[#141715] transition-colors hover:bg-white sm:w-auto"
              >
                <span>Démarrer un projet avec KODAN</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative h-56 overflow-hidden rounded-sm border border-white/10 sm:h-72 lg:col-span-5 lg:h-full">
            <ImageResiliente
              src={IMAGES_KODAN.heroSecurite}
              alt="Centre opérationnel KODAN"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Principes d'ingénierie — Panneau signature Vert Émeraude Profond */}
      <section
        ref={principesRef}
        className="border-y border-[#C5A059]/25 bg-[#123A2D] py-14 text-[#F4F1EA] sm:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#C5A059]">
              Méthodologie KODAN
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F4F1EA] sm:text-3xl">
              Une organisation conçue pour la fiabilité en conditions réelles
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PRINCIPES_INGENIERIE.map((p) => (
              <CarteAnimeeGsap
                key={p.numero}
                attributAnimation="data-principe"
                className="rounded-sm border border-[#C5A059]/15 bg-[#0E2F24]/90 p-6"
              >
                <p className="chiffres-tabulaires text-xs font-semibold text-[#C5A059]">
                  {p.numero}
                </p>
                <h3 className="mt-3 text-lg font-semibold text-[#F4F1EA]">
                  {p.titre}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#CBD3CE]">
                  {p.texte}
                </p>
              </CarteAnimeeGsap>
            ))}
          </div>
        </div>
      </section>

      {/* Témoignages attribués */}
      <section ref={temoignagesRef} className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#96712E]">
              Retours clients vérifiés
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#141715] sm:text-3xl">
              Ils s’appuient sur KODAN au quotidien
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {TEMOIGNAGES_KODAN.map((tem) => (
              <CarteAnimeeGsap
                key={tem.id}
                attributAnimation="data-temoignage"
                className="flex flex-col justify-between rounded-sm border border-[#E2DBD0]/45 bg-white p-6"
              >
                <div>
                  <p className="text-sm leading-relaxed text-[#1E2421]">
                    « {tem.citation} »
                  </p>
                  <p className="mt-4 border-t border-[#E2DBD0] pt-4 text-xs font-semibold text-[#96712E]">
                    Impact : {tem.impact}
                  </p>
                </div>
                <footer className="mt-5 border-t border-[#E2DBD0] pt-4">
                  <p className="text-sm font-semibold text-[#141715]">
                    {tem.auteur}
                  </p>
                  <p className="text-xs text-[#5D635E]">
                    {tem.fonction} · {tem.organisation}
                  </p>
                </footer>
              </CarteAnimeeGsap>
            ))}
          </div>
        </div>
      </section>

      {/* Contact direct */}
      <section className="border-t border-[#E2DBD0] bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-5">
            <img
              src={LOGO_KODAN}
              alt="KODAN Groupe d'Intervention"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain"
            />
            <h2 className="text-2xl font-semibold tracking-tight text-[#141715] sm:text-3xl">
              Contacter la direction des opérations KODAN
            </h2>
            <p className="text-sm leading-relaxed text-[#5D635E]">
              Pour une demande institutionnelle, un partenariat commercial, une urgence d’intervention ou une visite de site technique, notre équipe répond directement.
            </p>
            <dl className="space-y-3 border-t border-[#E2DBD0] pt-5 text-sm">
              <div>
                <dt className="text-xs text-[#5D635E]">Permanence opérationnelle 24/7</dt>
                <dd className="chiffres-tabulaires font-semibold text-[#141715]">
                  +228 22 40 00 88
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5D635E]">Courriel direction</dt>
                <dd className="font-semibold text-[#141715]">
                  contact@kodan-groupe.com
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5D635E]">Siège & Centre d’Intervention</dt>
                <dd className="font-semibold text-[#141715]">
                  Quartier d’Affaires — Direction Générale KODAN
                </dd>
              </div>
            </dl>
          </div>

          <form
            onSubmit={envoyerMessage}
            className="rounded-sm border border-[#E2DBD0]/45 bg-[#F4F1EA] p-6 sm:p-8 lg:col-span-7"
          >
            <h3 className="text-lg font-semibold text-[#141715]">
              Envoyer un message direct
            </h3>

            {erreur && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-[#96712E]/30 bg-white p-3 text-xs font-medium text-[#96712E]"
              >
                {erreur}
              </div>
            )}

            {envoye && (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-md border border-[#123A2D]/20 bg-white p-3.5 text-xs font-medium text-[#141715]"
              >
                <Check className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                <span>
                  Votre message a bien été transmis à la direction KODAN. Réponse sous 24 heures ouvrées.
                </span>
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#141715]">
                  Nom complet *
                </label>
                <input
                  type="text"
                  required
                  value={nom}
                  onChange={(e) => definirNom(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2DBD0] bg-white px-3 py-2.5 text-sm text-[#141715] focus:border-[#123A2D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141715]">
                  E-mail professionnel *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => definirEmail(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2DBD0] bg-white px-3 py-2.5 text-sm text-[#141715] focus:border-[#123A2D] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-[#141715]">
                Pôle concerné
              </label>
              <select
                value={sujet}
                onChange={(e) => definirSujet(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E2DBD0] bg-white px-3 py-2.5 text-sm text-[#141715] focus:border-[#123A2D] focus:outline-none"
              >
                <option value="Sécurité & Intervention">Pôle Sécurité & Maritime</option>
                <option value="Immobilier & BTP">Pôle Immobilier & Construction</option>
                <option value="Distribution & Import-Export">
                  Pôle Distribution & Import-Export
                </option>
                <option value="Partenariat institutionnel">
                  Direction Générale & Partenariats
                </option>
              </select>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-[#141715]">
                Votre message *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => definirMessage(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E2DBD0] bg-white px-3 py-2.5 text-sm text-[#141715] focus:border-[#123A2D] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="mt-5 min-h-[46px] w-full cursor-pointer rounded-md bg-[#123A2D] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#111513] sm:w-auto"
            >
              Transmettre le message
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

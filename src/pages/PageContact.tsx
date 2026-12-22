import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { INFOS_CONTACT_KODAN, LOGO_KODAN } from '../donnees/donneesKodan';
import { utiliserDispatchKodan, utiliserSelecteurKodan } from '../magasin/crochets';
import { naviguerVers } from '../magasin/trancheNavigation';
import {
  construireLienWhatsApp,
  construireMessageContact,
  construireMessageDirect,
  ouvrirWhatsApp,
} from '../services/whatsapp';

const OPTIONS_BESOIN = [
  'Acheter un bien immobilier',
  'Louer un bien immobilier',
  'Vendre un bien immobilier',
  'Confier la gestion d’un bien',
  'Programme 12 Villas Duplex (Bingerville)',
  'Pôle Sécurité & Intervention',
  'Pôle Distribution & Import-Export',
  'Autre demande',
];

export function PageContact() {
  const dispatch = utiliserDispatchKodan();
  const utilisateur = utiliserSelecteurKodan(
    (e) => e.authentification.utilisateur
  );

  const [nom, definirNom] = useState('');
  const [telephone, definirTelephone] = useState('');
  const [email, definirEmail] = useState('');
  const [besoin, definirBesoin] = useState('');
  const [message, definirMessage] = useState('');
  const [erreur, definirErreur] = useState('');
  const [envoye, definirEnvoye] = useState(false);

  useEffect(() => {
    if (utilisateur) {
      definirNom((prev) => prev || utilisateur.nomComplet);
      definirTelephone((prev) => prev || utilisateur.telephone);
      definirEmail((prev) => prev || utilisateur.email);
    }
  }, [utilisateur]);

  const gererEnvoiWhatsApp = (ev: FormEvent) => {
    ev.preventDefault();
    definirErreur('');

    if (!nom.trim() || !telephone.trim()) {
      definirErreur(
        'Veuillez renseigner votre nom complet et votre numéro Téléphone / WhatsApp.'
      );
      return;
    }
    if (!besoin) {
      definirErreur('Veuillez sélectionner votre besoin.');
      return;
    }

    const texteWhatsApp = construireMessageContact({
      nom,
      telephone,
      email,
      besoin,
      message,
    });
    ouvrirWhatsApp(texteWhatsApp);
    definirEnvoye(true);
  };

  const lienDirectWhatsApp = construireLienWhatsApp(construireMessageDirect());

  return (
    <div className="bg-[#f7f5ef] text-[#17231f]">
      {/* En-tête éditorial inspiré du thème vert profond & or */}
      <section className="trame-ingenierie-sombre bg-[#102820] py-14 text-[#f7f5ef] sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e1c28c]">
              Contactez-nous · {INFOS_CONTACT_KODAN.pays}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Parlons de votre prochain projet.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#d0d9d3] sm:text-base">
              {INFOS_CONTACT_KODAN.accrocheContact}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={lienDirectWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-md bg-[#c5a46d] px-6 py-3 text-sm font-semibold text-[#17231f] transition-colors hover:bg-[#e1c28c]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Contacter directement via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => dispatch(naviguerVers('devis'))}
                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-md border border-white/30 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                <span>Simuler un devis</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bandeau de confiance (issu du thème de référence) */}
      <section className="border-b border-[#c5a46d]/25 bg-[#183b32] text-[#f7f5ef]">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 divide-y divide-white/15 px-4 py-4 text-center sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-8">
          {INFOS_CONTACT_KODAN.piliersConfiance.map((pilier) => (
            <div key={pilier.titre} className="px-4 py-4">
              <p className="text-lg font-semibold text-white">{pilier.titre}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#d0d9d3]">
                {pilier.sousTitre}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Corps de contact : Coordonnées + Formulaire WhatsApp */}
      <section className="bg-[#183b32] py-14 text-white sm:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:px-8">
          {/* Colonne gauche : Coordonnées & engagements */}
          <div className="space-y-8 lg:col-span-5">
            <div className="inline-block rounded-sm border border-[#c5a46d]/30 bg-[#fbfbf9] px-4 py-2.5">
              <img
                src={LOGO_KODAN}
                alt="KODAN Groupe d'Intervention"
                referrerPolicy="no-referrer"
                className="h-10 w-auto object-contain"
              />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e1c28c]">
                Une relation de confiance
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white sm:text-4xl">
                Un conseiller à votre écoute, en toute transparence.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#d0d9d3]">
                Notre priorité : comprendre vos attentes, vous conseiller avec
                honnêteté et vous accompagner à chaque étape de vos projets
                immobiliers, de sécurité ou de distribution en Côte d’Ivoire.
              </p>
            </div>

            {/* Engagements */}
            <ul className="space-y-3 border-t border-white/15 pt-6 text-sm text-[#e6e9e5]">
              {INFOS_CONTACT_KODAN.engagements.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <Check
                    className="h-4 w-4 shrink-0 text-[#c5a46d]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Coordonnées détaillées */}
            <div className="space-y-4 rounded-sm border border-[#c5a46d]/25 bg-[#102820] p-6 text-sm text-[#e6e9e5]">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#d0d9d3]">
                    Localisation
                  </p>
                  <p className="mt-0.5 font-medium text-white">
                    {INFOS_CONTACT_KODAN.localisation}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#d0d9d3]">
                    Téléphone / WhatsApp
                  </p>
                  <a
                    href={lienDirectWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chiffres-tabulaires mt-0.5 inline-block font-semibold text-[#e1c28c] hover:underline"
                  >
                    {INFOS_CONTACT_KODAN.telephoneAffiche}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#d0d9d3]">
                    Adresse e-mail
                  </p>
                  <a
                    href={`mailto:${INFOS_CONTACT_KODAN.email}`}
                    className="mt-0.5 inline-block font-medium text-white hover:text-[#e1c28c]"
                  >
                    {INFOS_CONTACT_KODAN.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a46d]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#d0d9d3]">
                    Disponibilité
                  </p>
                  <p className="mt-0.5 text-xs text-[#d0d9d3]">
                    {INFOS_CONTACT_KODAN.horaires}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Colonne droite : Formulaire d'envoi direct via WhatsApp */}
          <form
            onSubmit={gererEnvoiWhatsApp}
            className="rounded-sm border border-[#e8e8e2] bg-white p-6 text-[#17231f] shadow-xl sm:p-9 lg:col-span-7"
          >
            <h3 className="text-2xl font-semibold text-[#17231f]">
              Envoyez-nous un message
            </h3>
            <p className="mt-1.5 text-sm text-[#69736e]">
              Remplissez ce formulaire pour ouvrir WhatsApp avec votre demande
              déjà préremplie.
            </p>

            {erreur && (
              <div
                role="alert"
                className="mt-5 rounded-md border border-[#9a7b45]/35 bg-[#f7f5ef] p-3 text-xs font-medium text-[#9a7b45]"
              >
                {erreur}
              </div>
            )}

            {envoye && (
              <div
                role="status"
                className="mt-5 rounded-md border border-[#183b32]/25 bg-[#f7f5ef] p-4 text-xs text-[#17231f]"
              >
                <div className="flex items-center gap-2 font-semibold text-[#183b32]">
                  <Check className="h-4 w-4 text-[#9a7b45]" aria-hidden="true" />
                  <span>Votre message est prêt dans WhatsApp.</span>
                </div>
                <p className="mt-1 text-[#69736e]">
                  Si la fenêtre ne s’est pas ouverte automatiquement, cliquez de
                  nouveau sur le bouton ci-dessous.
                </p>
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="contact-nom"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#4e5a54]"
                >
                  Nom complet *
                </label>
                <input
                  id="contact-nom"
                  type="text"
                  required
                  value={nom}
                  onChange={(e) => definirNom(e.target.value)}
                  placeholder="Votre nom et prénom"
                  className="mt-1.5 min-h-[46px] w-full rounded-sm border border-[#e1e4df] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#c5a46d] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-telephone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4e5a54]"
                  >
                    Téléphone / WhatsApp *
                  </label>
                  <input
                    id="contact-telephone"
                    type="tel"
                    required
                    value={telephone}
                    onChange={(e) => definirTelephone(e.target.value)}
                    placeholder="+225 01 40 39 30 15"
                    className="mt-1.5 min-h-[46px] w-full rounded-sm border border-[#e1e4df] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#c5a46d] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4e5a54]"
                  >
                    Adresse e-mail
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => definirEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                    className="mt-1.5 min-h-[46px] w-full rounded-sm border border-[#e1e4df] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#c5a46d] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-besoin"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#4e5a54]"
                >
                  Votre besoin *
                </label>
                <select
                  id="contact-besoin"
                  required
                  value={besoin}
                  onChange={(e) => definirBesoin(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-sm border border-[#e1e4df] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#c5a46d] focus:outline-none"
                >
                  <option value="">Sélectionnez une option</option>
                  {OPTIONS_BESOIN.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#4e5a54]"
                >
                  Votre message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => definirMessage(e.target.value)}
                  placeholder="Décrivez brièvement votre projet..."
                  className="mt-1.5 w-full rounded-sm border border-[#e1e4df] bg-[#fbfbf9] px-3.5 py-2.5 text-sm text-[#17231f] focus:border-[#c5a46d] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-sm bg-[#c5a46d] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#17231f] transition-colors hover:bg-[#e1c28c]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Envoyer ma demande via WhatsApp</span>
              </button>

              <p className="text-xs leading-relaxed text-[#69736e]">
                Ce bouton ouvre directement WhatsApp avec votre message
                prérempli pour échanger sans attente avec un conseiller KODAN.
              </p>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

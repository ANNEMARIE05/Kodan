import { MessageCircle } from 'lucide-react';
import {
  construireLienWhatsApp,
  construireMessageDirect,
} from '../services/whatsapp';

/**
 * Bouton flottant discret aux couleurs WhatsApp + KODAN pour contacter
 * directement un conseiller par WhatsApp depuis n'importe quelle page.
 */
export function BoutonWhatsAppFlottant() {
  const lienWhatsApp = construireLienWhatsApp(construireMessageDirect());

  return (
    <a
      href={lienWhatsApp}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter KODAN directement sur WhatsApp"
      className="fixed right-4 bottom-5 z-50 inline-flex items-center gap-2.5 rounded-full border border-[#c5a46d]/40 bg-[#183b32] px-4 py-3 text-sm font-semibold text-[#f7f5ef] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#102820] hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c5a46d] sm:right-6 sm:bottom-6"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366] text-white">
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="hidden sm:inline">WhatsApp direct</span>
    </a>
  );
}

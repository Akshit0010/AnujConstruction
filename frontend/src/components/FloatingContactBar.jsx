import { MessageCircle, Phone } from 'lucide-react';
import { useSite } from '../context/SiteContext';

function cleanDigits(num) {
  return (num || '').replace(/[^\d]/g, '');
}

export default function FloatingContactBar() {
  const { settings } = useSite();

  const whatsappDigits = cleanDigits(settings.whatsapp_number);
  const hasWhatsapp = whatsappDigits.length >= 10;
  const hasPhone = cleanDigits(settings.phone_number).length >= 10;

  if (!hasWhatsapp && !hasPhone) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-3">
      {hasPhone && (
        <a
          href={`tel:${settings.phone_number.replace(/\s+/g, '')}`}
          aria-label="Call Anuj Construction"
          className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-semibold px-4 py-3 rounded-full shadow-lg border border-white/15 transition-transform hover:scale-105"
        >
          <Phone className="h-4 w-4 text-[#F59E0B]" />
          <span className="hidden sm:inline">Call Desk</span>
        </a>
      )}
      {hasWhatsapp && (
        <a
          href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
            'Hello Anuj Construction, I would like to discuss an infrastructure or material supply enquiry.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp with Anuj Construction"
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-3 rounded-full shadow-lg transition-transform hover:scale-105"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </div>
  );
}


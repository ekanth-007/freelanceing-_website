import { trackConversionEvent } from "../../lib/trackEvent.js";
import { WhatsAppIcon } from "./SocialIcons.jsx";

export default function FloatingWhatsApp({ href, hidden = false }) {
  if (hidden || !href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      onClick={() => trackConversionEvent("WHATSAPP_CLICK", { label: "floating_whatsapp" })}
      style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      className="fixed right-4 z-30 inline-flex h-12 min-w-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-[#15803d] px-3 text-base font-medium text-white shadow-lg transition-transform motion-reduce:transition-none hover:scale-105 hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d] sm:right-6 sm:px-4"
    >
      <WhatsAppIcon className="size-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}

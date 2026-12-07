import { FaPhone, FaWhatsapp } from "react-icons/fa6";
import { clinic } from "@/lib/content";

/** Fixed WhatsApp / call buttons docked to the right edge on desktop, plus a centered circular Call icon at bottom on mobile. */
export default function FloatingContact() {
  const base =
    "flex h-[69px] w-[72px] items-center justify-center bg-[#0f8a80] text-white transition-[width,background-color] duration-300 hover:w-[96px] hover:bg-brand-3 md:w-[96px]";
  return (
    <>
      {/* Desktop right-edge docked contact buttons */}
      <div className="fixed right-0 top-[353px] z-40 hidden flex-col items-end gap-[8px] sm:flex">
        <a href={clinic.whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className={base}>
          <FaWhatsapp className="size-[38px]" />
        </a>
        <a href={clinic.phoneHref} aria-label={`Call ${clinic.phone}`} className={base}>
          <FaPhone className="size-[28px] -scale-x-100" />
        </a>
      </div>

      {/* Mobile bottom centered circular Call icon only (with hover animation) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center sm:hidden">
        <a
          href={clinic.phoneHref}
          aria-label={`Call ${clinic.phone}`}
          className="group pointer-events-auto relative flex size-[62px] items-center justify-center rounded-full border-[3px] border-brand bg-gradient-to-br from-teal-400 to-brand-2 text-white shadow-[0_8px_24px_rgba(11,147,136,0.45)] ring-4 ring-white transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:shadow-[0_12px_30px_rgba(11,147,136,0.65)] active:scale-95"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-teal-300/35 opacity-0 transition-opacity duration-300 group-hover:animate-ping group-hover:opacity-100"
          />
          <FaPhone className="relative size-[24px] -scale-x-100 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
        </a>
      </div>
    </>
  );
}

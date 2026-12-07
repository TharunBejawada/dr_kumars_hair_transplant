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

      {/* Mobile bottom sticky WhatsApp & Call buttons matching desktop side sticky design */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 divide-x divide-white/25 bg-[#0f8a80] text-white shadow-[0_-4px_16px_rgba(0,0,0,0.16)] sm:hidden">
        <a
          href={clinic.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="flex h-[54px] items-center justify-center gap-2.5 transition-colors duration-300 hover:bg-brand-3 active:bg-brand-3"
        >
          <FaWhatsapp className="size-[24px]" />
          <span className="text-[15px] font-semibold">WhatsApp</span>
        </a>
        <a
          href={clinic.phoneHref}
          aria-label={`Call ${clinic.phone}`}
          className="flex h-[54px] items-center justify-center gap-2.5 transition-colors duration-300 hover:bg-brand-3 active:bg-brand-3"
        >
          <FaPhone className="size-[20px] -scale-x-100" />
          <span className="text-[15px] font-semibold">Call Us</span>
        </a>
      </div>
    </>
  );
}

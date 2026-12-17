import type { Metadata } from "next";
import Image from "next/image";
import PublicShell from "@/components/PublicShell";
import Breadcrumbs from "@/components/Breadcrumbs";
import ContactUsForm from "@/components/ContactUsForm";
import { clinic } from "@/lib/content";
import { siteUrl } from "@/lib/blog-utils";

export const metadata: Metadata = {
  title: "Contact Dr. Kumar’s Clinic – Kondapur, Hyderabad",
  description:
    "Contact Dr. Kumar’s Skin & Hair Transplant Clinic in Kondapur, Hyderabad to book appointments, consultations, or get expert advice on hair and skin treatments.",
  alternates: { canonical: `${siteUrl}/contact-us/` },
};

export default function ContactUsPage() {
  return (
    <PublicShell>
      {/* Top Banner */}
      <section className="relative h-[220px] sm:h-[320px] lg:h-[450px] w-full overflow-hidden bg-[#eaf7f5]">
        <Image
          src="/images/contact/banner.webp"
          alt="Contact Dr. Kumar's Skin & Hair Transplant Clinic in Kondapur, Hyderabad"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </section>

      {/* Main Contact Section */}
      <section className="bg-white py-12 md:py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 md:px-8 xl:px-[110px]">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Heading & Form */}
            <div className="lg:col-span-6">
              <Breadcrumbs
                items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
                className="mb-3"
              />
              <h1 className="text-[32px] font-bold leading-tight tracking-tight text-[#111827] sm:text-[38px] md:text-[42px]">
                Contact Us
              </h1>
              <ContactUsForm />
            </div>

            {/* Right Column: Google Maps Location Iframe beside Form */}
            <div className="lg:col-span-6">
              <div className="h-[340px] w-full overflow-hidden rounded-2xl border-4 border-white bg-white shadow-[0_0_12px_rgba(0,0,0,0.12)] sm:h-[400px] lg:h-[430px]">
                <iframe
                  src={clinic.mapsEmbedUrl}
                  title="Dr. Kumar's Skin & Hair Transplant Center Location Map"
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

import Animations from "./Animations";
import SmoothScroll from "./SmoothScroll";
import Header from "./Header";
import Footer from "./Footer";
import FloatingContact from "./FloatingContact";
import ConsultationPopup from "./ConsultationPopup";
import ScrollToTop from "./ScrollToTop";
import { listTreatments } from "@/lib/db/treatments";
import { listLiveServicePages } from "@/lib/db/services";
import { isTreatmentLive } from "@drkumar/shared";

/** Common chrome (header, footer, smooth scroll, floating contact) for inner public pages. */
export default async function PublicShell({ children }: { children: React.ReactNode }) {
  let initialTreatments: { title: string; slug: string; serviceCategory: string }[] = [];
  let initialServices: { slug: string; serviceCategory: string }[] = [];
  try {
    const [allTreatments, liveServices] = await Promise.all([
      listTreatments().catch(() => []),
      listLiveServicePages().catch(() => []),
    ]);
    initialTreatments = allTreatments.filter(isTreatmentLive).map((t) => ({
      title: t.title,
      slug: t.slug,
      serviceCategory: t.serviceCategory,
    }));
    initialServices = liveServices.map((s) => ({
      slug: s.slug,
      serviceCategory: s.serviceCategory,
    }));
  } catch {
    // Client Header gracefully falls back to /api/treatments and /api/services
  }

  return (
    <>
      <SmoothScroll />
      <Animations />
      <Header initialTreatments={initialTreatments} initialServices={initialServices} />
      <main>{children}</main>
      <Footer initialTreatments={initialTreatments} initialServices={initialServices} />
      <FloatingContact />
      <ConsultationPopup />
      <ScrollToTop />
    </>
  );
}

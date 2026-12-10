import { listLiveServicePages } from "@/lib/db/services";
import TreatmentForm from "@/components/admin/TreatmentForm";

export const dynamic = "force-dynamic";

export default async function NewTreatmentPage() {
  const liveServices = await listLiveServicePages().catch(() => []);
  const services = liveServices.map((s) => ({ slug: s.slug, serviceCategory: s.serviceCategory }));
  return <TreatmentForm services={services} />;
}


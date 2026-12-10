import { redirect } from "next/navigation";
import { listLiveServicePages } from "@/lib/db/services";
import { getTreatment } from "@/lib/db/treatments";
import TreatmentForm from "@/components/admin/TreatmentForm";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditTreatmentPage({ params }: Props) {
  const { id } = await params;
  const [treatment, liveServices] = await Promise.all([
    getTreatment(id),
    listLiveServicePages().catch(() => []),
  ]);
  if (!treatment) redirect("/admin/treatments");

  const services = liveServices.map((s) => ({ slug: s.slug, serviceCategory: s.serviceCategory }));
  return <TreatmentForm treatment={treatment} services={services} />;
}


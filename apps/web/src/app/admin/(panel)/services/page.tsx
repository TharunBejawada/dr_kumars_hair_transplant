import { listServicePages } from "@/lib/db/services";
import ServicesTable from "@/components/admin/ServicesTable";

export const dynamic = "force-dynamic";

export default async function ServicesAdminPage() {
  const pages = await listServicePages();

  return (
    <div className="mx-auto max-w-[1240px]">
      <div>
        <h1 className="text-[26px] font-bold text-gray-900">Services &amp; Detail Pages</h1>
        <p className="mt-1 text-[14px] text-gray-600">
          Manage your 4 core services (Hair, Skin &amp; Cosmetic, Dermatology, STD) and customized details pages.
        </p>
      </div>

      <ServicesTable initial={pages} />
    </div>
  );
}


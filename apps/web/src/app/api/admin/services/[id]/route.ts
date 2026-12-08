import { servicePageInputSchema } from "@drkumar/shared";
import { json, withAdmin } from "@/lib/auth/api";
import { deleteServicePage, getServicePage, SlugTakenError, updateServicePage } from "@/lib/db/services";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";

export const GET = withAdmin<{ id: string }>(async (_req, _s, { params }) => {
  const page = await getServicePage((await params).id);
  return page ? json({ page }) : json({ error: "Service page not found" }, 404);
});

export const PUT = withAdmin<{ id: string }>(async (req, _s, { params }) => {
  const body = await req.json().catch(() => null);
  const parsed = servicePageInputSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: "Validation failed", issues: parsed.error.flatten().fieldErrors }, 400);
  }
  try {
    const id = (await params).id;
    const prev = await getServicePage(id);
    const page = await updateServicePage(id, parsed.data);
    if (!page) return json({ error: "Service page not found" }, 404);
    if (prev?.slug && prev.slug !== page.slug) {
      revalidatePath(`/${prev.slug}`);
    }
    revalidatePath(`/${page.slug}`);
    revalidatePath("/");
    revalidatePath("/services");
    return json({ page });
  } catch (e) {
    if (e instanceof SlugTakenError) {
      return json(
        { error: "Validation failed", issues: { slug: ["This URL slug is already taken by another service page"] } },
        409,
      );
    }
    throw e;
  }
});

export const DELETE = withAdmin<{ id: string }>(async (_req, _s, { params }) => {
  const page = await getServicePage((await params).id);
  await deleteServicePage((await params).id);
  if (page?.slug) {
    revalidatePath(`/${page.slug}`);
  }
  revalidatePath("/services");
  return json({ ok: true });
});


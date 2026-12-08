import { isTreatmentLive, serviceCategories } from "@drkumar/shared";
import { siteUrl } from "@/lib/blog-utils";
import { listLiveBlogsCached } from "@/lib/db/blogs";
import { listLiveServicePages } from "@/lib/db/services";
import { listTreatments } from "@/lib/db/treatments";
import { buildSitemapIndexXml, safeIsoDate, type SitemapIndexEntry } from "@/lib/sitemap";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const now = new Date();
  const entries: SitemapIndexEntry[] = [
    {
      loc: `${siteUrl}/sitemaps/static.xml`,
      lastmod: now.toISOString(),
    },
  ];

  // Dynamic per-service sitemaps (each service + its treatments)
  try {
    const [services, allTreatments] = await Promise.all([
      listLiveServicePages().catch(() => []),
      listTreatments().catch(() => []),
    ]);
    const liveTreatments = allTreatments.filter(isTreatmentLive);

    const seenCats = new Set<string>();
    for (const s of services) {
      seenCats.add(s.serviceCategory);
    }
    for (const c of serviceCategories) {
      seenCats.add(c.id);
    }

    for (const cat of seenCats) {
      const catService = services.find((s) => s.serviceCategory === cat);
      const catTreatments = liveTreatments.filter((t) => t.serviceCategory === cat);
      const dates = [
        ...(catService ? [catService.modifiedAt || catService.createdAt] : []),
        ...catTreatments.map((t) => t.modifiedAt || t.createdAt),
      ].filter(Boolean) as string[];
      const latest = dates.sort((a, b) => b.localeCompare(a))[0];

      entries.push({
        loc: `${siteUrl}/sitemaps/${cat}.xml`,
        lastmod: safeIsoDate(latest, now),
      });
    }
  } catch (err) {
    console.warn("Sitemap index: failed loading services:", (err as Error).message);
  }

  // Dynamic blogs sitemap
  try {
    const blogs = await listLiveBlogsCached().catch(() => []);
    const latestBlog = blogs
      .map((b) => b.modifiedAt || b.publishAt)
      .filter(Boolean)
      .sort((a, b) => (b ?? "").localeCompare(a ?? ""))[0];

    entries.push({
      loc: `${siteUrl}/sitemaps/blogs.xml`,
      lastmod: safeIsoDate(latestBlog, now),
    });
  } catch (err) {
    console.warn("Sitemap index: failed loading blogs:", (err as Error).message);
  }

  return new Response(buildSitemapIndexXml(entries), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

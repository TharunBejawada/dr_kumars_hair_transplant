import { serviceCategories } from "@drkumar/shared";
import { listLiveServicePages } from "@/lib/db/services";
import { buildSitemapIndexXml, SITEMAP_SITE_URL, type SitemapIndexEntry } from "@/lib/sitemap";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const entries: SitemapIndexEntry[] = [
    {
      loc: `${SITEMAP_SITE_URL}/static.xml`,
    },
  ];

  // Dynamic per-service sitemaps (each service + its treatments)
  try {
    const services = await listLiveServicePages().catch(() => []);

    const seenCats = new Set<string>();
    for (const s of services) {
      seenCats.add(s.serviceCategory);
    }
    for (const c of serviceCategories) {
      seenCats.add(c.id);
    }

    for (const cat of seenCats) {
      entries.push({
        loc: `${SITEMAP_SITE_URL}/${cat}.xml`,
      });
    }
  } catch (err) {
    console.warn("Sitemap index: failed loading services:", (err as Error).message);
  }

  // Dynamic blogs sitemap
  entries.push({
    loc: `${SITEMAP_SITE_URL}/blogs.xml`,
  });

  return new Response(buildSitemapIndexXml(entries), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

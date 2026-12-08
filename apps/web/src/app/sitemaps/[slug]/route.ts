import { isServicePageLive, isTreatmentLive, serviceCategories } from "@drkumar/shared";
import { siteUrl } from "@/lib/blog-utils";
import { listLiveBlogsCached } from "@/lib/db/blogs";
import { getServicePageBySlug, listLiveServicePages } from "@/lib/db/services";
import { listTreatments } from "@/lib/db/treatments";
import { buildUrlSetXml, safeIsoDate, type SitemapUrlEntry } from "@/lib/sitemap";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function xmlResponse(xml: string) {
  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const rawSlug = (await params).slug.toLowerCase();
  const key = rawSlug.endsWith(".xml") ? rawSlug.slice(0, -4) : rawSlug;
  const now = new Date();

  // 1. Static pages sitemap
  if (key === "static") {
    const staticUrls: SitemapUrlEntry[] = [
      { loc: `${siteUrl}/`, lastmod: now.toISOString(), changefreq: "weekly", priority: "1.0" },
      { loc: `${siteUrl}/about/`, lastmod: now.toISOString(), changefreq: "monthly", priority: "0.8" },
      { loc: `${siteUrl}/contact-us/`, lastmod: now.toISOString(), changefreq: "monthly", priority: "0.8" },
      { loc: `${siteUrl}/blogs/`, lastmod: now.toISOString(), changefreq: "daily", priority: "0.8" },
    ];
    return xmlResponse(buildUrlSetXml(staticUrls));
  }

  // 2. Dynamic blogs sitemap
  if (key === "blogs") {
    const blogs = await listLiveBlogsCached().catch(() => []);
    const blogUrls: SitemapUrlEntry[] = blogs.map((b) => ({
      loc: `${siteUrl}/blogs/${b.url}/`,
      lastmod: safeIsoDate(b.modifiedAt || b.publishAt, now),
      changefreq: "monthly",
      priority: "0.7",
    }));
    return xmlResponse(buildUrlSetXml(blogUrls));
  }

  // 3. Dynamic service + treatments sitemap
  const isKnownCat = serviceCategories.some((c) => c.id === key);
  let targetCategory = isKnownCat ? key : "";
  let services = isKnownCat ? await listLiveServicePages(key).catch(() => []) : [];

  if (!targetCategory) {
    const bySlug = await getServicePageBySlug(key).catch(() => undefined);
    if (bySlug && isServicePageLive(bySlug)) {
      targetCategory = bySlug.serviceCategory;
      services = [bySlug];
    }
  }

  if (!targetCategory) {
    return new Response("Sitemap not found", { status: 404 });
  }

  const treatments = (await listTreatments(targetCategory).catch(() => [])).filter(isTreatmentLive);
  const urls: SitemapUrlEntry[] = [];
  const seen = new Set<string>();

  for (const s of services) {
    const loc = `${siteUrl}/${s.slug}/`;
    if (!seen.has(loc)) {
      seen.add(loc);
      urls.push({
        loc,
        lastmod: safeIsoDate(s.modifiedAt || s.createdAt, now),
        changefreq: "weekly",
        priority: "0.9",
      });
    }
  }

  // Ensure default category URL is present if no custom service page is published yet
  if (services.length === 0) {
    const loc = `${siteUrl}/${targetCategory}/`;
    seen.add(loc);
    urls.push({
      loc,
      lastmod: now.toISOString(),
      changefreq: "weekly",
      priority: "0.9",
    });
  }

  for (const t of treatments) {
    const loc = `${siteUrl}/${t.serviceCategory}/${t.slug}/`;
    if (!seen.has(loc)) {
      seen.add(loc);
      urls.push({
        loc,
        lastmod: safeIsoDate(t.modifiedAt || t.createdAt, now),
        changefreq: "weekly",
        priority: "0.9",
      });
    }
  }

  return xmlResponse(buildUrlSetXml(urls));
}

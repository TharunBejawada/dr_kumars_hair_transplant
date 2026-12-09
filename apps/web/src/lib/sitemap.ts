import { siteUrl } from "./blog-utils";

/** All sitemap URLs use the shared site address (see blog-utils.ts). */
export const SITEMAP_SITE_URL = siteUrl;

export interface SitemapIndexEntry {
  loc: string;
  lastmod?: string;
}

export interface SitemapUrlEntry {
  loc: string;
  lastmod: string;
  changefreq?: "always";
  priority?: string;
}

export function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function safeIsoDate(val: string | null | undefined, fallback = new Date()): string {
  if (!val) return fallback.toISOString();
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? fallback.toISOString() : d.toISOString();
}

export function buildSitemapIndexXml(entries: SitemapIndexEntry[]): string {
  const rows = entries
    .map(
      (e) => `  <sitemap>
    <loc>${xmlEscape(e.loc)}</loc>${e.lastmod ? `\n    <lastmod>${xmlEscape(e.lastmod)}</lastmod>` : ""}
  </sitemap>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows}
</sitemapindex>
`;
}

export function buildUrlSetXml(entries: SitemapUrlEntry[]): string {
  const rows = entries
    .map(
      (e) => `  <url>
    <loc>${xmlEscape(e.loc)}</loc>${e.changefreq ? `\n    <changefreq>${e.changefreq}</changefreq>` : ""}${e.priority ? `\n    <priority>${e.priority}</priority>` : ""
        }
    <lastmod>${xmlEscape(e.lastmod)}</lastmod>
  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows}
</urlset>
`;
}

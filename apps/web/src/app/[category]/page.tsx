import type { Metadata } from "next";
import { permanentRedirect, redirect } from "next/navigation";
import Link from "next/link";
import PublicShell from "@/components/PublicShell";
import ServiceHeroSection from "@/components/services/ServiceHeroSection";
import ServiceConcernsSectionView from "@/components/services/ServiceConcernsSection";
import ServiceTreatmentsSectionView from "@/components/services/ServiceTreatmentsSection";
import ServiceAssessmentSectionView from "@/components/services/ServiceAssessmentSection";
import ServiceDoctorSectionView from "@/components/services/ServiceDoctorSection";
import ServiceContentSectionsView from "@/components/services/ServiceContentSections";
import ServiceFaqSectionView from "@/components/services/ServiceFaqSection";
import HomeBlogs from "@/components/HomeBlogs";
import Appointment from "@/components/Appointment";
import type { BlogCard } from "@/components/BlogsExplorer";
import { getServicePageBySlug, listLiveServicePages } from "@/lib/db/services";
import { listTreatments } from "@/lib/db/treatments";
import { listLiveBlogs } from "@/lib/db/blogs";
import { isServicePageLive, isTreatmentLive, serviceCategories, type Blog } from "@drkumar/shared";
import { displayDate, excerpt, plainText, siteUrl } from "@/lib/blog-utils";
import { clinic } from "@/lib/content";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ category: string }> };

const RESERVED_ROUTES = new Set([
  "about",
  "admin",
  "api",
  "blogs",
  "contact-us",
  "department",
  "service",
  "services",
  "llms.txt",
]);

async function loadPage(slug: string) {
  if (RESERVED_ROUTES.has(slug.toLowerCase())) return null;
  try {
    const page = await getServicePageBySlug(slug.toLowerCase());
    if (!page || !isServicePageLive(page)) return null;
    return page;
  } catch (err) {
    console.error("category detail page load error:", err);
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const page = await loadPage(category);
  if (!page) return { title: "Page not found", robots: { index: false } };

  const title = page.seoTitle || page.title;
  const description =
    page.metaDescription ||
    page.subtitle ||
    `Expert ${page.title} treatments at ${clinic.name} in Kondapur, Hyderabad.`;
  const keywords = page.metaKeywords
    ? page.metaKeywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : undefined;
  const url = `${siteUrl}/${page.slug}/`;

  return {
    title: `${title} | ${clinic.name}`,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      images: page.image ? [{ url: page.image.startsWith("http") ? page.image : `${siteUrl}${page.image}` }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

function matchesDepartmentBlog(blog: Blog, serviceCategory: string, catLabel?: string): boolean {
  const cats = (blog.categories || []).map((c) => c.toLowerCase());
  if (cats.length === 0) return false;
  const keywordsByCategory: Record<string, string[]> = {
    hair: ["hair", "transplant", "prp", "gfc", "bald", "alopecia", "scalp", "beard", "eyebrow"],
    "skin-cosmetic": ["skin", "cosmetic", "facial", "hydrafacial", "laser", "peel", "pigment", "mnrf"],
    dermatology: ["dermatology", "derma", "acne", "eczema", "psoriasis", "vitiligo", "skin", "wart"],
    std: ["std", "sti", "sexual", "herpes", "syphilis", "hiv", "molluscum"],
  };
  const keys = [...(keywordsByCategory[serviceCategory] || [serviceCategory])];
  if (catLabel) keys.push(catLabel.toLowerCase());
  return cats.some((cat) => keys.some((k) => cat.includes(k)));
}

export default async function CategoryDepartmentPage({ params }: Props) {
  const { category } = await params;
  const page = await loadPage(category);
  if (!page) {
    // If the admin renamed this category's slug (e.g. /hair/ -> /hair-transplant/), redirect cleanly to the updated slug
    const normCategory = category.toLowerCase();
    if (!RESERVED_ROUTES.has(normCategory)) {
      const byCategory = await listLiveServicePages(normCategory).catch(() => []);
      if (byCategory[0]?.slug) {
        permanentRedirect(`/${byCategory[0].slug}/`);
      }
    }
    redirect("/");
  }

  const catObj = serviceCategories.find((c) => c.id === page.serviceCategory);
  const categoryTreatments = await listTreatments(page.serviceCategory).catch(() => []);
  const liveTreatments = categoryTreatments.filter(isTreatmentLive);

  let departmentBlogs: BlogCard[] = [];
  try {
    const liveBlogs = await listLiveBlogs();
    departmentBlogs = liveBlogs
      .filter((b) => matchesDepartmentBlog(b, page.serviceCategory, catObj?.label))
      .sort((a, b) => (b.modifiedAt || b.publishAt || "").localeCompare(a.modifiedAt || a.publishAt || ""))
      .slice(0, 3)
      .map((b) => ({
        url: b.url,
        title: b.blogTitle,
        image: b.blogImage,
        categories: b.categories,
        author: b.author,
        date: displayDate(b),
        excerpt: excerpt(b),
      }));
  } catch {
    // Gracefully omit blogs if DB is unreachable
  }

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: page.title,
    description: page.subtitle || page.metaDescription,
    url: `${siteUrl}/${page.slug}/`,
    image: page.image ? (page.image.startsWith("http") ? page.image : `${siteUrl}${page.image}`) : undefined,
    provider: {
      "@type": "MedicalClinic",
      name: clinic.name,
      telephone: clinic.phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: clinic.address,
      },
    },
  };

  const faqLd =
    page.faqSection?.items && page.faqSection.items.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: page.faqSection.items.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: plainText(f.answer),
            },
          })),
        }
      : null;

  const ld = (o: unknown) => ({ __html: JSON.stringify(o).replace(/</g, "\\u003c") });

  return (
    <PublicShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(serviceLd)} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={ld(faqLd)} />}

      {/* Section 1: Hero Banner (Title, Subtitle, Image & CTA) */}
      <ServiceHeroSection page={page} />

      {/* Section 2: Concerns & Treatment Approaches */}
      {page.concernsSection && (
        <ServiceConcernsSectionView
          section={page.concernsSection}
          categoryLabel={catObj?.label || "Hair"}
        />
      )}

      {/* Section 3: Treatments / Services Range Grid */}
      {(page.treatmentsSection || liveTreatments.length > 0) && (
        <ServiceTreatmentsSectionView
          treatmentsSection={page.treatmentsSection}
          serviceCategory={page.serviceCategory}
          serviceSlug={page.slug}
          dynamicTreatments={liveTreatments}
        />
      )}

      {/* Section 4: Treatment Selection & Clinical Factors */}
      {page.assessmentSection && (
        <ServiceAssessmentSectionView section={page.assessmentSection} />
      )}

      {/* Section 5: Specialist / Doctor Profile */}
      {page.doctorSection && (
        <ServiceDoctorSectionView section={page.doctorSection} />
      )}

      {/* Dynamic Content Sections (Above FAQs) */}
      {page.contentSections && page.contentSections.length > 0 && (
        <ServiceContentSectionsView sections={page.contentSections} />
      )}

      {/* Department Related Blogs Section (Above FAQs) */}
      {departmentBlogs.length > 0 && (
        <HomeBlogs
          blogs={departmentBlogs}
          title={`${catObj?.label || page.serviceCategory} Blogs`}
          subtitle={`Read our latest ${catObj?.label?.toLowerCase() || page.serviceCategory} care guides and expert medical insights.`}
          sectionClassName="bg-white py-12 md:py-16 border-b border-gray-100 mx-auto max-w-[1440px] px-5 sm:px-8 xl:px-[110px]"
        />
      )}

      {/* Section 6: Frequently Asked Questions (FAQ) */}
      {page.faqSection && (
        <ServiceFaqSectionView section={page.faqSection} />
      )}

      {/* Slot for subsequent sections */}
      <div id="service-content-sections" className="w-full" />

      {/* Integrated Appointment Booking Section */}
      <div id="appointment" className="bg-[#f8fcfb] py-8 border-t border-teal-50">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 xl:px-[110px]">
          <Appointment gapAbove={20} gapBelow={20} />
        </div>
      </div>
    </PublicShell>
  );
}

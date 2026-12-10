export interface NavTreatmentItem {
  name: string;
  href: string;
}

export interface NavDepartmentMenu {
  id: "hair" | "skin-cosmetic" | "dermatology" | "std";
  label: string;
  departmentHref: string;
  tab: string;
  treatments: NavTreatmentItem[];
}

/**
 * Strips location suffixes (e.g. "in Kondapur, Hyderabad", "in Kondapur", "in Hyderabad")
 * so navigation menus and footer lists display only the clean treatment name.
 */
export function cleanTreatmentName(title: string): string {
  if (!title) return "";
  const cleaned = title
    .replace(/[\s,–|-]+(?:(?:in|at|near)\s+)?(?:konda[a-z]*|hyderabad)[\s\S]*$/i, "")
    .replace(/[\s,–|-]+in\s*$/i, "")
    .trim();
  return cleaned || title.trim();
}

/** Base department definitions with zero static treatments - all populated directly from DynamoDB */
export const NAV_DEPARTMENTS: NavDepartmentMenu[] = [
  {
    id: "hair",
    label: "Hair",
    departmentHref: "/hair",
    tab: "Hair",
    treatments: [],
  },
  {
    id: "skin-cosmetic",
    label: "Skin & Cosmetic",
    departmentHref: "/skin-cosmetic",
    tab: "Skin",
    treatments: [],
  },
  {
    id: "dermatology",
    label: "Dermatology",
    departmentHref: "/dermatology",
    tab: "Skin",
    treatments: [],
  },
  {
    id: "std",
    label: "STD",
    departmentHref: "/std",
    tab: "STD",
    treatments: [],
  },
];

export type NavTreatmentEntry = { title: string; slug: string; serviceCategory: string };
export type NavServiceEntry = { slug: string; serviceCategory: string };

/** Resolves the public URL prefix for a service category (prefers live service page slug). */
export function getServicePrefix(
  serviceCategory: string,
  services?: readonly NavServiceEntry[],
): string {
  const matched = services?.find((s) => s.serviceCategory === serviceCategory);
  return matched?.slug || serviceCategory;
}

/** Builds the public treatment path using the parent service's slug as prefix. */
export function buildTreatmentPath(
  treatment: Pick<NavTreatmentEntry, "serviceCategory" | "slug">,
  services?: readonly NavServiceEntry[],
  trailingSlash = true,
): string {
  const prefix = getServicePrefix(treatment.serviceCategory, services);
  return `/${prefix}/${treatment.slug}${trailingSlash ? "/" : ""}`;
}

/** Builds department nav menus with live treatments and dynamic service page slugs from DynamoDB. */
export function buildNavDepartments(
  dbTreatments?: NavTreatmentEntry[],
  dbServices?: NavServiceEntry[],
): NavDepartmentMenu[] {
  return NAV_DEPARTMENTS.map((dept) => {
    const svc = (dbServices || []).find((s) => s.serviceCategory === dept.id);
    const prefix = svc?.slug || dept.id;
    const departmentHref = `/${prefix}/`;
    const items = (dbTreatments || [])
      .filter((t) => t.serviceCategory === dept.id)
      .map((t) => ({ name: cleanTreatmentName(t.title), href: `/${prefix}/${t.slug}/` }));
    return { ...dept, departmentHref, treatments: items };
  });
}

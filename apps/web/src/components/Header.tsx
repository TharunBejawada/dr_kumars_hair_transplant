"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { FaChevronDown, FaChevronRight, FaPhone, FaXmark } from "react-icons/fa6";
import { clinic } from "@/lib/content";
import { NAV_DEPARTMENTS, cleanTreatmentName, type NavDepartmentMenu } from "@/lib/nav-treatments";
import { scrollToHash, scrollToTop } from "@/lib/scroll";

interface HeaderProps {
  initialTreatments?: { title: string; slug: string; serviceCategory: string }[];
}

function buildDepartments(
  dbTreatments?: { title: string; slug: string; serviceCategory: string }[]
): NavDepartmentMenu[] {
  return NAV_DEPARTMENTS.map((dept) => {
    const items = (dbTreatments || [])
      .filter((t) => t.serviceCategory === dept.id)
      .map((t) => ({ name: cleanTreatmentName(t.title), href: `/${t.serviceCategory}/${t.slug}` }));
    return { ...dept, treatments: items };
  });
}

function DepartmentNavItem({
  dept,
  pick,
}: {
  dept: NavDepartmentMenu;
  pick: (tab?: string) => void;
}) {
  const itemRef = useRef<HTMLLIElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const itemEl = itemRef.current;
    if (!itemEl) return;

    const handleWheel = (e: WheelEvent) => {
      // 1. Completely isolate wheel scrolling on the menu from the background application
      e.preventDefault();
      e.stopPropagation();

      // 2. Smoothly scroll the dropdown treatment list
      const listEl = listRef.current;
      if (listEl) {
        listEl.scrollTop += e.deltaY;
      }
    };

    // { passive: false } allows calling e.preventDefault() to block window / Lenis scroll
    itemEl.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      itemEl.removeEventListener("wheel", handleWheel);
    };
  }, []);

  return (
    <li ref={itemRef} className="relative group py-[11px]">
      <div className="flex items-center gap-1.5 cursor-pointer">
        <Link
          href={dept.departmentHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => pick(dept.tab)}
          className="relative inline-block text-[16px] xl:text-[17px] font-medium leading-[27px] after:absolute after:inset-x-0 after:-bottom-[3px] after:h-[2px] after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 group-hover:after:scale-x-100"
        >
          {dept.label}
        </Link>
        <FaChevronDown className="size-2.5 text-white/80 transition-transform duration-200 group-hover:rotate-180 group-hover:text-white" />
      </div>

      {/* Dropdown Menu on Hover */}
      <div
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 absolute top-full left-0 z-50 pt-0.5 pointer-events-none group-hover:pointer-events-auto"
      >
        <div className="min-w-[220px] w-max max-w-[300px] bg-[#08322e] shadow-2xl border border-[#0d4d46] overflow-hidden flex flex-col">
          {dept.treatments.length > 0 ? (
            <>
              <ul
                ref={listRef}
                data-lenis-prevent
                data-lenis-prevent-wheel
                data-lenis-prevent-touch
                className="max-h-[410px] min-h-0 flex-1 overflow-y-auto overscroll-contain nav-dropdown-scrollbar divide-y divide-white/20"
              >
                {dept.treatments.map((t) => (
                  <li key={t.href}>
                    <Link
                      href={t.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block px-4 py-2.5 text-[14px] font-normal text-white hover:bg-black/25 hover:text-teal-200 transition-colors leading-snug"
                    >
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="border-t border-white/20 bg-black/30 shrink-0">
                <Link
                  href={dept.departmentHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => pick(dept.tab)}
                  className="flex items-center justify-between px-4 py-2.5 text-[12.5px] font-semibold text-teal-300 hover:text-white transition-colors"
                >
                  <span>Explore {dept.label} Department</span>
                  <FaChevronRight className="size-2.5" />
                </Link>
              </div>
            </>
          ) : (
            <ul>
              <li>
                <Link
                  href={dept.departmentHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => pick(dept.tab)}
                  className="flex items-center justify-between px-4 py-3 text-[13.5px] font-medium text-white/95 hover:bg-black/20 hover:text-teal-200 transition-colors"
                >
                  <span>Explore {dept.label} Department</span>
                  <FaChevronRight className="size-2.5" />
                </Link>
              </li>
            </ul>
          )}
        </div>
      </div>
    </li>
  );
}

export default function Header({ initialTreatments }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileExpandedCat, setMobileExpandedCat] = useState<string | null>(null);
  const [departments, setDepartments] = useState<NavDepartmentMenu[]>(() =>
    buildDepartments(initialTreatments)
  );
  const pathname = usePathname();
  const onHome = pathname === "/";

  const handleHomeClick = (e: React.MouseEvent) => {
    setOpen(false);
    if (onHome) {
      e.preventDefault();
      scrollToTop();
    }
  };

  const handleGalleryClick = (e: React.MouseEvent) => {
    setOpen(false);
    if (onHome) {
      e.preventDefault();
      scrollToHash("#results");
    } else {
      try {
        sessionStorage.setItem("dk_scroll_target", "#results");
      } catch {}
    }
  };

  const pick = (tab?: string) => {
    if (tab) window.dispatchEvent(new CustomEvent("select-treatment-tab", { detail: tab }));
    setOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch live treatments dynamically from DynamoDB to ensure data is always fresh
  useEffect(() => {
    if (initialTreatments && initialTreatments.length > 0) {
      setDepartments(buildDepartments(initialTreatments));
    }
    fetch("/api/treatments")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.treatments || !Array.isArray(data.treatments)) return;
        setDepartments(buildDepartments(data.treatments));
      })
      .catch(() => {});
  }, [initialTreatments]);

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-white transition-shadow duration-300 ${
        scrolled ? "shadow-[0_4px_20px_rgba(0,0,0,0.1)]" : ""
      }`}
    >
      {/* Top logo & phone bar */}
      <div className="bg-white">
        <div
          className={`mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 md:px-8 xl:px-[110px] transition-all duration-300 ${
            scrolled
              ? "h-[70px] sm:h-[78px] md:h-[84px]"
              : "h-[85px] sm:h-[95px] md:h-[115px]"
          }`}
        >
          <a href="/" aria-label="Dr. Kumar's Hair Transplant – home" className="shrink-0">
            <Image
              src="/images/logo.webp"
              alt="Dr. Kumar's Hair Transplant – Advanced Hair Transplantation Centre"
              width={268}
              height={77}
              priority
              className={`h-auto transition-all duration-300 ${
                scrolled
                  ? "w-[170px] sm:w-[200px] md:w-[225px]"
                  : "w-[190px] sm:w-[220px] md:w-[268px]"
              }`}
            />
          </a>
          {/* Desktop Call Button (hidden on mobile) */}
          <a
            href={clinic.phoneHref}
            className="group hidden items-center lg:flex"
            aria-label={`Call ${clinic.phone}`}
          >
            <span
              className={`relative z-10 flex items-center justify-center rounded-full bg-brand text-white ring-0 transition-all duration-300 group-hover:scale-105 ${
                scrolled
                  ? "size-[42px] md:size-[46px]"
                  : "size-[48px] md:size-[53px]"
              }`}
            >
              <span
                className={`flex items-center justify-center rounded-full border-2 border-white/90 ${
                  scrolled
                    ? "size-[36px] md:size-[40px]"
                    : "size-[42px] md:size-[47px]"
                }`}
              >
                <FaPhone className="size-[15px] md:size-[17px] -scale-x-100" />
              </span>
            </span>
            <span
              className={`-ml-4 flex items-center rounded-r-[18px] bg-brand text-white transition-all duration-300 group-hover:bg-brand-2 ${
                scrolled
                  ? "h-[34px] md:h-[36px] pl-6 pr-3 text-[15px] font-medium"
                  : "h-[40px] pl-7 pr-3 text-[18px] font-medium"
              }`}
            >
              {clinic.phone}
            </span>
          </a>

          {/* Mobile Burger Icon (replaces top Call button beside logo) */}
          <button
            type="button"
            className="flex size-11 flex-col items-center justify-center gap-[5px] rounded-xl bg-mint text-[#08322e] transition hover:bg-teal-100/70 lg:hidden cursor-pointer"
            aria-label="Open navigation menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span
              className={`h-[2.2px] w-6 rounded-full bg-[#08322e] transition-transform duration-300 ${
                open ? "translate-y-[7.2px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[2.2px] w-6 rounded-full bg-brand transition-opacity duration-300 ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-[2.2px] w-6 rounded-full bg-[#08322e] transition-transform duration-300 ${
                open ? "-translate-y-[7.2px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Desktop Navigation bar */}
      <nav aria-label="Primary" className="hidden lg:block h-[50px] bg-brand text-white relative">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-center px-5 md:px-8 xl:px-[110px]">

          {/* Desktop Navigation */}
          <ul className="hidden items-center gap-[22px] xl:gap-[32px] 2xl:gap-[38px] lg:flex">
            {/* 1. Home */}
            <li className="py-[11px]">
              <Link
                href="/"
                onClick={handleHomeClick}
                className="relative inline-block text-[16px] xl:text-[17px] font-medium leading-[27px] after:absolute after:inset-x-0 after:-bottom-[3px] after:h-[2px] after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                Home
              </Link>
            </li>

            {/* 2. About Us */}
            <li className="py-[11px]">
              <Link
                href="/about"
                target="_blank"
                rel="noopener noreferrer"
                className="relative inline-block text-[16px] xl:text-[17px] font-medium leading-[27px] after:absolute after:inset-x-0 after:-bottom-[3px] after:h-[2px] after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                About Us
              </Link>
            </li>

            {/* 3–6. Departments with Dynamic Hover Dropdown Menus from DB */}
            {departments.map((dept) => (
              <DepartmentNavItem key={dept.id} dept={dept} pick={pick} />
            ))}

            {/* 7. Blog */}
            <li className="py-[11px]">
              <Link
                href="/blogs"
                target="_blank"
                rel="noopener noreferrer"
                className="relative inline-block text-[16px] xl:text-[17px] font-medium leading-[27px] after:absolute after:inset-x-0 after:-bottom-[3px] after:h-[2px] after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                Blog
              </Link>
            </li>

            {/* 8. Gallery */}
            <li className="py-[11px]">
              <Link
                href="/"
                onClick={handleGalleryClick}
                className="relative inline-block text-[16px] xl:text-[17px] font-medium leading-[27px] after:absolute after:inset-x-0 after:-bottom-[3px] after:h-[2px] after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                Gallery
              </Link>
            </li>

            {/* 9. Contact Us */}
            <li className="py-[11px]">
              <Link
                href="/contact-us"
                target="_blank"
                rel="noopener noreferrer"
                className="relative inline-block text-[16px] xl:text-[17px] font-medium leading-[27px] after:absolute after:inset-x-0 after:-bottom-[3px] after:h-[2px] after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                Contact Us
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile Right-to-Left Sidebar Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-[60] bg-black/50 transition-opacity duration-300 lg:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Mobile Right-to-Left Slide-Out Sidebar */}
      <aside
        aria-label="Mobile Navigation"
        className={`fixed inset-y-0 right-0 z-[70] flex w-[82%] max-w-[340px] flex-col bg-[#072d29] text-white shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
          <span className="text-[16px] font-bold tracking-wide text-teal-200">Menu</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation menu"
            className="flex size-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
          >
            <FaXmark className="size-4" />
          </button>
        </div>

        <ul
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          className="flex-1 overflow-y-auto overscroll-contain nav-dropdown-scrollbar divide-y divide-white/10 px-5 py-3"
        >
          <li>
            <Link
              href="/"
              onClick={handleHomeClick}
              className="block py-3 text-[16px] font-medium text-white hover:text-teal-200 transition-colors"
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              href="/about"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="block py-3 text-[16px] font-medium text-white hover:text-teal-200 transition-colors"
            >
              About Us
            </Link>
          </li>

          {/* Departments with Expandable Submenus on Mobile */}
          {departments.map((dept) => {
            const isExpanded = mobileExpandedCat === dept.id;
            return (
              <li key={dept.id} className="py-1">
                <div className="flex items-center justify-between py-2">
                  <Link
                    href={dept.departmentHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      pick(dept.tab);
                      setOpen(false);
                    }}
                    className="text-[16px] font-semibold text-white hover:text-teal-200 transition-colors"
                  >
                    {dept.label}
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileExpandedCat(isExpanded ? null : dept.id)
                    }
                    className="p-2 text-white/80 hover:text-white cursor-pointer"
                    aria-label={`Toggle ${dept.label} treatments`}
                  >
                    <FaChevronDown
                      className={`size-3 transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>

                {isExpanded && (
                  <div className="pl-4 pb-2.5 border-l-2 border-brand/50 ml-2">
                    {dept.treatments.length > 0 ? (
                      <>
                        <ul className="max-h-[260px] overflow-y-auto overscroll-contain nav-dropdown-scrollbar space-y-1.5 pr-1">
                          {dept.treatments.map((t) => (
                            <li key={t.name}>
                              <Link
                                href={t.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setOpen(false)}
                                className="block py-1 text-[13.5px] text-teal-100 hover:text-white"
                              >
                                {t.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <div className="pt-2">
                          <Link
                            href={dept.departmentHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setOpen(false)}
                            className="block text-[12px] font-bold text-teal-300"
                          >
                            Explore {dept.label} Department →
                          </Link>
                        </div>
                      </>
                    ) : (
                      <Link
                        href={dept.departmentHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpen(false)}
                        className="block text-[12.5px] font-bold text-teal-300 py-1"
                      >
                        Explore {dept.label} Department →
                      </Link>
                    )}
                  </div>
                )}
              </li>
            );
          })}

          <li>
            <Link
              href="/blogs"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="block py-3 text-[16px] font-medium text-white hover:text-teal-200 transition-colors"
            >
              Blog
            </Link>
          </li>
          <li>
            <Link
              href="/"
              onClick={handleGalleryClick}
              className="block py-3 text-[16px] font-medium text-white hover:text-teal-200 transition-colors"
            >
              Gallery
            </Link>
          </li>
          <li>
            <Link
              href="/contact-us"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="block py-3 text-[16px] font-medium text-white hover:text-teal-200 transition-colors"
            >
              Contact Us
            </Link>
          </li>
        </ul>

        <div className="border-t border-white/15 p-4">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              window.dispatchEvent(new CustomEvent("open-consultation-popup"));
            }}
            className="w-full rounded-xl bg-brand py-3 text-[15px] font-semibold text-white transition hover:bg-brand-2 cursor-pointer"
          >
            Book a Consultation
          </button>
        </div>
      </aside>
    </header>
  );
}

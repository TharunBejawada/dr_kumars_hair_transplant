import Link from "next/link";
import { FaChevronRight } from "react-icons/fa6";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  variant?: "light" | "dark";
  className?: string;
}

export default function Breadcrumbs({
  items,
  variant = "light",
  className = "",
}: BreadcrumbsProps) {
  if (!items || items.length === 0) return null;

  const isDark = variant === "dark";
  const linkClass = isDark
    ? "text-white/80 hover:text-white transition whitespace-nowrap shrink-0"
    : "text-gray-600 hover:text-brand transition whitespace-nowrap shrink-0";
  const sepClass = isDark ? "text-white/50 shrink-0" : "text-gray-400 shrink-0";
  const activeClass = isDark
    ? "font-semibold text-white min-w-0 truncate max-w-[210px] sm:max-w-[380px] md:max-w-[520px]"
    : "font-semibold text-gray-900 min-w-0 truncate max-w-[210px] sm:max-w-[380px] md:max-w-[520px]";

  return (
    <nav aria-label="Breadcrumb" className={`w-full overflow-hidden ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12.5px] sm:text-[13.5px] leading-snug">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
              {idx > 0 && <FaChevronRight className={`size-2.5 ${sepClass}`} aria-hidden="true" />}
              {item.href && !isLast ? (
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  title={item.label}
                  className={activeClass}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

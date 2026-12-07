import Link from "next/link";
import type { BlogCard } from "./BlogsExplorer";

export default function HomeBlogs({ blogs }: { blogs: BlogCard[] }) {
  if (!blogs || blogs.length === 0) return null;

  return (
    <section id="blogs" className="mx-auto max-w-[1440px] px-5 pt-14 md:px-8 lg:pt-[57px] xl:px-[110px]">
      <div className="text-center">
        <h2
          data-reveal="scale"
          className="mx-auto flex h-[42px] w-[269px] items-center justify-center rounded-[5px] bg-brand-2 text-[22px] font-semibold tracking-[0.3px] text-white md:text-[26px]"
        >
          Latest Blogs
        </h2>
        <p data-reveal="up" className="mx-auto mt-[14px] max-w-[900px] text-[15px] leading-[25px] md:text-[16px]">
          Stay informed with expert dermatology, hair restoration, and skin care insights from Dr. Ashok Kumar.
        </p>
      </div>

      <ul data-stagger className="mt-9 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {blogs.map((b) => (
          <li
            key={b.url}
            data-reveal="up"
            className="group overflow-hidden rounded-[12px] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_12px_28px_rgba(11,147,136,0.22)]"
          >
            <Link href={`/blogs/${b.url}`} target="_blank" rel="noopener noreferrer" className="block h-full">
              <div className="aspect-[16/10] overflow-hidden bg-mint">
                {b.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={b.image}
                    alt={b.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-light/50 to-brand-2 px-6 text-center text-[20px] font-semibold text-white">
                    {b.title}
                  </div>
                )}
              </div>
              <div className="p-5">
                {b.categories[0] && (
                  <span className="rounded-full bg-brand/10 px-3 py-0.5 text-[12px] font-semibold text-brand">
                    {b.categories[0]}
                  </span>
                )}
                <h3 className="mt-3 text-[18px] font-semibold leading-[26px] text-gray-900 group-hover:text-brand transition-colors">
                  {b.title}
                </h3>
                {b.excerpt && <p className="mt-2 text-[14px] leading-[22px] text-gray-600 line-clamp-3">{b.excerpt}</p>}
                <p className="mt-4 text-[13px] text-gray-500">{[b.date, b.author].filter(Boolean).join(" · ")}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 text-center">
        <Link
          href="/blogs"
          target="_blank"
          rel="noopener noreferrer"
          data-reveal="up"
          className="inline-flex h-[40px] items-center justify-center rounded-[5px] bg-brand-2 px-[28px] text-[18px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand hover:shadow-lg"
        >
          View All Blogs
        </Link>
      </div>
    </section>
  );
}

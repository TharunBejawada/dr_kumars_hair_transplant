"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setLenis } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

/** Lenis inertia scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync. */
export default function SmoothScroll() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      if (!window.location.hash && window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      prevent: (node) => {
        if (!node || node.nodeType !== 1) return false;
        const el = node as Element;
        return Boolean(
          el.closest("[data-lenis-prevent]") ||
          el.closest(".nav-dropdown-scrollbar") ||
          el.closest("[role='dialog']")
        );
      },
    });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Scroll to a cross-page target (e.g. Gallery) without putting # in the URL, or smoothly scroll to top on refresh
    let pendingTarget: string | null = null;
    try {
      pendingTarget = sessionStorage.getItem("dk_scroll_target");
      if (pendingTarget) sessionStorage.removeItem("dk_scroll_target");
    } catch {}

    requestAnimationFrame(() => {
      if (pendingTarget) {
        const el = document.querySelector<HTMLElement>(pendingTarget);
        if (el) {
          const header = document.querySelector<HTMLElement>("header");
          const offset = header ? -header.offsetHeight : -140;
          lenis.scrollTo(el, { offset, duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
          return;
        }
      }
      if (!window.location.hash && window.scrollY > 0) {
        lenis.scrollTo(0, { duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
      }
    });

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}

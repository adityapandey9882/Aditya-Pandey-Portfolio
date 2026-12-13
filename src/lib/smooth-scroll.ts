import type Lenis from "lenis";

/**
 * Single place for programmatic scrolling. When the Lenis smooth-scroll
 * engine is running (public pages, motion allowed) it drives the scroll so
 * it glides with the same easing as wheel scrolling; otherwise we fall back
 * to the browser's native smooth scroll.
 */
let lenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  lenis = instance;
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.3 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { duration: 1.4 });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";

const ScrollUniverse = dynamic(() => import("@/components/three/scroll-universe"), { ssr: false });

/**
 * Mounts the fixed 3D backdrop on the home page. It fades in once the hero
 * (which has its own scene) is scrolled past, and stops rendering whenever it
 * is hidden: over the hero, or while the tab is in the background.
 * Users who prefer reduced motion never download it.
 */
export default function ScrollUniverseMount() {
  const { resolvedTheme } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 768px)");
    const sync = () => {
      setEnabled(!reduced.matches);
      setMobile(small.matches);
    };
    sync();
    reduced.addEventListener("change", sync);
    small.addEventListener("change", sync);

    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);

    return () => {
      reduced.removeEventListener("change", sync);
      small.removeEventListener("change", sync);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-1000 ease-out"
      style={{ opacity: pastHero ? 1 : 0 }}
    >
      <ScrollUniverse isDark={resolvedTheme !== "light"} active={pastHero && tabVisible} mobile={mobile} />
    </div>
  );
}

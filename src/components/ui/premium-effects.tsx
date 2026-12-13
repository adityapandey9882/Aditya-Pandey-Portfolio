"use client";

import { useEffect } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import Lenis from "lenis";
import PremiumCursor from "@/components/ui/premium-cursor";
import { registerLenis } from "@/lib/smooth-scroll";

/**
 * Site-wide premium layers for the public portfolio:
 *  - a thin gradient reading-progress bar at the top
 *  - a slow ambient light field + film grain behind everything
 *  - a pointer-following spotlight + 3D tilt on every `.card` (CSS in globals.css)
 *  - inertial smooth scrolling (Lenis) and a custom cursor for mouse users
 */
export default function PremiumEffects() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });

  // Inertial smooth scroll. Wheel input only: touch keeps native momentum.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      // 0.1 = glides, but settles quickly enough not to feel "floaty"/laggy
      lerp: 0.1,
      wheelMultiplier: 1,
      // Touch keeps the phone's own native momentum scrolling
      syncTouch: false,
      // Plain <a href="#id"> links glide too (scroll-margin-top is respected)
      anchors: true,
    });
    registerLenis(lenis);
    return () => {
      registerLenis(null);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("spotlight-on");

    let frame = 0;
    let lastEvent: PointerEvent | null = null;
    let activeCard: HTMLElement | null = null;

    const release = (card: HTMLElement | null) => {
      if (!card) return;
      card.classList.remove("is-tilting");
      card.style.transform = "";
    };

    const canTilt = (card: HTMLElement) =>
      !card.closest("[data-no-tilt]") && !card.querySelector("input, textarea, select");

    const update = () => {
      frame = 0;
      const e = lastEvent;
      if (!e) return;
      const card = (e.target as HTMLElement | null)?.closest?.(".card") as HTMLElement | null;

      if (card !== activeCard) {
        release(activeCard);
        activeCard = card;
      }
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);

      if (!canTilt(card)) return;
      // Big cards tilt less so they don't feel seasick
      const maxDeg = rect.width > 640 ? 2.5 : rect.width > 420 ? 5 : 7;
      const rx = (0.5 - y / rect.height) * maxDeg * 2;
      const ry = (x / rect.width - 0.5) * maxDeg * 2;
      card.classList.add("is-tilting");
      card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -4px, 0) scale(1.01)`;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced) return;
      lastEvent = e;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLeave = () => {
      release(activeCard);
      activeCard = null;
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
      release(activeCard);
      root.classList.remove("spotlight-on");
    };
  }, []);

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[70] origin-left bg-gradient-to-r from-indigo-500 via-fuchsia-400 to-cyan-400 shadow-[0_0_12px_rgba(129,140,248,0.8)]"
        style={{ scaleX }}
      />
      <div className="ambient-layer" aria-hidden="true">
        <div className="ambient-blob ambient-blob-1" />
        <div className="ambient-blob ambient-blob-2" />
        <div className="ambient-blob ambient-blob-3" />
      </div>
      <div className="grain-layer" aria-hidden="true" />
      <PremiumCursor />
    </>
  );
}

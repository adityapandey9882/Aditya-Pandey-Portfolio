"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/**
 * Wraps a page section so it swings up out of a slightly tilted 3D plane as
 * it scrolls into view, then sits flat. Driven directly by scroll position
 * (Lenis already smooths the scroll, so no extra spring), and deliberately
 * transform-only: animating opacity on a whole section forces the browser to
 * render it to a separate surface every frame, which caused scroll jank.
 */
export default function Reveal3D({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    // 0 when the section's top hits the bottom of the viewport,
    // 1 when its top reaches 55% of the viewport height
    offset: ["start end", "start 0.55"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [-9, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);

  return (
    <div ref={ref} className="[perspective:1600px]">
      <motion.div
        // Rotating/scaling around the top edge keeps that edge in place,
        // so in-page anchor links (#about, #projects…) still land exactly.
        style={{ rotateX, scale, transformOrigin: "50% 0%" }}
      >
        {children}
      </motion.div>
    </div>
  );
}

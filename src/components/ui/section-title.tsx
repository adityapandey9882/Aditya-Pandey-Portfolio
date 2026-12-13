"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Section heading whose words flip up out of a 3D plane, one after another,
 * when it scrolls into view. Keeps the `.section-title` look and stays a
 * single readable <h2> for screen readers.
 *
 * Visibility is observed on the static <h2>, not on each word: a word turned
 * edge-on (rotateX ≈ -90°) is a few pixels tall and an IntersectionObserver
 * may never report it as visible.
 */
export default function SectionTitle({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduced = useReducedMotion();
  const words = text.split(" ");
  const shown = inView || reduced;

  return (
    <h2 ref={ref} className={cn("section-title section-title-3d", className)} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} aria-hidden="true">
          <motion.span
            className="st-word"
            // Same initial state on server and client (no hydration mismatch);
            // reduced-motion users just get an instant reveal.
            initial={{ opacity: 0, rotateX: -95, y: "0.45em" }}
            animate={shown ? { opacity: 1, rotateX: 0, y: "0em" } : undefined}
            transition={reduced ? { duration: 0 } : { duration: 0.9, delay: 0.08 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
          >
            {word}
          </motion.span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </h2>
  );
}

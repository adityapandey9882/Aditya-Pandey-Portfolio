"use client";

import SectionTitle from "@/components/ui/section-title";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { LinkedInIcon } from "@/components/ui/social-icons";
import { usePortfolio } from "@/lib/portfolio-context";
import { cn } from "@/lib/utils";

const AUTO_ADVANCE_MS = 5500;

/**
 * 3D coverflow: the active testimonial faces the viewer, the others are
 * turned away to either side. Auto-advances while visible (paused on hover,
 * focus, or reduced motion). Arrows, dots, ←/→ keys and swipes all work.
 */
export default function TestimonialsSection() {
  const { data } = usePortfolio();
  const items = data.testimonials;
  const ref = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const stageVisible = useInView(stageRef, { margin: "-20% 0px -20% 0px" });
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const swipeStart = useRef<number | null>(null);

  const count = items.length;
  const go = useCallback((dir: number) => setActive((a) => (a + dir + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused || reduced || !stageVisible) return;
    const id = window.setInterval(() => go(1), AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [count, paused, reduced, stageVisible, go, active]);

  if (count === 0) return null;

  // Signed distance from the active card, wrapped so the carousel loops
  const offsetOf = (i: number) => {
    let d = i - active;
    if (d > count / 2) d -= count;
    if (d < -count / 2) d += count;
    return d;
  };

  return (
    <section id="testimonials" className="section-padding overflow-hidden" aria-label="Testimonials">
      <div className="container" ref={ref}>
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
        >
          <div className="section-label justify-center">
            <Star className="w-3.5 h-3.5" />
            Testimonials
          </div>
          <SectionTitle text="What People Say" />
          <div className="divider mx-auto" />
        </motion.div>

        <div
          ref={stageRef}
          role="region"
          aria-roledescription="carousel"
          data-active={active}
          aria-label="Testimonials"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") go(-1);
            if (e.key === "ArrowRight") go(1);
          }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onPointerDown={(e) => {
            swipeStart.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (swipeStart.current === null) return;
            const dx = e.clientX - swipeStart.current;
            swipeStart.current = null;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          }}
          className="relative mx-auto max-w-5xl h-[420px] sm:h-[380px] [perspective:1400px] outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 rounded-3xl touch-pan-y select-none"
          data-no-tilt
        >
          {items.map((t, i) => {
            const d = offsetOf(i);
            const abs = Math.abs(d);
            const isActive = d === 0;
            const hidden = abs > 1;
            return (
              <motion.article
                key={t.id}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                aria-hidden={!isActive}
                onClick={() => !isActive && setActive(i)}
                initial={false}
                animate={{
                  // A single % value: framer-motion can't interpolate calc() strings
                  x: `${-50 + d * 62}%`,
                  rotateY: d * -38,
                  z: -abs * 220,
                  scale: isActive ? 1 : 0.86,
                  opacity: hidden ? 0 : isActive ? 1 : 0.45,
                }}
                transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20, mass: 0.9 }}
                // position inline: the unlayered `.card { position: relative }`
                // in globals.css would otherwise beat Tailwind's `absolute`
                style={{ position: "absolute", zIndex: 10 - abs, transformStyle: "preserve-3d" }}
                className={cn(
                  "card testimonial-card left-1/2 top-0 w-[88%] sm:w-[520px] flex flex-col",
                  !isActive && "cursor-pointer",
                  hidden && "pointer-events-none",
                )}
              >
                <Quote aria-hidden="true" className="absolute top-5 right-5 w-10 h-10 text-indigo-500/15" />

                <div className="flex items-center gap-0.5 mb-5">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-amber-400 fill-current" />
                  ))}
                </div>

                <p className="text-base sm:text-lg text-[var(--foreground)]/85 leading-relaxed mb-8 font-serif-accent not-italic">
                  &ldquo;{t.content}&rdquo;
                </p>

                <div className="flex items-center gap-3 mt-auto pt-5 border-t border-[var(--border)]">
                  <div className="relative w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-[0_0_20px_-4px_rgba(129,140,248,0.8)]">
                    {t.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[var(--foreground)] text-sm truncate">{t.name}</p>
                    <p className="text-xs text-[var(--muted-foreground)] truncate">
                      {t.role} @ {t.company}
                    </p>
                  </div>
                  {t.linkedinUrl && (
                    <a
                      href={t.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isActive ? 0 : -1}
                      className="text-[var(--muted-foreground)] hover:text-blue-400 transition-colors"
                      aria-label={`${t.name} on LinkedIn`}
                    >
                      <LinkedInIcon className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>

        {count > 1 && (
          <div className="flex items-center justify-center gap-5 mt-8">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous testimonial"
              className="w-10 h-10 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose testimonial">
              {items.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Show testimonial ${i + 1}`}
                  onClick={() => setActive(i)}
                  className="relative h-2 rounded-full bg-[var(--border)] overflow-hidden transition-[width] duration-300"
                  style={{ width: i === active ? 32 : 8 }}
                >
                  {i === active && (
                    // Progress fill shows when the carousel will move on
                    <motion.span
                      key={`${active}-${paused}-${stageVisible}`}
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-400 to-fuchsia-400"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: paused || reduced || !stageVisible ? 0 : AUTO_ADVANCE_MS / 1000, ease: "linear" }}
                    />
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next testimonial"
              className="w-10 h-10 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

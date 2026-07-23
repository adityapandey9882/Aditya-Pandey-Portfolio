"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Star } from "lucide-react";
import { LinkedInIcon } from "@/components/ui/social-icons";
import { usePortfolio } from "@/lib/portfolio-context";

export default function TestimonialsSection() {
  const { data } = usePortfolio();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  if (data.testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="section-padding" aria-label="Testimonials">
      <div className="container" ref={ref}>
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
        >
          <div className="section-label justify-center">
            <Star className="w-3.5 h-3.5" />
            Testimonials
          </div>
          <h2 className="section-title">What People Say</h2>
          <div className="divider mx-auto" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {data.testimonials.map((t, i) => (
            <motion.article
              key={t.id}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="card group relative overflow-hidden"
            >
              {/* Quote decoration */}
              <span className="absolute top-4 right-4 text-6xl font-serif text-indigo-500/10 select-none leading-none">
                &ldquo;
              </span>

              {/* Stars */}
              <div className="flex items-center gap-0.5 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-3.5 h-3.5 text-amber-400 fill-current" />
                ))}
              </div>

              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed mb-6 italic">
                &ldquo;{t.content}&rdquo;
              </p>

              <div className="flex items-center gap-3 mt-auto pt-4 border-t border-[var(--border)]">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {t.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[var(--foreground)] text-sm truncate">{t.name}</p>
                  <p className="text-[10px] text-[var(--muted-foreground)] truncate">{t.role} @ {t.company}</p>
                </div>
                {t.linkedinUrl && (
                  <a href={t.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--muted-foreground)] hover:text-blue-400 transition-colors" aria-label={`${t.name} LinkedIn`}>
                    <LinkedInIcon className="w-4 h-4" />
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

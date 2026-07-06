"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Briefcase, MapPin, Calendar, ChevronRight } from "lucide-react";
import { usePortfolio } from "@/lib/portfolio-context";
import { cn } from "@/lib/utils";

const TYPE_COLOR: Record<string, string> = {
  internship: "bg-indigo-500/10 text-indigo-400 border-indigo-500/25",
  "full-time": "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
  "part-time": "bg-cyan-500/10 text-cyan-400 border-cyan-500/25",
  freelance: "bg-amber-500/10 text-amber-400 border-amber-500/25",
  contract: "bg-violet-500/10 text-violet-400 border-violet-500/25",
};

export default function ExperienceSection() {
  const { data } = usePortfolio();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="experience" className="section-padding" aria-label="Work experience">
      <div className="container" ref={ref}>
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label justify-center">
            <Briefcase className="w-3.5 h-3.5" />
            Experience
          </div>
          <h2 className="section-title">Professional Journey</h2>
          <div className="divider mx-auto" />
        </motion.div>

        <div className="max-w-3xl mx-auto">
          {data.experiences.map((exp, i) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, x: -30 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              className="relative pl-12 pb-12 last:pb-0"
            >
              {/* Timeline line */}
              {i < data.experiences.length - 1 && (
                <div className="absolute left-4 top-10 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500/50 to-transparent" />
              )}

              {/* Timeline dot */}
              <div className="absolute left-0 top-1 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <Briefcase className="w-3.5 h-3.5 text-white" />
              </div>

              {/* Card */}
              <article className="card ml-4 group">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-bold text-[var(--foreground)] text-lg leading-tight mb-1">
                      {exp.role}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      {exp.companyUrl ? (
                        <a
                          href={exp.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-indigo-400 hover:underline text-sm"
                        >
                          {exp.company}
                        </a>
                      ) : (
                        <span className="font-semibold text-indigo-400 text-sm">{exp.company}</span>
                      )}
                      <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border", TYPE_COLOR[exp.type])}>
                        {exp.type}
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                      <Calendar className="w-3.5 h-3.5" />
                      {exp.startDate} — {exp.endDate}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                      <MapPin className="w-3.5 h-3.5" />
                      {exp.location}
                    </div>
                  </div>
                </div>

                {/* Responsibilities */}
                <ul className="space-y-2 mb-4">
                  {exp.responsibilities.map((resp, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-[var(--muted-foreground)]">
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-500 mt-0.5 flex-shrink-0" />
                      {resp}
                    </li>
                  ))}
                </ul>

                {/* Tech used */}
                <div className="flex flex-wrap gap-1.5 pt-4 border-t border-[var(--border)]">
                  {exp.techUsed.map((tech) => (
                    <span key={tech} className="tech-chip">{tech}</span>
                  ))}
                </div>
              </article>
            </motion.div>
          ))}

          {data.experiences.length === 0 && (
            <div className="text-center py-12 text-[var(--muted-foreground)]">
              No experience entries yet. Add them via the Admin Panel.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

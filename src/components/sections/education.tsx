"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { GraduationCap, MapPin, Calendar, Award, BookOpen } from "lucide-react";
import { usePortfolio } from "@/lib/portfolio-context";

export default function EducationSection() {
  const { data } = usePortfolio();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="education" className="section-padding bg-[var(--muted)]/20" aria-label="Education">
      <div className="container" ref={ref}>
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label justify-center">
            <GraduationCap className="w-3.5 h-3.5" />
            Education
          </div>
          <h2 className="section-title">Academic Background</h2>
          <div className="divider mx-auto" />
        </motion.div>

        <div className="max-w-3xl mx-auto space-y-6">
          {data.education.map((edu, i) => (
            <motion.article
              key={edu.id}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              className="card group"
            >
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Icon */}
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-indigo-400" />
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-bold text-[var(--foreground)] text-lg leading-tight">{edu.degree}</h3>
                      <p className="text-indigo-400 font-semibold text-sm mt-0.5">{edu.field}</p>
                    </div>
                    <div className="flex flex-col items-start sm:items-end gap-1 flex-shrink-0">
                      {edu.cgpa && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-xs font-bold text-indigo-400">
                          <Award className="w-3 h-3" />
                          CGPA: {edu.cgpa}
                        </span>
                      )}
                      {edu.percentage && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-xs font-bold text-emerald-400">
                          <Award className="w-3 h-3" />
                          {edu.percentage}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 mb-4">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                      <GraduationCap className="w-3.5 h-3.5" />
                      {edu.institution}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                      <MapPin className="w-3.5 h-3.5" />
                      {edu.location}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                      <Calendar className="w-3.5 h-3.5" />
                      {edu.startYear} — {edu.endYear}
                    </div>
                  </div>

                  {edu.coursework.length > 0 && (
                    <div className="mb-3">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground)] uppercase tracking-wider mb-2">
                        <BookOpen className="w-3 h-3" />
                        Relevant Coursework
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {edu.coursework.map((course) => (
                          <span key={course} className="tech-chip">{course}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {edu.achievements.length > 0 && (
                    <ul className="space-y-1">
                      {edu.achievements.map((ach, j) => (
                        <li key={j} className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                          <span className="w-1 h-1 rounded-full bg-indigo-500 flex-shrink-0" />
                          {ach}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

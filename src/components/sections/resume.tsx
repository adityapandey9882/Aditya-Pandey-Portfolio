"use client";

import SectionTitle from "@/components/ui/section-title";
import { scrollToId } from "@/lib/smooth-scroll";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { FileText, Download, Eye, ArrowRight, Briefcase, GraduationCap, Code2, Star } from "lucide-react";
import { usePortfolio } from "@/lib/portfolio-context";

export default function ResumeSection() {
  const { data } = usePortfolio();
  const { personalInfo, stats, skills } = data;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const highlights = [
    { icon: Briefcase, label: "Experience", value: data.experiences.length > 0 ? `${data.experiences.length} role${data.experiences.length > 1 ? "s" : ""}` : "Fresher", color: "text-indigo-400" },
    { icon: GraduationCap, label: "Education", value: data.education[0]?.degree?.split(" ").slice(0, 2).join(" ") || "B.Tech CSE", color: "text-emerald-400" },
    { icon: Code2, label: "Projects Built", value: `${stats.projectsCompleted}+`, color: "text-purple-400" },
    { icon: Star, label: "Technologies", value: `${stats.technologiesUsed}+`, color: "text-amber-400" },
  ];

  const topSkills = skills.slice(0, 6);

  return (
    <section id="resume" className="section-padding bg-[var(--muted)]/20" aria-label="Resume">
      <div className="container" ref={ref}>
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
        >
          <div className="section-label justify-center">
            <FileText className="w-3.5 h-3.5" />
            Resume
          </div>
          <SectionTitle text="Download My Resume" />
          <div className="divider mx-auto" />
          <p className="section-description mx-auto">
            A comprehensive overview of my skills, projects, experience, and education — ready to impress.
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">

            {/* Left: Document Preview Card */}
            <motion.div
              className="lg:col-span-3"
              initial={{ opacity: 0, x: -30 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="card overflow-hidden p-0">
                {/* Document header */}
                <div className="bg-gradient-to-r from-indigo-600 via-purple-700 to-indigo-800 p-6 relative overflow-hidden">
                  <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")" }} />
                  <div className="relative z-10 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                      <FileText className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="font-black text-white text-2xl">{personalInfo.name}</h3>
                      <p className="text-indigo-200 font-medium">{personalInfo.title}</p>
                      <p className="text-indigo-300 text-xs mt-1">{personalInfo.location} · {personalInfo.email}</p>
                    </div>
                  </div>
                  {/* Document lines decoration */}
                  <div className="absolute bottom-0 right-0 w-32 h-full opacity-10 flex flex-col justify-center gap-2 pr-6">
                    {[80, 60, 90, 50, 70].map((w, i) => (
                      <div key={i} className="h-1 bg-white rounded-full" style={{ width: `${w}%` }} />
                    ))}
                  </div>
                </div>

                {/* Document body preview */}
                <div className="p-6 space-y-4">
                  {/* Top skills preview */}
                  <div>
                    <h4 className="text-xs font-semibold text-[var(--foreground)] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                      Key Skills Preview
                    </h4>
                    <div className="space-y-2">
                      {topSkills.map((skill, i) => (
                        <motion.div
                          key={skill.id}
                          initial={{ width: 0 }}
                          animate={inView ? { width: "100%" } : {}}
                          transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                          className="flex items-center gap-3"
                        >
                          <span className="text-xs font-medium text-[var(--foreground)] w-28 flex-shrink-0">{skill.name}</span>
                          <div className="flex-1 progress-bar">
                            <motion.div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-purple-500"
                              initial={{ width: 0 }}
                              animate={inView ? { width: `${skill.level}%` } : {}}
                              transition={{ duration: 1, delay: 0.5 + i * 0.1, ease: "easeOut" }}
                            />
                          </div>
                          <span className="text-[10px] font-mono text-[var(--muted-foreground)] w-8 text-right">{skill.level}%</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Placeholder lines mimicking resume content */}
                  <div className="pt-2 border-t border-[var(--border)]">
                    <h4 className="text-xs font-semibold text-[var(--foreground)] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                      Experience & Projects
                    </h4>
                    <div className="space-y-2 opacity-40">
                      {[90, 75, 85, 60, 80].map((w, i) => (
                        <div key={i} className="h-2 bg-[var(--muted-foreground)] rounded-full" style={{ width: `${w}%` }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right: CTA + Highlights */}
            <motion.div
              className="lg:col-span-2 space-y-6"
              initial={{ opacity: 0, x: 30 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {/* Highlights */}
              <div className="grid grid-cols-2 gap-3">
                {highlights.map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className="card text-center py-4 hover:border-indigo-500/30">
                    <Icon className={`w-5 h-5 mx-auto mb-2 ${color}`} />
                    <div className="font-black text-[var(--foreground)] text-lg">{value}</div>
                    <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider">{label}</div>
                  </div>
                ))}
              </div>

              {/* Download CTA */}
              <div className="card bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/20 text-center space-y-4">
                <p className="text-sm font-semibold text-[var(--foreground)]">Ready to hire?</p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Download my full resume with all project details, experience, and certifications.
                </p>
                <div className="flex flex-col gap-2">
                  <a
                    href={personalInfo.resumeUrl}
                    download
                    className="btn btn-primary w-full justify-center"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </a>
                  <a
                    href={personalInfo.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary w-full justify-center"
                  >
                    <Eye className="w-4 h-4" />
                    View Online
                  </a>
                </div>
              </div>

              {/* Contact CTA */}
              <p className="text-center text-sm text-[var(--muted-foreground)]">
                Want to discuss?{" "}
                <a
                  href="#contact"
                  onClick={(e) => { e.preventDefault(); scrollToId("contact"); }}
                  className="text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                >
                  Reach out directly <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

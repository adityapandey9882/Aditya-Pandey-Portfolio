"use client";

import SectionTitle from "@/components/ui/section-title";
import { useState, useRef } from "react";
import Link from "next/link";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { Folder, ExternalLink, Star, X, ChevronRight, ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/ui/social-icons";
import { usePortfolio } from "@/lib/portfolio-context";
import { Project } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_COLOR = {
  completed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
  "in-progress": "bg-amber-500/15 text-amber-400 border-amber-500/25",
  planned: "bg-slate-500/15 text-slate-400 border-slate-500/25",
};

const CATEGORY_GRADIENT: Record<string, string> = {
  fullstack: "from-indigo-600 via-purple-600 to-violet-700",
  frontend: "from-cyan-500 via-blue-600 to-indigo-600",
  backend: "from-emerald-500 via-teal-600 to-cyan-700",
  mobile: "from-orange-500 via-red-500 to-rose-600",
  devops: "from-gray-600 via-slate-700 to-zinc-800",
  default: "from-indigo-500 via-purple-600 to-pink-600",
};

const CATEGORY_ICON_BG: Record<string, string> = {
  fullstack: "from-indigo-500/30 to-purple-500/30 border-indigo-500/30",
  frontend: "from-cyan-500/30 to-blue-500/30 border-cyan-500/30",
  backend: "from-emerald-500/30 to-teal-500/30 border-emerald-500/30",
  mobile: "from-orange-500/30 to-red-500/30 border-orange-500/30",
  default: "from-indigo-500/20 to-purple-500/20 border-indigo-500/20",
};

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const gradientKey = project.category in CATEGORY_GRADIENT ? project.category : "default";
  const iconBgKey = project.category in CATEGORY_ICON_BG ? project.category : "default";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4, delay: index * 0.07 }}
      className="card card-depth group relative flex flex-col h-full p-0"
    >
      {/* Gradient header banner */}
      <div data-depth="2" className={cn("relative h-40 flex items-end p-4 overflow-hidden rounded-t-[18px] bg-gradient-to-br", CATEGORY_GRADIENT[gradientKey])}>
        {project.imageUrl && (
          <>
            <img 
              src={project.imageUrl} 
              alt={project.title} 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
            />
            {/* Bottom-weighted scrim keeps the badges readable without dimming the whole image */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10 transition-opacity duration-500 group-hover:opacity-80" />
          </>
        )}
        {/* Light sweep on hover */}
        <div aria-hidden="true" className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent translate-x-0 group-hover:translate-x-[320%] transition-transform duration-[1100ms] ease-out pointer-events-none" />
        {/* Decorative noise */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")" }} />
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {project.featured && (
            <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full">
              <Star className="w-2.5 h-2.5 fill-current text-amber-300" />
              Featured
            </div>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`GitHub for ${project.title}`}
              className="w-7 h-7 rounded-lg bg-white/15 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-white/30 transition-all"
            >
              <GithubIcon className="w-3.5 h-3.5" />
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Live demo for ${project.title}`}
              className="w-7 h-7 rounded-lg bg-white/15 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-white/30 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
        <div className="flex items-end justify-between w-full">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${CATEGORY_ICON_BG[iconBgKey]} border flex items-center justify-center backdrop-blur-sm`}>
            <Folder className="w-5 h-5 text-white" />
          </div>
          <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border bg-black/20 backdrop-blur-sm text-white border-white/20")}>
            {project.status}
          </span>
        </div>
      </div>

      {/* Card body */}
      <div className="p-5 flex flex-col flex-1">
        {/* Content */}
        <h3 data-depth="1" className="font-bold text-[var(--foreground)] text-lg mb-2 leading-snug">{project.title}</h3>
        <p className="text-sm text-[var(--muted-foreground)] leading-relaxed mb-4 flex-1">
          {project.description}
        </p>

        {/* Tech stack */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {project.techStack.slice(0, 5).map((tech) => (
            <span key={tech} className="tech-chip">{tech}</span>
          ))}
          {project.techStack.length > 5 && (
            <span className="tech-chip">+{project.techStack.length - 5}</span>
          )}
        </div>

        {/* Expand toggle + case study */}
        <div className="flex items-center justify-between gap-3 mt-auto">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-xs text-[var(--accent)] font-medium hover:underline cursor-pointer"
            aria-expanded={expanded}
          >
            {expanded ? "Show less" : "View details"}
            <ChevronRight className={cn("w-3.5 h-3.5 transition-transform", expanded && "rotate-90")} />
          </button>
          {project.slug && (
            <Link
              href={`/projects/${project.slug}`}
              className="group/cs inline-flex items-center gap-1 text-xs font-semibold text-[var(--foreground)] px-3 py-1.5 rounded-full border border-[var(--border)] hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-colors"
            >
              Case study
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/cs:translate-x-0.5 group-hover/cs:-translate-y-0.5" />
            </Link>
          )}
        </div>

        {/* Expanded details */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden mt-4"
            >
              <div className="pt-4 border-t border-[var(--border)] space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-[var(--foreground)] uppercase tracking-wider mb-2">
                    Problem Solved
                  </h4>
                  <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                    {project.problemSolved}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[var(--foreground)] uppercase tracking-wider mb-2">
                    Key Features
                  </h4>
                  <ul className="space-y-1">
                    {project.features.slice(0, 4).map((feat, i) => (
                      <li key={i} className="text-xs text-[var(--muted-foreground)] flex items-start gap-1.5">
                        <span className="text-indigo-400 mt-0.5">›</span>
                        {feat}
                      </li>
                    ))}
                    {project.features.length > 4 && (
                      <li className="text-xs text-[var(--muted-foreground)]">
                        + {project.features.length - 4} more features
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}

export default function ProjectsSection() {
  const { data } = usePortfolio();
  const [filter, setFilter] = useState<"all" | "featured" | Project["category"]>("all");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const filters = [
    { key: "all", label: "All" },
    { key: "featured", label: "Featured" },
    { key: "fullstack", label: "Full Stack" },
    { key: "frontend", label: "Frontend" },
    { key: "backend", label: "Backend" },
  ] as const;

  const filtered = data.projects.filter((p) => {
    if (filter === "all") return true;
    if (filter === "featured") return p.featured;
    return p.category === filter;
  });

  return (
    <section id="projects" className="section-padding bg-[var(--muted)]/20" aria-label="Projects">
      <div className="container" ref={ref}>
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label justify-center">
            <Folder className="w-3.5 h-3.5" />
            Projects
          </div>
          <SectionTitle text="Things I've Built" />
          <div className="divider mx-auto" />
          <p className="section-description mx-auto">
            A selection of projects spanning enterprise software, real-time applications, and e-commerce platforms.
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative z-0 flex flex-wrap justify-center gap-2 mb-10"
          role="group"
          aria-label="Project filters"
        >
          {filters.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key as typeof filter)}
              aria-pressed={filter === key}
              className={cn(
                "relative flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 border",
                filter === key
                  ? "text-white border-transparent"
                  : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-indigo-500/40 hover:text-[var(--foreground)]"
              )}
            >
              {filter === key && (
                <motion.span
                  layoutId="project-filter-pill"
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 shadow-[0_8px_24px_-8px_rgba(99,102,241,0.8)]"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{label}</span>
              {filter !== key && <span className="text-xs opacity-50">({
                key === "all" ? data.projects.length :
                key === "featured" ? data.projects.filter(p => p.featured).length :
                data.projects.filter(p => p.category === key).length
              })</span>}
            </button>
          ))}
          {filter !== "all" && (
            <button
              onClick={() => setFilter("all")}
              className="flex items-center gap-1 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] px-3 py-2 transition-colors"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </motion.div>

        {/* Project grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, i) => (
              <ProjectCard key={project.id} project={project} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-[var(--muted-foreground)]">
            No projects in this category yet.
          </div>
        )}
      </div>
    </section>
  );
}

"use client";

import SectionTitle from "@/components/ui/section-title";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { BookOpen, ArrowRight, Clock, Tag } from "lucide-react";
import { usePortfolio } from "@/lib/portfolio-context";
import { formatDate } from "@/lib/utils";

// Cover gradient per category (falls back to indigo)
const COVER: Record<string, string> = {
  backend: "from-indigo-600 via-violet-600 to-purple-700",
  frontend: "from-cyan-500 via-sky-600 to-indigo-600",
  database: "from-emerald-500 via-teal-600 to-cyan-700",
  devops: "from-amber-500 via-orange-600 to-rose-600",
  career: "from-pink-500 via-fuchsia-600 to-purple-700",
};
const coverFor = (category: string) => COVER[category.toLowerCase().split(/\s|&|\//)[0]] ?? "from-indigo-600 via-purple-600 to-fuchsia-600";

export default function BlogSection() {
  const { data } = usePortfolio();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="blog" className="section-padding bg-[var(--muted)]/20" aria-label="Blog posts">
      <div className="container" ref={ref}>
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
        >
          <div className="section-label justify-center">
            <BookOpen className="w-3.5 h-3.5" />
            Blog
          </div>
          <SectionTitle text="Technical Writings" />
          <div className="divider mx-auto" />
          <p className="section-description mx-auto">
            Insights on software engineering, backend development, and lessons from building real-world applications.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.blogPosts.map((post, i) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="card card-depth group flex flex-col p-0 hover:border-indigo-500/30"
            >
              {/* Cover */}
              <div data-depth="2" className={`relative h-32 rounded-t-[18px] overflow-hidden bg-gradient-to-br ${coverFor(post.category)}`}>
                <div aria-hidden="true" className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.6),transparent_45%)]" />
                <div aria-hidden="true" className="absolute inset-0 opacity-[0.18] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(180deg,#000,transparent)]" />
                {/* Big index number as a graphic */}
                <span aria-hidden="true" className="absolute -bottom-6 right-3 font-display text-[6.5rem] font-bold leading-none text-white/15 transition-transform duration-700 group-hover:-translate-y-2 group-hover:scale-105">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-black/25 border border-white/20 text-white text-[10px] font-semibold uppercase tracking-wider">
                    {post.category}
                  </span>
                  {post.featured && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/90 text-amber-950 text-[10px] font-bold uppercase tracking-wider">Featured</span>
                  )}
                </div>
                {/* Light sweep */}
                <div aria-hidden="true" className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:translate-x-[320%] transition-transform duration-[1100ms] ease-out" />
              </div>

              <div className="p-5 flex flex-col flex-1">
              {/* Title (its link stretches over the whole card) */}
              <h3 data-depth="1" className="font-bold text-[var(--foreground)] text-base leading-snug mb-3 group-hover:text-[var(--accent)] transition-colors flex-1">
                {post.url ? (
                  <a href={post.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 after:content-[''] after:rounded-[18px]">
                    {post.title}
                  </a>
                ) : (
                  post.title
                )}
              </h3>

              {/* Excerpt */}
              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed mb-4 line-clamp-3">
                {post.excerpt}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {post.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="flex items-center gap-1 tech-chip">
                    <Tag className="w-2.5 h-2.5" />
                    {tag}
                  </span>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-[var(--border)] mt-auto">
                <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
                  <span>{formatDate(post.publishedAt)}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {post.readingTime}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-[var(--accent)] font-medium group-hover:gap-2 transition-all">
                  {post.url ? (
                    <a href={post.url} target="_blank" rel="noopener noreferrer" className="relative z-[1] flex items-center gap-1" tabIndex={-1} aria-hidden="true">
                      Read <ArrowRight className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="flex items-center gap-1 opacity-40">Read <ArrowRight className="w-3 h-3" /></span>
                  )}
                </div>
              </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { BookOpen, ArrowRight, Clock, Tag } from "lucide-react";
import { usePortfolio } from "@/lib/portfolio-context";
import { formatDate } from "@/lib/utils";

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
          <h2 className="section-title">Technical Writings</h2>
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
              className="card group cursor-pointer flex flex-col hover:border-indigo-500/30"
            >
              {/* Category */}
              <div className="flex items-center justify-between mb-4">
                <span className="badge badge-accent text-[10px]">{post.category}</span>
                {post.featured && (
                  <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider">Featured</span>
                )}
              </div>

              {/* Title */}
              <h3 className="font-bold text-[var(--foreground)] text-base leading-snug mb-3 group-hover:text-[var(--accent)] transition-colors flex-1">
                {post.url ? (
                  <a href={post.url} target="_blank" rel="noopener noreferrer">{post.title}</a>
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
                    <a href={post.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                      Read <ArrowRight className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="flex items-center gap-1 opacity-40">Read <ArrowRight className="w-3 h-3" /></span>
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

"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Award, ExternalLink, Calendar } from "lucide-react";
import { usePortfolio } from "@/lib/portfolio-context";

export default function CertificationsSection() {
  const { data } = usePortfolio();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="certifications" className="section-padding" aria-label="Certifications">
      <div className="container" ref={ref}>
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label justify-center">
            <Award className="w-3.5 h-3.5" />
            Certifications
          </div>
          <h2 className="section-title">Credentials & Certifications</h2>
          <div className="divider mx-auto" />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data.certifications.map((cert, i) => (
            <motion.article
              key={cert.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="card flex flex-col group relative overflow-hidden"
            >
              {/* Top accent bar */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/20 flex items-center justify-center mb-4">
                <Award className="w-5 h-5 text-amber-400" />
              </div>

              <h3 className="font-bold text-[var(--foreground)] text-sm leading-snug mb-2 flex-1">
                {cert.title}
              </h3>

              <div className="mt-auto space-y-2">
                <p className="text-xs font-semibold text-indigo-400">{cert.issuer}</p>

                <div className="flex items-center gap-1.5 text-[10px] text-[var(--muted-foreground)]">
                  <Calendar className="w-3 h-3" />
                  {cert.date}
                </div>

                {cert.description && (
                  <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed line-clamp-2">
                    {cert.description}
                  </p>
                )}

                {cert.credentialId && (
                  <p className="text-[10px] text-[var(--muted-foreground)] font-mono">
                    ID: {cert.credentialId}
                  </p>
                )}

                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors mt-1"
                    aria-label={`View ${cert.title} credential`}
                  >
                    <ExternalLink className="w-3 h-3" />
                    View Certificate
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

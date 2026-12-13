"use client";

import SectionTitle from "@/components/ui/section-title";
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
          <SectionTitle text="Credentials & Certifications" />
          <div className="divider mx-auto" />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data.certifications.map((cert, i) => (
            <motion.article
              key={cert.id}
              initial={{ opacity: 0, y: 40, rotateX: 14, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: (i % 4) * 0.09, ease: [0.22, 1, 0.36, 1] }}
              className="card holo-card flex flex-col group relative overflow-hidden"
            >
              {/* Holographic sheen that sweeps across on hover */}
              <div aria-hidden="true" className="holo-sheen" />

              <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/20 flex items-center justify-center mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
                <span aria-hidden="true" className="absolute inset-0 rounded-xl bg-amber-400/30 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <Award className="relative w-5 h-5 text-amber-400" />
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

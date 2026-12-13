"use client";

import Link from "next/link";
import { Mail, Code2, Heart, ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedInIcon, TwitterXIcon } from "@/components/ui/social-icons";
import { motion } from "framer-motion";
import { usePortfolio } from "@/lib/portfolio-context";

export default function Footer() {
  const { data } = usePortfolio();
  const { personalInfo, socialLinks } = data;
  const year = new Date().getFullYear();

  const socials = [
    { Icon: GithubIcon, href: socialLinks.github, label: "GitHub" },
    { Icon: LinkedInIcon, href: socialLinks.linkedin, label: "LinkedIn" },
    { Icon: TwitterXIcon, href: socialLinks.twitter || "#", label: "Twitter" },
    { Icon: Mail, href: `mailto:${personalInfo.email}`, label: "Email" },
  ];

  const quickLinks = [
    { label: "About", href: "/#about" },
    { label: "Projects", href: "/#projects" },
    { label: "Skills", href: "/#skills" },
    { label: "Experience", href: "/#experience" },
    { label: "Contact", href: "/#contact" },
  ];

  return (
    <footer className="relative border-t border-[var(--border)] bg-[var(--card)] overflow-hidden" role="contentinfo">
      <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/5 to-transparent pointer-events-none" />

      <div className="container py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5 group w-fit">
              <div className="h-[48px] w-auto flex-shrink-0 flex items-center justify-center">
                <img src="/images/logo.png" alt="Logo" className="h-full w-auto object-contain" />
              </div>
              <span className="font-bold text-xl text-[var(--foreground)]">
                {personalInfo.name}<span className="gradient-text">.</span>
              </span>
            </Link>
            <p className="text-[var(--muted-foreground)] text-sm leading-relaxed max-w-xs">
              Full Stack Developer building scalable software with Java, Spring Boot &amp; React. Open to exciting opportunities.
            </p>
            <div className="flex items-center gap-2 pt-2">
              {socials.map(({ Icon, href, label }) => (
                <motion.a key={label} href={href}
                  target={href.startsWith("mailto") ? undefined : "_blank"}
                  rel="noopener noreferrer" aria-label={label}
                  whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}
                  className="w-9 h-9 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors duration-200">
                  <Icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-semibold text-[var(--foreground)] mb-4 text-sm uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-[var(--muted-foreground)] hover:text-[var(--accent)] transition-colors flex items-center gap-1.5 group">
                    <span className="w-1 h-1 rounded-full bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Availability */}
          <div>
            <h3 className="font-semibold text-[var(--foreground)] mb-4 text-sm uppercase tracking-wider">Availability</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                </span>
                <span className="text-sm text-[var(--foreground)]">Available for opportunities</span>
              </div>
              <p className="text-sm text-[var(--muted-foreground)]">Open to Software Developer, Full Stack, and Backend roles.</p>
              <a href={`mailto:${personalInfo.email}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline">
                Get in touch <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Giant wordmark: outlined name, lit by a gradient that follows the pointer */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="footer-wordmark mt-14 select-none"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--wx", `${e.clientX - r.left}px`);
            e.currentTarget.style.setProperty("--wy", `${e.clientY - r.top}px`);
          }}
        >
          <span className="footer-wordmark-outline">{personalInfo.name}</span>
          <span className="footer-wordmark-fill">{personalInfo.name}</span>
        </motion.div>

        <div className="mt-6 pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--muted-foreground)] flex items-center gap-1 flex-wrap">
            © {year}{" "}
            <span className="font-semibold text-[var(--foreground)]">{personalInfo.name}</span>
            {" "}· Crafted with{" "}
            <Heart className="w-3.5 h-3.5 text-red-500 inline fill-current" />{" "}
            &amp; lots of ☕
          </p>
          <Link href="/admin" className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
            Admin Panel →
          </Link>
        </div>
      </div>
    </footer>
  );
}

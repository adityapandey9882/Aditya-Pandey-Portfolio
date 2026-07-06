"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import {
  Moon,
  Sun,
  Menu,
  X,
  Code2,
  ExternalLink,
  GraduationCap,
  Award,
  BookOpen,
  ChevronDown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePortfolio } from "@/lib/portfolio-context";
import { GithubIcon, LinkedInIcon } from "@/components/ui/social-icons";


const primaryLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

const dropdownLinks = [
  { label: "Education", href: "#education", Icon: GraduationCap },
  { label: "Certifications", href: "#certifications", Icon: Award },
  { label: "Blog", href: "#blog", Icon: BookOpen },
];

const allNavLinks = [
  ...primaryLinks,
  ...dropdownLinks.map(({ label, href }) => ({ label, href })),
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  const { theme, setTheme } = useTheme();
  const { data } = usePortfolio();
  const { personalInfo, socialLinks } = data;

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 20);

    const sectionIds = allNavLinks.map((l) => l.href.replace("#", ""));
    let found = false;
    for (const id of [...sectionIds].reverse()) {
      const el = document.getElementById(id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.45) {
          setActiveSection(id);
          found = true;
          break;
        }
      }
    }
    // If nothing found (at very top), default to "home"
    if (!found && window.scrollY < 80) {
      setActiveSection("home");
    }
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // Handle click outside dropdown
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".more-dropdown-container")) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, [dropdownOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    setDropdownOpen(false);
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isDropdownActive = dropdownLinks.some(
    (l) => activeSection === l.href.replace("#", "")
  );

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 pointer-events-none",
          scrolled ? "pt-3" : "pt-5"
        )}
        role="banner"
      >
        <div className="container flex justify-center">
          <div
            className={cn(
              "w-full max-w-5xl flex items-center justify-between pointer-events-auto rounded-full transition-all duration-300 px-6 py-2 border",
              scrolled
                ? "glass border-[var(--border)] shadow-[0_10px_30px_-10px_rgba(99,102,241,0.2)] bg-[rgba(255,255,255,0.75)] dark:bg-[rgba(3,7,12,0.75)]"
                : "bg-transparent border-transparent shadow-none"
            )}
          >
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 group"
              aria-label="Aditya Pandey Portfolio Home"
            >
              <div className="w-8.5 h-8.5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:shadow-indigo-500/40 transition-shadow duration-300">
                <Code2 className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="font-bold text-[var(--foreground)] text-base hidden sm:block">
                Aditya<span className="gradient-text">.</span>
              </span>
            </Link>

            {/* Desktop nav */}
            <nav
              className="hidden lg:flex items-center gap-0.5 relative"
              aria-label="Main navigation"
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {primaryLinks.map((link, idx) => {
                const isActive = activeSection === link.href.replace("#", "");
                return (
                  <button
                    key={link.href}
                    onClick={() => handleNavClick(link.href)}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    className={cn(
                      "px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 relative cursor-pointer",
                      isActive
                        ? "text-[var(--accent)] font-semibold"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {/* Hover Pill Background */}
                    <AnimatePresence>
                      {hoveredIndex === idx && (
                        <motion.span
                          layoutId="hover-pill"
                          className="absolute inset-0 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full -z-10"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ type: "spring", stiffness: 380, damping: 28 }}
                        />
                      )}
                    </AnimatePresence>

                    {/* Active Underdot */}
                    {isActive && (
                      <motion.span
                        layoutId="active-dot"
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--accent)] shadow-[0_0_8px_rgba(99,102,241,0.8)]"
                        transition={{ type: "spring", stiffness: 380, damping: 28 }}
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </button>
                );
              })}

              {/* More Dropdown Trigger */}
              <div
                className="relative more-dropdown-container"
                onMouseEnter={() => {
                  setDropdownOpen(true);
                  setHoveredIndex(primaryLinks.length);
                }}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <button
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 flex items-center gap-1 cursor-pointer relative",
                    isDropdownActive
                      ? "text-[var(--accent)] font-semibold"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  )}
                >
                  {/* Hover Pill Background */}
                  <AnimatePresence>
                    {hoveredIndex === primaryLinks.length && (
                      <motion.span
                        layoutId="hover-pill"
                        className="absolute inset-0 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full -z-10"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: "spring", stiffness: 380, damping: 28 }}
                      />
                    )}
                  </AnimatePresence>

                  {/* Active Underdot */}
                  {isDropdownActive && (
                    <motion.span
                      layoutId="active-dot"
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--accent)] shadow-[0_0_8px_rgba(99,102,241,0.8)]"
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-0.5">
                    More
                    <ChevronDown className={cn("w-3 h-3 transition-transform duration-200", dropdownOpen && "rotate-180")} />
                  </span>
                </button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-1.5 w-44 rounded-2xl border border-[var(--border)] p-1.5 shadow-xl z-50 bg-[rgba(255,255,255,0.85)] dark:bg-[rgba(15,23,42,0.85)] backdrop-blur-xl"
                    >
                      {dropdownLinks.map((link) => {
                        const Icon = link.Icon;
                        const isActive = activeSection === link.href.replace("#", "");
                        return (
                          <button
                            key={link.href}
                            onClick={() => handleNavClick(link.href)}
                            className={cn(
                              "w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-medium transition-all text-left cursor-pointer",
                              isActive
                                ? "bg-[var(--accent-subtle)] text-[var(--accent)]"
                                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]"
                            )}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {link.label}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>

            {/* Right side actions */}
            <div className="flex items-center gap-1.5 pointer-events-auto">
              {/* Social links - visible on large screens */}
              <div className="hidden xl:flex items-center gap-1 mr-1">
                <a
                  href={socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7.5 h-7.5 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-all duration-200"
                  aria-label="GitHub"
                >
                  <GithubIcon className="w-3.5 h-3.5" />
                </a>
                <a
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7.5 h-7.5 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-all duration-200"
                  aria-label="LinkedIn"
                >
                  <LinkedInIcon className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Hire Me CTA */}
              <button
                onClick={() => {
                  const el = document.getElementById("contact");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-105 transition-all duration-200 cursor-pointer border-0"
              >
                <ExternalLink className="w-3 h-3" />
                Hire Me
              </button>

              {/* Theme toggle */}
              {mounted && (
                <button
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-all duration-200 cursor-pointer"
                  aria-label="Toggle theme"
                >
                  {theme === "dark" ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>
              )}

              {/* Mobile menu toggle */}
              <button
                className="lg:hidden w-8 h-8 rounded-full flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-all duration-200 cursor-pointer"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle mobile menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Blurred Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />

            {/* Slide-out Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed top-0 right-0 bottom-0 w-76 max-w-[80vw] z-50 bg-[rgba(255,255,255,0.85)] dark:bg-[rgba(3,7,18,0.85)] backdrop-blur-2xl border-l border-[var(--border)] shadow-2xl p-6 flex flex-col justify-between lg:hidden"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                  <span className="font-bold text-[var(--foreground)] text-base">
                    Navigation<span className="gradient-text">.</span>
                  </span>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="w-8 h-8 rounded-full bg-[var(--muted)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                  >
                    <X className="w-4.5 h-4.5" />
                  </button>
                </div>

                {/* Staggered Links */}
                <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
                  {allNavLinks.map((link) => {
                    const isActive = activeSection === link.href.replace("#", "");
                    return (
                      <button
                        key={link.href}
                        onClick={() => handleNavClick(link.href)}
                        className={cn(
                          "w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-between cursor-pointer",
                          isActive
                            ? "bg-[var(--accent-subtle)] text-[var(--accent)]"
                            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]"
                        )}
                      >
                        <span>{link.label}</span>
                        {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom details */}
              <div className="space-y-4 pt-6 border-t border-[var(--border)]">
                <div className="text-[11px] text-[var(--muted-foreground)]">
                  <p className="font-semibold text-[var(--foreground)] mb-1">Let's connect</p>
                  <a href={`mailto:${personalInfo.email}`} className="hover:underline">
                    {personalInfo.email}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <a
                    href={socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-xl bg-[var(--muted)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                  >
                    <GithubIcon className="w-4.5 h-4.5" />
                  </a>
                  <a
                    href={socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-xl bg-[var(--muted)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                  >
                    <LinkedInIcon className="w-4.5 h-4.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

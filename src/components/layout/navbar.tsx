"use client";

import { scrollToId } from "@/lib/smooth-scroll";
import { useState, useEffect, useRef } from "react";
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
import { usePathname, useRouter } from "next/navigation";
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
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { data } = usePortfolio();
  const { personalInfo, socialLinks } = data;

  const [logoTapCount, setLogoTapCount] = useState(0);
  const logoTapTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const handleLogoClick = (e: React.MouseEvent) => {
    const requiredClicks = parseInt(
      (typeof window !== "undefined" && localStorage.getItem("admin_gesture_clicks")) || "6",
      10
    );

    setLogoTapCount((prev) => {
      const next = prev + 1;
      if (next >= requiredClicks) {
        e.preventDefault();
        router.push("/admin?unlock=aditya");
        return 0;
      }
      return next;
    });

    if (logoTapTimeout.current) clearTimeout(logoTapTimeout.current);
    logoTapTimeout.current = setTimeout(() => {
      setLogoTapCount(0);
    }, 1500);
  };

  // "Scrolled" style: reading scrollY is cheap and doesn't force layout.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active link: an IntersectionObserver watches a thin line at 45% of the
  // viewport. (This used to call getBoundingClientRect on every section on
  // every scroll event, forcing a layout each frame and making scrolling jerky.)
  useEffect(() => {
    if (pathname !== "/") return;
    const ids = allNavLinks.map((l) => l.href.replace("#", ""));
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActiveSection(e.target.id);
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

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
    if (pathname === "/") {
      const id = href.replace("#", "");
      scrollToId(id);
    } else {
      router.push("/" + href);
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
          "fixed top-0 left-0 right-0 z-50 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none",
          scrolled ? "py-3" : "py-5"
        )}
        role="banner"
      >
        <div className="container flex justify-center">
          <div
            className={cn(
              "w-full flex items-center justify-between gap-3 lg:gap-6 pointer-events-auto rounded-2xl border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              scrolled
                ? "max-w-5xl px-4 sm:px-5 py-2 border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] bg-[color-mix(in_srgb,var(--background)_82%,transparent)] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_12px_40px_-12px_rgba(0,0,0,0.45)]"
                : "max-w-6xl px-5 sm:px-6 py-1 border-transparent bg-transparent"
            )}
          >
            {/* Logo */}
            <Link
              href="/"
              onClick={handleLogoClick}
              className="flex items-center gap-3 group shrink-0"
              aria-label="Aditya Pandey Portfolio Home"
            >
              <div className="h-[36px] sm:h-[40px] w-auto flex-shrink-0 flex items-center justify-center">
                <img src="/images/logo.png" alt="Logo" className="h-full w-auto object-contain" />
              </div>
              <span className="font-bold text-[var(--foreground)] text-base whitespace-nowrap shrink-0 hidden sm:inline-block">
                {personalInfo.name}<span className="gradient-text">.</span>
              </span>
            </Link>

            {/* Desktop nav */}
            <nav
              className="hidden lg:flex items-center gap-1 xl:gap-1.5 relative shrink"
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
                      "px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 relative cursor-pointer whitespace-nowrap",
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
                    "px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 flex items-center gap-1 cursor-pointer relative whitespace-nowrap",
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
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 pointer-events-auto">
              {/* Social links - visible on large screens */}
              <div className="hidden xl:flex items-center gap-1.5 mr-0.5">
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
                onClick={() => scrollToId("contact")}
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_0_0_1px_rgba(99,102,241,0.5),0_6px_20px_-6px_rgba(99,102,241,0.7)] hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_0_0_1px_rgba(129,140,248,0.7),0_10px_28px_-6px_rgba(99,102,241,0.85)] transition-all duration-300 cursor-pointer border-0 shrink-0"
              >
                <ExternalLink className="w-3 h-3" />
                Hire Me
              </button>

              {/* Theme toggle */}
              {mounted && (
                <button
                  onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-all duration-200 cursor-pointer"
                  aria-label="Toggle theme"
                >
                  {resolvedTheme === "dark" ? (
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
                  <p className="font-semibold text-[var(--foreground)] mb-1">Let&apos;s connect</p>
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

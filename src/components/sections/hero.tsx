"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { motion, type Variants } from "framer-motion";
import { Download, ArrowRight, Terminal, Sparkles, Mail, Code2, Server, Layers } from "lucide-react";
import { GithubIcon, LinkedInIcon } from "@/components/ui/social-icons";
import { usePortfolio } from "@/lib/portfolio-context";

const TYPING_TITLES = [
  "Full Stack Developer",
  "Java Spring Boot Engineer",
  "React / Next.js Developer",
  "Backend API Specialist",
  "Problem Solver",
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

// Floating tech chips with brand colors
const TECH_CHIPS = [
  { label: "Java", pos: "top-2 right-2", delay: 0, color: "from-orange-500/20 to-red-500/20 border-orange-500/30 text-orange-400", dot: "bg-orange-400" },
  { label: "React", pos: "bottom-10 right-0", delay: 0.5, color: "from-cyan-500/20 to-blue-500/20 border-cyan-500/30 text-cyan-400", dot: "bg-cyan-400" },
  { label: "Spring", pos: "top-14 -left-2", delay: 1, color: "from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-400", dot: "bg-green-400" },
  { label: "MySQL", pos: "bottom-2 left-6", delay: 1.5, color: "from-blue-500/20 to-indigo-500/20 border-blue-500/30 text-blue-400", dot: "bg-blue-400" },
];

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

export default function HeroSection() {
  const { data } = usePortfolio();
  const { personalInfo, socialLinks, heroContent } = data;
  const showProfileBlock = heroContent.showProfileBlock !== false;

  const typingTitles = useMemo(() => {
    return (heroContent.typingTitles && heroContent.typingTitles.length > 0)
      ? heroContent.typingTitles
      : TYPING_TITLES;
  }, [heroContent.typingTitles]);

  const [titleIdx, setTitleIdx] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting">("typing");
  const [charIdx, setCharIdx] = useState(0);
  const animRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setParticles(
      Array.from({ length: 10 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 1,
        duration: Math.random() * 8 + 6,
        delay: Math.random() * 4,
        opacity: Math.random() * 0.3 + 0.1,
      }))
    );
  }, []);

  useEffect(() => {
    const currentTitle = typingTitles[titleIdx] || "";
    let timeout: ReturnType<typeof setTimeout>;

    if (phase === "typing") {
      if (charIdx < currentTitle.length) {
        timeout = setTimeout(() => {
          setDisplayText(currentTitle.slice(0, charIdx + 1));
          setCharIdx((c) => c + 1);
        }, 65);
      } else {
        timeout = setTimeout(() => setPhase("pausing"), 2000);
      }
    } else if (phase === "pausing") {
      timeout = setTimeout(() => setPhase("deleting"), 0);
    } else {
      if (charIdx > 0) {
        timeout = setTimeout(() => {
          setDisplayText(currentTitle.slice(0, charIdx - 1));
          setCharIdx((c) => c - 1);
        }, 35);
      } else {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTitleIdx((i) => (i + 1) % typingTitles.length);
        setPhase("typing");
        return;
      }
    }
    animRef.current = timeout;
    return () => clearTimeout(timeout);
  }, [phase, charIdx, titleIdx, typingTitles]);

  const socials = [
    { Icon: GithubIcon, href: socialLinks.github, label: "GitHub", hoverClass: "hover:text-white hover:bg-gray-800 hover:border-gray-800" },
    { Icon: LinkedInIcon, href: socialLinks.linkedin, label: "LinkedIn", hoverClass: "hover:text-white hover:bg-blue-600 hover:border-blue-600" },
    { Icon: Mail, href: `mailto:${personalInfo.email}`, label: "Email", hoverClass: "hover:text-white hover:bg-indigo-500 hover:border-indigo-500" },
  ];

  return (
    <section id="home" className="relative min-h-screen flex flex-col overflow-hidden bg-[var(--background)]" aria-label="Hero section">
      {/* Animated particle background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Gradient orbs */}
        <div className="orb orb-primary w-[700px] h-[700px] -top-60 -left-60 opacity-20 dark:opacity-25" />
        <div className="orb orb-secondary w-[600px] h-[600px] -bottom-40 -right-40 opacity-15 dark:opacity-20" />
        <div className="orb orb-cyan w-[400px] h-[400px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 dark:opacity-10" />

        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage: `linear-gradient(rgba(99,102,241,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.6) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />

        {/* Floating particles */}
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-indigo-400 dark:bg-indigo-300"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
            }}
            animate={{ y: [0, -20, 0], opacity: [p.opacity, p.opacity * 0.4, p.opacity] }}
            transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
          />
        ))}
      </div>

      {/* Spacer for fixed navbar */}
      <div className="h-20 lg:h-24 flex-shrink-0" />

      {/* Centered content wrapper */}
      <div className="flex-1 flex items-center justify-center w-full">
        <div className="container relative z-10 py-12 lg:py-16">
        <div className={`flex flex-col ${showProfileBlock ? "lg:flex-row items-center gap-12 lg:gap-20" : "items-center text-center max-w-4xl mx-auto"}`}>
          {/* Text */}
          <motion.div
            className={`flex-1 ${showProfileBlock ? "text-center lg:text-left" : "text-center"}`}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants} className={`flex items-center mb-6 ${showProfileBlock ? "justify-center lg:justify-start" : "justify-center"}`}>
              <span className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 dark:text-indigo-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                Open to opportunities — Let&apos;s build together
              </span>
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--foreground)] mb-2">
              Hi, I&apos;m{" "}
              <span className="gradient-text">{personalInfo.name}</span>
            </motion.h1>

            <motion.div variants={itemVariants} className={`text-lg sm:text-2xl md:text-3xl font-bold text-[var(--muted-foreground)] mb-6 h-10 flex items-center ${showProfileBlock ? "justify-center lg:justify-start" : "justify-center"}`}>
              <span>{displayText}</span>
              <span className="ml-1 w-0.5 h-7 bg-indigo-500 inline-block animate-blink" aria-hidden="true" />
            </motion.div>

            <motion.p variants={itemVariants} className={`text-sm sm:text-base md:text-lg text-[var(--muted-foreground)] leading-relaxed mb-8 ${showProfileBlock ? "max-w-xl mx-auto lg:mx-0" : "max-w-2xl mx-auto"}`}>
              {heroContent.description}
            </motion.p>

            <motion.div variants={itemVariants} className={`flex flex-col sm:flex-row gap-3 mb-10 ${showProfileBlock ? "justify-center lg:justify-start" : "justify-center"}`}>
              <a href="#projects" className="btn btn-primary"
                onClick={e => { e.preventDefault(); document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" }); }}>
                <Sparkles className="w-4 h-4" />
                {heroContent.ctaPrimary}
                <ArrowRight className="w-4 h-4" />
              </a>
              <a href={personalInfo.resumeUrl} download className="btn btn-secondary">
                <Download className="w-4 h-4" />
                {heroContent.ctaSecondary}
              </a>
              <a href="#contact" className="btn btn-ghost"
                onClick={e => { e.preventDefault(); document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }); }}>
                {heroContent.ctaTertiary}
              </a>
            </motion.div>

            <motion.div variants={itemVariants} className={`flex items-center gap-3 ${showProfileBlock ? "justify-center lg:justify-start" : "justify-center"}`}>
              <span className="text-xs text-[var(--muted-foreground)] font-medium uppercase tracking-wider">Find me on</span>
              <div className="flex items-center gap-2">
                {socials.map(({ Icon, href, label, hoverClass }) => (
                  <motion.a key={label} href={href}
                    target={href.startsWith("mailto") ? undefined : "_blank"}
                    rel="noopener noreferrer" aria-label={label}
                    whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}
                    className={`w-10 h-10 rounded-xl border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] transition-all duration-200 ${hoverClass}`}>
                    <Icon className="w-4 h-4" />
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Premium Avatar Visual */}
          {showProfileBlock && (
            <motion.div
              className="flex-shrink-0 relative"
              initial={{ opacity: 0, scale: 0.8, x: 40 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <div className="relative w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96">
                {/* Outer glow ring */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent blur-2xl" />

                {/* Rotating dashed rings */}
                <motion.div className="absolute inset-0 rounded-full border-2 border-dashed border-indigo-500/20"
                  animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} />
                <motion.div className="absolute inset-6 rounded-full border border-dashed border-purple-500/20"
                  animate={{ rotate: -360 }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }} />
                <motion.div className="absolute inset-12 rounded-full border border-dotted border-cyan-500/15"
                  animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} />

                {/* Avatar core */}
                <div className="absolute inset-16 rounded-full overflow-hidden shadow-2xl shadow-indigo-500/30 flex items-center justify-center bg-slate-900">
                  {personalInfo.avatar ? (
                    <img
                      src={personalInfo.avatar}
                      alt={personalInfo.name}
                      className="w-full h-full object-cover"
                      style={{ objectPosition: "50% 25%" }}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                  ) : (
                    /* Gradient background with initials fallback */
                    <div className="w-full h-full bg-gradient-to-br from-indigo-600 via-purple-700 to-indigo-900 flex flex-col items-center justify-center relative">
                      {/* Code icon grid decoration */}
                      <div className="absolute inset-0 opacity-10">
                        <div className="grid grid-cols-4 gap-1 p-2 h-full">
                          {Array.from({ length: 16 }).map((_, i) => (
                            <div key={i} className="rounded bg-white/20" />
                          ))}
                        </div>
                      </div>

                      {/* Icons row */}
                      <div className="flex items-center gap-2 mb-2 relative z-10">
                        <Code2 className="w-5 h-5 text-indigo-200 opacity-70" />
                        <Server className="w-5 h-5 text-purple-200 opacity-70" />
                        <Layers className="w-5 h-5 text-cyan-200 opacity-70" />
                      </div>

                      {/* Dynamic Initials */}
                      <span className="text-5xl sm:text-6xl font-black text-white select-none relative z-10 drop-shadow-lg tracking-tight">
                        {personalInfo.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                      <span className="text-[10px] text-indigo-200/70 font-mono uppercase tracking-[0.2em] mt-1 relative z-10">
                        {personalInfo.title?.split(" ").slice(0, 2).join(" ") || "Full Stack"}
                      </span>

                      {/* Inner glow */}
                      <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/50 to-transparent" />
                    </div>
                  )}
                </div>

                {/* Animated glowing dot */}
                <motion.div
                  className="absolute top-14 right-14 w-3 h-3 rounded-full bg-green-400 shadow-lg shadow-green-400/50"
                  animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />

                {/* Tech chips with brand colors */}
                {TECH_CHIPS.map(({ label, pos, delay, color, dot }) => (
                  <motion.div key={label} className={`absolute ${pos} flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r ${color} border text-[11px] font-semibold shadow-lg backdrop-blur-sm`}
                    animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, delay, ease: "easeInOut" }}>
                    <span className={`w-1.5 h-1.5 rounded-full ${dot} inline-block`} />
                    {label}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Tech badges */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.9 }}
          className="mt-16 pt-8 border-t border-[var(--border)]">
          <p className="text-xs text-[var(--muted-foreground)] uppercase tracking-widest text-center mb-5 font-medium">Tech Stack</p>
          <div className="flex flex-wrap justify-center gap-2">
            {heroContent.techBadges.map((tech, i) => (
              <motion.span key={tech} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 1 + i * 0.05 }}
                whileHover={{ scale: 1.05, y: -2 }}
                className="tech-chip cursor-default hover:border-indigo-500/50 hover:text-indigo-400 transition-all duration-200">
                <Terminal className="w-2.5 h-2.5" />
                {tech}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>
      </div>

      {/* Scroll indicator */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 cursor-pointer"
        onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })} aria-label="Scroll down">
        <span className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-widest">Scroll</span>
        <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 1.5, repeat: Infinity }}
          className="w-5 h-8 rounded-full border-2 border-[var(--border)] flex items-start justify-center pt-1.5">
          <div className="w-1 h-2 bg-indigo-500 rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
}

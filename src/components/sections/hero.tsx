"use client";

import { scrollToId } from "@/lib/smooth-scroll";
import Magnetic from "@/components/ui/magnetic";
import { useEffect, useState, useRef, useMemo } from "react";
import {
  motion,
  animate,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { Download, ArrowRight, Sparkles, Mail, Code2, Server, Layers } from "lucide-react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { GithubIcon, LinkedInIcon } from "@/components/ui/social-icons";
import { usePortfolio } from "@/lib/portfolio-context";

const TYPING_TITLES = [
  "Full Stack Developer",
  "Java Spring Boot Engineer",
  "React / Next.js Developer",
  "Backend API Specialist",
  "Problem Solver",
];

const EASE = [0.22, 1, 0.36, 1] as const;

// WebGL scene is client-only and loaded after the page is interactive
const HeroScene = dynamic(() => import("@/components/three/hero-scene"), { ssr: false });

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
};

const wordVariants: Variants = {
  hidden: { y: "110%" },
  visible: (i: number) => ({ y: "0%", transition: { duration: 0.9, delay: 0.25 + i * 0.08, ease: EASE } }),
};

const TECH_CHIPS = [
  { label: "Java", pos: "top-6 -right-4 sm:-right-8", delay: 0, dot: "bg-orange-400" },
  { label: "React", pos: "bottom-24 -right-6 sm:-right-12", delay: 0.6, dot: "bg-cyan-400" },
  { label: "Spring Boot", pos: "top-20 -left-6 sm:-left-12", delay: 1.2, dot: "bg-green-400" },
];

/* Counts up from 0 once it scrolls into view */
function CountUp({ value, suffix = "+" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: EASE,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export default function HeroSection() {
  const { data } = usePortfolio();
  const { personalInfo, socialLinks, heroContent, stats } = data;
  const showProfileBlock = heroContent.showProfileBlock !== false;
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  const typingTitles = useMemo(() => {
    return heroContent.typingTitles && heroContent.typingTitles.length > 0
      ? heroContent.typingTitles
      : TYPING_TITLES;
  }, [heroContent.typingTitles]);

  /* ---------- Typing effect ---------- */
  const [titleIdx, setTitleIdx] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting">("typing");
  const [charIdx, setCharIdx] = useState(0);

  useEffect(() => {
    const currentTitle = typingTitles[titleIdx] || "";
    let timeout: ReturnType<typeof setTimeout>;

    if (phase === "typing") {
      if (charIdx < currentTitle.length) {
        timeout = setTimeout(() => {
          setDisplayText(currentTitle.slice(0, charIdx + 1));
          setCharIdx((c) => c + 1);
        }, 60);
      } else {
        timeout = setTimeout(() => setPhase("pausing"), 2200);
      }
    } else if (phase === "pausing") {
      timeout = setTimeout(() => setPhase("deleting"), 0);
    } else {
      if (charIdx > 0) {
        timeout = setTimeout(() => {
          setDisplayText(currentTitle.slice(0, charIdx - 1));
          setCharIdx((c) => c - 1);
        }, 30);
      } else {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTitleIdx((i) => (i + 1) % typingTitles.length);
        setPhase("typing");
        return;
      }
    }
    return () => clearTimeout(timeout);
  }, [phase, charIdx, titleIdx, typingTitles]);

  /* ---------- Pointer-driven spotlight + avatar parallax ---------- */
  const sectionRef = useRef<HTMLElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const tiltY = useSpring(useTransform(px, (v) => v * 16), { stiffness: 70, damping: 18 });
  const tiltX = useSpring(useTransform(py, (v) => v * -12), { stiffness: 70, damping: 18 });
  const chipsX = useSpring(useTransform(px, (v) => v * 14), { stiffness: 80, damping: 20 });
  const chipsY = useSpring(useTransform(py, (v) => v * 14), { stiffness: 80, damping: 20 });

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !sectionRef.current) return;
    const r = sectionRef.current.getBoundingClientRect();
    sectionRef.current.style.setProperty("--sx", `${e.clientX - r.left}px`);
    sectionRef.current.style.setProperty("--sy", `${e.clientY - r.top}px`);
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };

  const scrollTo = scrollToId;

  const socials = [
    { Icon: GithubIcon, href: socialLinks.github, label: "GitHub" },
    { Icon: LinkedInIcon, href: socialLinks.linkedin, label: "LinkedIn" },
    { Icon: Mail, href: `mailto:${personalInfo.email}`, label: "Email" },
  ];

  const heroStats = [
    { value: stats.projectsCompleted, label: "Projects shipped" },
    { value: stats.technologiesUsed, label: "Technologies" },
    { value: stats.githubCommits, label: "Commits" },
  ];

  const nameWords = personalInfo.name.split(" ");
  const align = showProfileBlock ? "justify-center lg:justify-start" : "justify-center";
  const initials = personalInfo.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section
      id="home"
      ref={sectionRef}
      onPointerMove={onPointerMove}
      className="relative min-h-[100svh] flex flex-col overflow-hidden"
      aria-label="Hero section"
    >
      {/* ---------- Background ---------- */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="grid-fade opacity-60" />
        <HeroScene isDark={isDark} alignRight={showProfileBlock} />
        {/* Light beam from the top */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1100px] h-[620px] bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.22),transparent_65%)]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60%] h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />
        {/* Pointer spotlight */}
        <div className="absolute inset-0 hidden md:block bg-[radial-gradient(560px_circle_at_var(--sx,50%)_var(--sy,30%),rgba(129,140,248,0.10),transparent_60%)]" />
        {/* Fade into the next section */}
        <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-b from-transparent to-[var(--background)]" />
      </div>

      {/* Spacer for fixed navbar */}
      <div className="h-24 lg:h-28 short:h-20 flex-shrink-0" />

      <div className="flex-1 flex items-center w-full">
        <div className="container relative z-10 py-10 lg:py-14 short:py-4">
          <div
            className={`flex flex-col ${
              showProfileBlock ? "lg:flex-row items-center gap-16 lg:gap-12 xl:gap-20" : "items-center text-center max-w-4xl mx-auto"
            }`}
          >
            {/* ---------- Copy ---------- */}
            <motion.div
              className={`flex-1 min-w-0 ${showProfileBlock ? "text-center lg:text-left" : "text-center"}`}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.div variants={itemVariants} className={`flex mb-8 short:mb-5 ${align}`}>
                <span className="glass-premium inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full text-xs font-medium text-[var(--muted-foreground)]">
                  <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold uppercase tracking-wider">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                    </span>
                    Available
                  </span>
                  Open to opportunities — let&apos;s build together
                </span>
              </motion.div>

              <h1 className="font-display tracking-[-0.045em] leading-[0.95] mb-6 short:mb-4">
                <motion.span
                  variants={itemVariants}
                  className="block font-serif-accent text-2xl sm:text-3xl lg:text-4xl short:text-3xl text-[var(--muted-foreground)] tracking-normal mb-3 short:mb-1"
                >
                  Hi, I&apos;m
                </motion.span>
                <span className="block text-[clamp(2.9rem,min(8.5vw,12.5svh),6.25rem)] font-bold text-[var(--foreground)]">
                  {nameWords.map((word, i) => (
                    <span key={`${word}-${i}`} className="inline-block overflow-hidden align-bottom pb-[0.08em] mr-[0.22em] last:mr-0">
                      <motion.span
                        className={`inline-block ${i === nameWords.length - 1 ? "text-shimmer" : ""}`}
                        variants={wordVariants}
                        custom={i}
                      >
                        {word}
                      </motion.span>
                    </span>
                  ))}
                </span>
              </h1>

              <motion.div
                variants={itemVariants}
                className={`flex items-center gap-2 mb-6 short:mb-4 h-9 font-mono text-base sm:text-xl text-[var(--foreground)]/85 ${align}`}
                aria-live="polite"
              >
                <span className="text-indigo-400">›</span>
                <span>{displayText}</span>
                <span className="w-[2px] h-6 bg-gradient-to-b from-indigo-400 to-fuchsia-400 inline-block animate-blink" aria-hidden="true" />
              </motion.div>

              <motion.p
                variants={itemVariants}
                className={`text-base sm:text-lg text-[var(--muted-foreground)] leading-relaxed mb-10 short:mb-7 ${
                  showProfileBlock ? "max-w-xl mx-auto lg:mx-0" : "max-w-2xl mx-auto"
                }`}
              >
                {heroContent.description}
              </motion.p>

              <motion.div variants={itemVariants} className={`flex flex-col sm:flex-row items-center gap-3 mb-12 short:mb-8 ${align}`}>
                <Magnetic>
                  <a
                    href="#projects"
                    className="group btn btn-primary btn-lg"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo("projects");
                    }}
                  >
                    <Sparkles className="w-4 h-4" />
                    {heroContent.ctaPrimary}
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                </Magnetic>
                <Magnetic strength={0.18}>
                  <a href={personalInfo.resumeUrl} download className="btn btn-secondary btn-lg">
                    <Download className="w-4 h-4" />
                    {heroContent.ctaSecondary}
                  </a>
                </Magnetic>
                <a
                  href="#contact"
                  className="group inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("contact");
                  }}
                >
                  <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat group-hover:bg-[length:100%_1px] transition-[background-size] duration-500">
                    {heroContent.ctaTertiary}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 -rotate-45 transition-transform duration-300 group-hover:rotate-0" />
                </a>
              </motion.div>

              {/* Stats + socials */}
              <motion.div
                variants={itemVariants}
                className={`flex flex-col sm:flex-row items-center gap-8 sm:gap-10 ${align}`}
              >
                <dl className="flex items-center divide-x divide-[var(--border)]">
                  {heroStats.map(({ value, label }) => (
                    <div key={label} className="px-5 first:pl-0 last:pr-0 text-left">
                      <dt className="sr-only">{label}</dt>
                      <dd className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)]">
                        <CountUp value={value} />
                      </dd>
                      <dd className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted-foreground)] mt-0.5" aria-hidden="true">
                        {label}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="flex items-center gap-2">
                  {socials.map(({ Icon, href, label }) => (
                    <motion.a
                      key={label}
                      href={href}
                      target={href.startsWith("mailto") ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      aria-label={label}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.94 }}
                      className="glass-premium w-11 h-11 rounded-xl flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-indigo-400/40 hover:shadow-[0_0_24px_-6px_rgba(129,140,248,0.7)] transition-[color,border-color,box-shadow] duration-300"
                    >
                      <Icon className="w-4 h-4" />
                    </motion.a>
                  ))}
                </div>
              </motion.div>
            </motion.div>

            {/* ---------- Portrait ---------- */}
            {showProfileBlock && (
              <motion.div
                className="flex-shrink-0 relative [perspective:1100px]"
                initial={{ opacity: 0, scale: 0.92, filter: "blur(12px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
              >
                <motion.div
                  style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d" }}
                  className="relative w-72 sm:w-80 lg:w-[min(22rem,max(16rem,calc((100svh-10rem)*0.8)))] xl:w-[min(25rem,max(16rem,calc((100svh-10rem)*0.8)))] aspect-[4/5]"
                >
                  {/* Glow */}
                  <div className="absolute -inset-10 rounded-[3rem] [transform:translateZ(-80px)] bg-[radial-gradient(closest-side,rgba(129,140,248,0.35),rgba(168,85,247,0.15),transparent)]" />

                  {/* Animated gradient border */}
                  <div className="absolute inset-0 rounded-[2.25rem] p-px conic-ring [transform:translateZ(10px)]">
                    <div className="w-full h-full rounded-[calc(2.25rem-1px)] bg-[var(--background)]" />
                  </div>

                  {/* Portrait */}
                  <div className="absolute inset-[6px] rounded-[2rem] overflow-hidden bg-slate-900 [transform:translateZ(30px)] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
                    {personalInfo.avatar ? (
                      <img
                        src={personalInfo.avatar}
                        alt={personalInfo.name}
                        className="w-full h-full object-cover scale-[1.02]"
                        style={{ objectPosition: "50% 25%" }}
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-600 via-purple-700 to-indigo-950 flex flex-col items-center justify-center">
                        <div className="flex items-center gap-2 mb-3">
                          <Code2 className="w-5 h-5 text-indigo-200/70" />
                          <Server className="w-5 h-5 text-purple-200/70" />
                          <Layers className="w-5 h-5 text-cyan-200/70" />
                        </div>
                        <span className="font-display text-7xl font-bold text-white tracking-tight">{initials}</span>
                      </div>
                    )}
                    {/* Glass sheen + bottom fade */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                    {/* Name plate */}
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 bg-white/10 border border-white/15 backdrop-blur-xl">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{personalInfo.name}</p>
                        <p className="text-[11px] text-white/65 truncate">{personalInfo.title}</p>
                      </div>
                      <span className="flex items-center gap-1.5 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                        Online
                      </span>
                    </div>
                  </div>

                  {/* Floating chips */}
                  <motion.div
                    style={{ x: chipsX, y: chipsY, z: 90, transformStyle: "preserve-3d" }}
                    className="absolute inset-0 pointer-events-none"
                  >
                    {TECH_CHIPS.map(({ label, pos, delay, dot }) => (
                      <motion.div
                        key={label}
                        className={`absolute ${pos} glass-premium flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold text-[var(--foreground)]`}
                        animate={{ y: [0, -8, 0] }}
                        transition={{ duration: 4, repeat: Infinity, delay, ease: "easeInOut" }}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${dot} shadow-[0_0_8px_currentColor]`} />
                        {label}
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
          </div>

          {/* ---------- Tech marquee ---------- */}
          {heroContent.techBadges.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.1, ease: EASE }}
              className="mt-20 short:mt-10"
            >
              <p className="text-[11px] text-[var(--muted-foreground)] uppercase tracking-[0.25em] text-center mb-6 font-medium">
                Tech I work with
              </p>
              <div className="marquee" aria-label="Tech stack">
                {[0, 1].map((copy) => (
                  <ul key={copy} className="marquee-track" aria-hidden={copy === 1}>
                    {heroContent.techBadges.map((tech) => (
                      <li
                        key={tech}
                        className="flex items-center gap-2 whitespace-nowrap px-5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/60 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-indigo-400/40 transition-colors"
                      >
                        <span className="w-1 h-1 rounded-full bg-gradient-to-r from-indigo-400 to-fuchsia-400" />
                        {tech}
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

    </section>
  );
}

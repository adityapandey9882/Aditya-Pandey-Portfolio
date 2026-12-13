"use client";

import SectionTitle from "@/components/ui/section-title";
import { useState, useRef, useEffect, useMemo } from "react";
import { motion, useInView } from "framer-motion";
import { Cpu, Globe, Database, Wrench, Brain, Zap } from "lucide-react";
import { usePortfolio } from "@/lib/portfolio-context";
import { Skill } from "@/types";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { key: "frontend", label: "Frontend", icon: Globe, color: "from-cyan-500 to-blue-500", barColor: "from-cyan-400 to-blue-500" },
  { key: "backend", label: "Backend", icon: Cpu, color: "from-indigo-500 to-violet-600", barColor: "from-indigo-400 to-violet-500" },
  { key: "database", label: "Database", icon: Database, color: "from-emerald-500 to-teal-600", barColor: "from-emerald-400 to-teal-500" },
  { key: "tools", label: "Tools", icon: Wrench, color: "from-amber-500 to-orange-600", barColor: "from-amber-400 to-orange-500" },
  { key: "soft", label: "Soft Skills", icon: Brain, color: "from-pink-500 to-rose-600", barColor: "from-pink-400 to-rose-500" },
] as const;

function getProficiencyLabel(level: number): { label: string; color: string } {
  if (level >= 85) return { label: "Expert", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25" };
  if (level >= 70) return { label: "Advanced", color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/25" };
  return { label: "Intermediate", color: "text-amber-400 bg-amber-500/10 border-amber-500/25" };
}

function SkillBar({ skill, inView, barColor }: { skill: Skill; inView: boolean; barColor: string }) {
  const { label, color } = getProficiencyLabel(skill.level);

  return (
    <div className="group space-y-2">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[var(--foreground)]">{skill.name}</span>
          <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", color)}>
            {label}
          </span>
        </div>
        <span className="text-xs text-[var(--muted-foreground)] font-mono font-semibold">{skill.level}%</span>
      </div>
      <div className="progress-bar">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: inView ? `${skill.level}%` : "0%" }}
          transition={{ duration: 1.3, delay: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
        />
      </div>
    </div>
  );
}

interface Tag {
  id: string;
  name: string;
  category: string;
  x: number;
  y: number;
  z: number;
}

function getTagColors(category: string, isActive: boolean) {
  switch (category) {
    case "frontend":
      return isActive
        ? "bg-cyan-50 dark:bg-cyan-950/40 border-cyan-300 dark:border-cyan-500/50 text-cyan-600 dark:text-cyan-300 shadow-md shadow-cyan-500/10 dark:shadow-[0_0_15px_rgba(6,182,212,0.25)] scale-110"
        : "bg-[var(--card)] border-[var(--border)] text-[var(--muted-foreground)] hover:border-cyan-400 hover:text-cyan-500 hover:shadow-sm";
    case "backend":
      return isActive
        ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-500/50 text-indigo-600 dark:text-indigo-300 shadow-md shadow-indigo-500/10 dark:shadow-[0_0_15px_rgba(99,102,241,0.25)] scale-110"
        : "bg-[var(--card)] border-[var(--border)] text-[var(--muted-foreground)] hover:border-indigo-400 hover:text-indigo-500 hover:shadow-sm";
    case "database":
      return isActive
        ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-500/50 text-emerald-600 dark:text-emerald-300 shadow-md shadow-emerald-500/10 dark:shadow-[0_0_15px_rgba(16,185,129,0.25)] scale-110"
        : "bg-[var(--card)] border-[var(--border)] text-[var(--muted-foreground)] hover:border-emerald-400 hover:text-emerald-500 hover:shadow-sm";
    case "tools":
      return isActive
        ? "bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-500/50 text-amber-600 dark:text-amber-300 shadow-md shadow-amber-500/10 dark:shadow-[0_0_15px_rgba(245,158,11,0.25)] scale-110"
        : "bg-[var(--card)] border-[var(--border)] text-[var(--muted-foreground)] hover:border-amber-400 hover:text-amber-500 hover:shadow-sm";
    case "soft":
      return isActive
        ? "bg-pink-50 dark:bg-pink-950/40 border-pink-300 dark:border-pink-500/50 text-pink-600 dark:text-pink-300 shadow-md shadow-pink-500/10 dark:shadow-[0_0_15px_rgba(236,72,153,0.25)] scale-110"
        : "bg-[var(--card)] border-[var(--border)] text-[var(--muted-foreground)] hover:border-pink-400 hover:text-pink-500 hover:shadow-sm";
    default:
      return isActive
        ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-500/50 text-indigo-600 dark:text-indigo-300 shadow-md shadow-indigo-500/10 dark:shadow-[0_0_15px_rgba(99,102,241,0.25)] scale-110"
        : "bg-[var(--card)] border-[var(--border)] text-[var(--muted-foreground)] hover:border-indigo-400 hover:text-indigo-500 hover:shadow-sm";
  }
}

export function ThreeDTagCloud({
  skills,
  activeCategory,
  onTagClick,
}: {
  skills: Skill[];
  activeCategory: string;
  onTagClick: (category: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tagEls = useRef<(HTMLButtonElement | null)[]>([]);

  const isDraggingRef = useRef(false);
  const prevMouseRef = useRef({ x: 0, y: 0 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const autoSpinAngleRef = useRef(0);

  const R = 135; // sphere radius
  const D = 300; // camera distance

  // Starting positions on a Fibonacci sphere. Only used for the first paint;
  // after that the frame loop owns the positions (kept in a ref, see below).
  const tags = useMemo<Tag[]>(() => {
    const N = skills.length;
    const phi = Math.PI * (3 - Math.sqrt(5)); // golden angle
    return skills.map((skill, i) => {
      const y = N > 1 ? 1 - (i / (N - 1)) * 2 : 0;
      const radius = Math.sqrt(1 - y * y);
      const theta = phi * i;
      return {
        id: skill.id,
        name: skill.name,
        category: skill.category,
        x: Math.cos(theta) * radius * R,
        y: y * R,
        z: Math.sin(theta) * radius * R,
      };
    });
  }, [skills]);

  const project = (t: { x: number; y: number; z: number }) => ({
    transform: `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0) scale(${(D / (D - t.z)).toFixed(3)})`,
    opacity: (0.2 + (0.8 * (t.z + R)) / (2 * R)).toFixed(3),
    zIndex: String(Math.round((t.z + R) * 10)),
  });

  // Frame loop: rotates the sphere by writing styles straight to the DOM.
  // (It used to setState every frame, re-rendering ~30 buttons 60x/second
  // forever, which made the whole page scroll choppily.) Pauses off-screen.
  useEffect(() => {
    const pos = tags.map((t) => ({ x: t.x, y: t.y, z: t.z }));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animId = 0;
    let running = false;

    const update = () => {
      let rx: number;
      let ry: number;
      const v = velocityRef.current;
      if (isDraggingRef.current) {
        ry = -v.x * 0.005;
        rx = v.y * 0.005;
        v.x *= 0.9;
        v.y *= 0.9;
      } else {
        v.x *= 0.95;
        v.y *= 0.95;
        autoSpinAngleRef.current += 0.003;
        const auto = reduced ? 0 : 0.001;
        rx = v.y * 0.005 + auto * Math.sin(autoSpinAngleRef.current);
        ry = -v.x * 0.005 + auto * Math.cos(autoSpinAngleRef.current);
      }
      const cosX = Math.cos(rx), sinX = Math.sin(rx);
      const cosY = Math.cos(ry), sinY = Math.sin(ry);

      for (let i = 0; i < pos.length; i++) {
        const t = pos[i];
        const y1 = t.y * cosX - t.z * sinX;
        const z1 = t.y * sinX + t.z * cosX;
        const x2 = t.x * cosY + z1 * sinY;
        t.z = -t.x * sinY + z1 * cosY;
        t.x = x2;
        t.y = y1;
        const el = tagEls.current[i];
        if (el) {
          const p = project(t);
          el.style.transform = p.transform;
          el.style.opacity = p.opacity;
          el.style.zIndex = p.zIndex;
        }
      }
      animId = requestAnimationFrame(update);
    };

    const start = () => {
      if (running) return;
      running = true;
      animId = requestAnimationFrame(update);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(animId);
    };

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { rootMargin: "100px" });
    if (containerRef.current) io.observe(containerRef.current);
    return () => {
      io.disconnect();
      stop();
    };
  }, [tags]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    prevMouseRef.current = { x: e.clientX, y: e.clientY };
    velocityRef.current = { x: 0, y: 0 };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    velocityRef.current = { x: e.clientX - prevMouseRef.current.x, y: e.clientY - prevMouseRef.current.y };
    prevMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  // Touch handlers for mobile devices
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 0) return;
    isDraggingRef.current = true;
    prevMouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    velocityRef.current = { x: 0, y: 0 };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || e.touches.length === 0) return;
    velocityRef.current = { x: e.touches[0].clientX - prevMouseRef.current.x, y: e.touches[0].clientY - prevMouseRef.current.y };
    prevMouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      // Lenis must not hijack touch drags meant for spinning the sphere
      data-lenis-prevent-touch
      className="relative w-full h-[360px] sm:h-[400px] flex items-center justify-center overflow-hidden select-none cursor-grab active:cursor-grabbing touch-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUpOrLeave}
      onMouseLeave={handleMouseUpOrLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Visual background center glow */}
      <div className="absolute w-48 h-48 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.12),transparent_70%)]" />

      {/* Decorative orbital rings */}
      <div className="absolute w-[280px] h-[280px] rounded-full border border-indigo-500/5 dark:border-indigo-500/10 pointer-events-none animate-[spin_40s_linear_infinite]" />
      <div className="absolute w-[220px] h-[220px] rounded-full border border-dashed border-purple-500/5 dark:border-purple-500/10 pointer-events-none animate-[spin_25s_linear_infinite_reverse]" />

      {tags.map((tag, i) => {
        const isActive = tag.category === activeCategory;
        const p = project(tag);
        return (
          <button
            key={tag.id}
            ref={(el) => {
              tagEls.current[i] = el;
            }}
            onClick={() => {
              if (Math.abs(velocityRef.current.x) < 2 && Math.abs(velocityRef.current.y) < 2) {
                onTagClick(tag.category);
              }
            }}
            style={{ position: "absolute", transform: p.transform, opacity: p.opacity, zIndex: p.zIndex }}
            className={cn(
              // Never transition transform/opacity here: they change every frame
              "px-3 py-1.5 rounded-full text-xs font-semibold border transition-[color,background-color,border-color,box-shadow] duration-300 pointer-events-auto cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.05)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.35)]",
              getTagColors(tag.category, isActive)
            )}
          >
            {tag.name}
          </button>
        );
      })}
    </div>
  );
}

export default function SkillsSection() {
  const { data } = usePortfolio();
  const [activeCategory, setActiveCategory] = useState<string>("backend");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const filteredSkills = data.skills.filter((s) => s.category === activeCategory);
  const activeInfo = CATEGORIES.find((c) => c.key === activeCategory)!;

  const expertCount = filteredSkills.filter(s => s.level >= 85).length;
  const advancedCount = filteredSkills.filter(s => s.level >= 70 && s.level < 85).length;
  const intermediateCount = filteredSkills.filter(s => s.level < 70).length;

  return (
    <section id="skills" className="section-padding" aria-label="Skills">
      <div className="container" ref={ref}>
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label justify-center">
            <Cpu className="w-3.5 h-3.5" />
            Technical Skills
          </div>
          <SectionTitle text="Tools of My Trade" />
          <div className="divider mx-auto" />
          <p className="section-description mx-auto">
            A curated set of technologies I use to architect and build production-quality software.
          </p>
        </motion.div>

        {/* Skills layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-w-5xl mx-auto">
          {/* Left Side: 3D Tag Cloud */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 flex justify-center w-full"
          >
            <ThreeDTagCloud
              skills={data.skills}
              activeCategory={activeCategory}
              onTagClick={(cat) => setActiveCategory(cat)}
            />
          </motion.div>

          {/* Right Side: Skill bars & Category controls */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-7 space-y-6 w-full"
          >
            {/* Category tabs */}
            <div className="flex flex-wrap justify-start gap-2" role="tablist" aria-label="Skill categories">
              {CATEGORIES.map(({ key, label, icon: Icon, color }) => (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key)}
                  role="tab"
                  aria-selected={activeCategory === key}
                  className={cn(
                    "flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 border cursor-pointer",
                    activeCategory === key
                      ? `bg-gradient-to-r ${color} text-white border-transparent shadow-lg shadow-indigo-500/25`
                      : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-indigo-500/40 hover:text-[var(--foreground)]"
                  )}
                >
                  <Icon className="w-3 h-3" />
                  {label}
                </button>
              ))}
            </div>

            {/* Selected category skill list */}
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              role="tabpanel"
              className="space-y-4"
            >
              {filteredSkills.map((skill) => (
                <SkillBar key={skill.id} skill={skill} inView={inView} barColor={activeInfo.barColor} />
              ))}
            </motion.div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="text-center p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                <div className="text-xl font-black text-emerald-400">{expertCount}</div>
                <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5 flex items-center justify-center gap-0.5">
                  <Zap className="w-2.5 h-2.5 text-emerald-400 animate-pulse" />
                  Expert (85%+)
                </div>
              </div>
              <div className="text-center p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                <div className="text-xl font-black text-indigo-400">{advancedCount}</div>
                <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">Advanced (70–84%)</div>
              </div>
              <div className="text-center p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                <div className="text-xl font-black text-amber-400">{intermediateCount}</div>
                <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">Intermediate (&lt;70%)</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

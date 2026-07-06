"use client";

import { useState, useRef } from "react";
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
          <h2 className="section-title">Tools of My Trade</h2>
          <div className="divider mx-auto" />
          <p className="section-description mx-auto">
            A curated set of technologies I use to architect and build production-quality software.
          </p>
        </motion.div>

        {/* Category tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-2 mb-12"
          role="tablist"
          aria-label="Skill categories"
        >
          {CATEGORIES.map(({ key, label, icon: Icon, color }) => (
            <button
              key={key}
              onClick={() => setActiveCategory(key)}
              role="tab"
              aria-selected={activeCategory === key}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 border ${
                activeCategory === key
                  ? `bg-gradient-to-r ${color} text-white border-transparent shadow-lg shadow-indigo-500/25`
                  : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-indigo-500/40 hover:text-[var(--foreground)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </motion.div>

        {/* Skills grid */}
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          role="tabpanel"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 max-w-3xl mx-auto">
            {filteredSkills.map((skill) => (
              <SkillBar key={skill.id} skill={skill} inView={inView} barColor={activeInfo.barColor} />
            ))}
          </div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="mt-12 max-w-3xl mx-auto"
          >
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                <div className="text-2xl font-black text-emerald-400">{expertCount}</div>
                <div className="text-xs text-[var(--muted-foreground)] mt-1 flex items-center justify-center gap-1">
                  <Zap className="w-3 h-3 text-emerald-400" />
                  Expert (85%+)
                </div>
              </div>
              <div className="text-center p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/15">
                <div className="text-2xl font-black text-indigo-400">{advancedCount}</div>
                <div className="text-xs text-[var(--muted-foreground)] mt-1">Advanced (70–84%)</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-amber-500/5 border border-amber-500/15">
                <div className="text-2xl font-black text-amber-400">{intermediateCount}</div>
                <div className="text-xs text-[var(--muted-foreground)] mt-1">Intermediate (&lt;70%)</div>
              </div>
            </div>
          </motion.div>

          {/* Category summary */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="mt-6 text-center"
          >
            <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r ${activeInfo.color} text-white text-sm font-semibold shadow-lg`}>
              <activeInfo.icon className="w-4 h-4" />
              {activeInfo.label} — {filteredSkills.length} technologies mastered
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

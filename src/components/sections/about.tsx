"use client";

import SectionTitle from "@/components/ui/section-title";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { User, Target, Zap, Coffee, BookOpen, GitBranch, BarChart3 } from "lucide-react";
import { usePortfolio } from "@/lib/portfolio-context";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: "easeOut" as const },
  }),
};

export default function AboutSection() {
  const { data } = usePortfolio();
  const { personalInfo, aboutContent, stats } = data;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const statItems = [
    { label: "Projects Completed", value: `${stats.projectsCompleted}+`, icon: Zap, color: "text-indigo-400" },
    { label: "Technologies Used", value: `${stats.technologiesUsed}+`, icon: BarChart3, color: "text-purple-400" },
    { label: "GitHub Commits", value: `${stats.githubCommits}+`, icon: GitBranch, color: "text-cyan-400" },
    { label: "Cups of Coffee", value: `${stats.coffeeConsumed}+`, icon: Coffee, color: "text-amber-400" },
  ];

  return (
    <section id="about" className="section-padding bg-[var(--muted)]/30" aria-label="About me">
      <div className="container" ref={ref}>
        {/* Section header */}
        <motion.div
          className="text-center mb-16"
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={fadeUp}
        >
          <div className="section-label justify-center">
            <User className="w-3.5 h-3.5" />
            About Me
          </div>
          <SectionTitle text="The Story Behind the Code" />
          <div className="divider mx-auto" />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Story column */}
          <div className="space-y-6">
            {aboutContent.story.split("\n\n").map((para, i) => (
              <motion.p
                key={i}
                custom={i}
                initial="hidden"
                animate={inView ? "visible" : "hidden"}
                variants={fadeUp}
                className="text-[var(--muted-foreground)] leading-relaxed text-base"
              >
                {para}
              </motion.p>
            ))}

            {/* Career objective */}
            <motion.div
              custom={3}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={fadeUp}
              className="card border-l-4 border-l-indigo-500"
            >
              <div className="flex items-start gap-3">
                <Target className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-[var(--foreground)] mb-2">Career Objective</h3>
                  <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                    {personalInfo.careerObjective}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right column */}
          <div className="space-y-8">
            {/* Strengths */}
            <motion.div
              custom={2}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={fadeUp}
            >
              <h3 className="font-bold text-[var(--foreground)] mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-500" />
                What I&apos;m Good At
              </h3>
              <ul className="space-y-2.5">
                {aboutContent.strengths.map((strength, i) => (
                  <motion.li
                    key={i}
                    custom={i + 3}
                    initial="hidden"
                    animate={inView ? "visible" : "hidden"}
                    variants={fadeUp}
                    className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]"
                  >
                    <span className="w-5 h-5 rounded-full bg-indigo-500/15 flex items-center justify-center flex-shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 block" />
                    </span>
                    {strength}
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Interests */}
            <motion.div
              custom={4}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={fadeUp}
            >
              <h3 className="font-bold text-[var(--foreground)] mb-4">Interests</h3>
              <div className="flex flex-wrap gap-2">
                {aboutContent.interests.map((interest) => (
                  <span key={interest} className="badge">
                    {interest}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Fun facts */}
            <motion.div
              custom={5}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={fadeUp}
              className="card bg-gradient-to-br from-indigo-500/5 to-purple-500/5"
            >
              <h3 className="font-semibold text-[var(--foreground)] mb-3 text-sm">Fun Facts 🎯</h3>
              <ul className="space-y-1.5">
                {aboutContent.funFacts.map((fact, i) => (
                  <li key={i} className="text-sm text-[var(--muted-foreground)] flex items-start gap-2">
                    <span className="text-indigo-400">→</span>
                    {fact}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-16 pt-10 border-t border-[var(--border)]"
        >
          {statItems.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="text-center group card hover:border-indigo-500/30 py-6">
              <Icon className={`w-6 h-6 mx-auto mb-2 ${color} group-hover:scale-110 transition-transform duration-300`} />
              <div className="text-3xl sm:text-4xl font-black gradient-text mb-1 group-hover:scale-105 transition-transform duration-300">
                {value}
              </div>
              <div className="text-xs text-[var(--muted-foreground)] font-medium uppercase tracking-wide">
                {label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

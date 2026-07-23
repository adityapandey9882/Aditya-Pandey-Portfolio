"use client";

import { useState, useEffect } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { Experience } from "@/types";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";

function newExp(): Experience {
  return {
    id: Date.now().toString(), role: "", company: "", companyUrl: "", location: "",
    type: "internship", startDate: "", endDate: "", responsibilities: [], techUsed: [], logo: "",
  };
}

export default function AdminExperience() {
  const { draftData, setDraftData, saveChanges } = usePortfolio();
  const experiences = draftData.experiences;
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const setExperiences = (updater: React.SetStateAction<Experience[]>) => {
    setDraftData(prev => ({
      ...prev,
      experiences: typeof updater === "function" ? updater(prev.experiences) : updater
    }));
  };

  const save = () => { saveChanges(); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const update = (id: string, field: keyof Experience, value: unknown) =>
    setExperiences(e => e.map(ex => ex.id === id ? { ...ex, [field]: value } : ex));
  const remove = (id: string) => setExperiences(e => e.filter(ex => ex.id !== id));

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[var(--foreground)]">Experience</h2>
          <p className="text-sm text-[var(--muted-foreground)]">Manage work experience and internships.</p>
        </div>
        <button onClick={() => { const e = newExp(); setExperiences(es => [...es, e]); setExpanded(e.id); }}
          className="btn btn-primary py-2 px-4 text-sm">
          <Plus className="w-4 h-4" /> Add Entry
        </button>
      </div>

      <div className="space-y-3">
        {experiences.map((exp) => (
          <div key={exp.id} className="card">
            <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpanded(expanded === exp.id ? null : exp.id)}>
              <div>
                <span className="font-semibold text-[var(--foreground)] text-sm">{exp.role || "New Role"}</span>
                {exp.company && <span className="text-xs text-[var(--muted-foreground)] ml-2">@ {exp.company}</span>}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={e => { e.stopPropagation(); remove(exp.id); }} className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/10 transition-all">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                {expanded === exp.id ? <ChevronUp className="w-4 h-4 text-[var(--muted-foreground)]" /> : <ChevronDown className="w-4 h-4 text-[var(--muted-foreground)]" />}
              </div>
            </div>

            {expanded === exp.id && (
              <div className="mt-4 pt-4 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ["Role", "role", "e.g. Software Developer"], ["Company", "company", "e.g. Google Inc."],
                  ["Company URL", "companyUrl", "https://company.com"], ["Location", "location", "e.g. Remote, India"],
                  ["Start Date", "startDate", "e.g. Jan 2024"], ["End Date (or Present)", "endDate", "e.g. Present"],
                ].map(([label, field, placeholder]) => (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">{label}</label>
                    <input className="input" placeholder={placeholder} value={(exp[field as keyof Experience] as string) || ""}
                      onChange={e => update(exp.id, field as keyof Experience, e.target.value)} />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Type</label>
                  <select className="input" value={exp.type} onChange={e => update(exp.id, "type", e.target.value as Experience["type"])}>
                    {["internship", "full-time", "part-time", "freelance", "contract"].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="col-span-full">
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Responsibilities (one per line)</label>
                  <textarea rows={4} className="input resize-none font-mono text-xs"
                    placeholder="Developed REST APIs using Spring Boot&#10;Collaborated with frontend team&#10;Wrote unit tests"
                    value={exp.responsibilities.join("\n")}
                    onChange={e => update(exp.id, "responsibilities", e.target.value.split("\n").filter(Boolean))} />
                </div>
                <div className="col-span-full">
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Tech Used (comma separated)</label>
                  <input className="input" placeholder="Java, Spring Boot, React, MySQL" value={exp.techUsed.join(", ")}
                    onChange={e => update(exp.id, "techUsed", e.target.value.split(",").map(s => s.trim()).filter(Boolean))} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save Experience"}
      </button>
    </div>
  );
}

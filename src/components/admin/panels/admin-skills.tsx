"use client";

import { useState, useEffect } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { Skill } from "@/types";
import { Plus, Trash2 } from "lucide-react";

const CATEGORIES = ["frontend", "backend", "database", "tools", "soft"] as const;

function newSkill(): Skill {
  return { id: Date.now().toString(), name: "", level: 70, category: "frontend" };
}

export default function AdminSkills() {
  const { draftData, setDraftData, saveChanges } = usePortfolio();
  const skills = draftData.skills;
  const [saved, setSaved] = useState(false);
  const [filter, setFilter] = useState<string>("all");
6
  const setSkills = (updater: React.SetStateAction<Skill[]>) => {
    setDraftData(prev => ({
      ...prev,
      skills: typeof updater === "function" ? updater(prev.skills) : updater
    }));
  };

  const save = () => {
    saveChanges();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const update = (id: string, field: keyof Skill, value: string | number) =>
    setSkills(s => s.map(sk => sk.id === id ? { ...sk, [field]: value } : sk));

  const remove = (id: string) => setSkills(s => s.filter(sk => sk.id !== id));

  const displayed = filter === "all" ? skills : skills.filter(s => s.category === filter);

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[var(--foreground)]">Skills</h2>
          <p className="text-sm text-[var(--muted-foreground)]">Manage your technical and soft skills.</p>
        </div>
        <button onClick={() => setSkills(s => [...s, newSkill()])} className="btn btn-primary py-2 px-4 text-sm">
          <Plus className="w-4 h-4" /> Add Skill
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", ...CATEGORIES].map(c => (
          <button key={c} onClick={() => setFilter(c)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${filter === c ? "bg-indigo-500 text-white border-transparent" : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-indigo-400"}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {displayed.map((skill) => (
          <div key={skill.id} className="card flex flex-col sm:flex-row gap-3 items-start sm:items-center py-3">
            <input className="input flex-1 min-w-0" placeholder="Enter skill name" value={skill.name}
              onChange={e => update(skill.id, "name", e.target.value)} />
            <select className="input w-36" value={skill.category}
              onChange={e => update(skill.id, "category", e.target.value as Skill["category"])}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="flex items-center gap-2 flex-shrink-0">
              <input type="range" min={10} max={100} value={skill.level}
                onChange={e => update(skill.id, "level", parseInt(e.target.value))}
                className="w-24 accent-indigo-500" />
              <span className="text-xs font-mono text-[var(--muted-foreground)] w-8">{skill.level}%</span>
            </div>
            <button onClick={() => remove(skill.id)} className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition-all flex-shrink-0">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save Skills"}
      </button>
    </div>
  );
}

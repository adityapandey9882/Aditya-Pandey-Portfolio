"use client";

import { useState } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { Education } from "@/types";
import { Plus, Trash2 } from "lucide-react";

function newEdu(): Education {
  return {
    id: Date.now().toString(), degree: "", field: "", institution: "",
    location: "", startYear: "", endYear: "", coursework: [], achievements: [],
  };
}

export default function AdminEducation() {
  const { data, updateData } = usePortfolio();
  const [education, setEducation] = useState<Education[]>([...data.education]);
  const [saved, setSaved] = useState(false);

  const save = () => { updateData({ ...data, education }); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const update = (id: string, field: keyof Education, value: unknown) =>
    setEducation(e => e.map(ed => ed.id === id ? { ...ed, [field]: value } : ed));
  const remove = (id: string) => setEducation(e => e.filter(ed => ed.id !== id));

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[var(--foreground)]">Education</h2>
          <p className="text-sm text-[var(--muted-foreground)]">Manage your educational background.</p>
        </div>
        <button onClick={() => setEducation(e => [...e, newEdu()])} className="btn btn-primary py-2 px-4 text-sm">
          <Plus className="w-4 h-4" /> Add Entry
        </button>
      </div>

      <div className="space-y-4">
        {education.map((edu) => (
          <div key={edu.id} className="card space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-[var(--foreground)]">{edu.degree || "New Degree"}</span>
              <button onClick={() => remove(edu.id)} className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/10 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                ["Degree", "degree"], ["Field of Study", "field"], ["Institution", "institution"],
                ["Location", "location"], ["Start Year", "startYear"], ["End Year", "endYear"],
                ["CGPA", "cgpa"], ["Percentage", "percentage"],
              ].map(([label, field]) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">{label}</label>
                  <input className="input" value={(edu[field as keyof Education] as string) || ""}
                    onChange={e => update(edu.id, field as keyof Education, e.target.value)} />
                </div>
              ))}
              <div className="col-span-full">
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Coursework (comma separated)</label>
                <input className="input" value={edu.coursework.join(", ")}
                  onChange={e => update(edu.id, "coursework", e.target.value.split(",").map(s => s.trim()).filter(Boolean))} />
              </div>
              <div className="col-span-full">
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Achievements (one per line)</label>
                <textarea rows={3} className="input resize-none" value={edu.achievements.join("\n")}
                  onChange={e => update(edu.id, "achievements", e.target.value.split("\n").filter(Boolean))} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save Education"}
      </button>
    </div>
  );
}

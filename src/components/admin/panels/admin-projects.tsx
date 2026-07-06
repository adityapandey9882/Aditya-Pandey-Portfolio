"use client";

import { useState } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { Project } from "@/types";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";

function newProject(): Project {
  return {
    id: Date.now().toString(), slug: "", title: "", description: "", problemSolved: "",
    features: [], techStack: [], category: "fullstack", featured: false,
    githubUrl: "", liveUrl: "", imageUrl: "", screenshots: [], status: "completed",
  };
}

export default function AdminProjects() {
  const { data, updateData } = usePortfolio();
  const [projects, setProjects] = useState<Project[]>([...data.projects]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const save = () => { updateData({ ...data, projects }); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const update = (id: string, field: keyof Project, value: unknown) =>
    setProjects(p => p.map(pr => pr.id === id ? { ...pr, [field]: value } : pr));
  const remove = (id: string) => setProjects(p => p.filter(pr => pr.id !== id));

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[var(--foreground)]">Projects</h2>
          <p className="text-sm text-[var(--muted-foreground)]">Add, edit, or remove portfolio projects.</p>
        </div>
        <button onClick={() => { const p = newProject(); setProjects(ps => [...ps, p]); setExpanded(p.id); }}
          className="btn btn-primary py-2 px-4 text-sm">
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      <div className="space-y-3">
        {projects.map((proj) => (
          <div key={proj.id} className="card">
            <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpanded(expanded === proj.id ? null : proj.id)}>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-[var(--foreground)] text-sm">{proj.title || "Untitled Project"}</span>
                <span className="tech-chip text-[10px]">{proj.category}</span>
                {proj.featured && <span className="text-[10px] text-amber-400 font-semibold">★ Featured</span>}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); remove(proj.id); }} className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/10 transition-all">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                {expanded === proj.id ? <ChevronUp className="w-4 h-4 text-[var(--muted-foreground)]" /> : <ChevronDown className="w-4 h-4 text-[var(--muted-foreground)]" />}
              </div>
            </div>

            {expanded === proj.id && (
              <div className="mt-4 pt-4 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ["Title", "title"], ["Slug (URL)", "slug"], ["GitHub URL", "githubUrl"], ["Live Demo URL", "liveUrl"], ["Image Path", "imageUrl"],
                ].map(([label, field]) => (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">{label}</label>
                    <input className="input" value={(proj[field as keyof Project] as string) || ""}
                      onChange={e => update(proj.id, field as keyof Project, e.target.value)} />
                  </div>
                ))}

                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Category</label>
                  <select className="input" value={proj.category} onChange={e => update(proj.id, "category", e.target.value as Project["category"])}>
                    {["fullstack", "frontend", "backend", "mobile", "other"].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Status</label>
                  <select className="input" value={proj.status} onChange={e => update(proj.id, "status", e.target.value as Project["status"])}>
                    <option value="completed">Completed</option>
                    <option value="in-progress">In Progress</option>
                    <option value="planned">Planned</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 col-span-full">
                  <input type="checkbox" id={`feat-${proj.id}`} checked={proj.featured} onChange={e => update(proj.id, "featured", e.target.checked)} className="accent-indigo-500" />
                  <label htmlFor={`feat-${proj.id}`} className="text-xs font-semibold text-[var(--foreground)]">Featured project</label>
                </div>

                {[["Description", "description"], ["Problem Solved", "problemSolved"]].map(([label, field]) => (
                  <div key={field} className="col-span-full">
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">{label}</label>
                    <textarea rows={3} className="input resize-none" value={(proj[field as keyof Project] as string) || ""}
                      onChange={e => update(proj.id, field as keyof Project, e.target.value)} />
                  </div>
                ))}

                {[
                  { label: "Tech Stack (comma separated)", field: "techStack" },
                  { label: "Features (one per line)", field: "features" },
                ].map(({ label, field }) => (
                  <div key={field} className="col-span-full">
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">{label}</label>
                    <textarea rows={3} className="input resize-none font-mono text-xs"
                      value={field === "techStack"
                        ? (proj.techStack as string[]).join(", ")
                        : (proj.features as string[]).join("\n")}
                      onChange={e => update(proj.id, field as keyof Project,
                        field === "techStack" ? e.target.value.split(",").map(s => s.trim()).filter(Boolean)
                          : e.target.value.split("\n").filter(Boolean)
                      )} />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save Projects"}
      </button>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { Project } from "@/types";
import { Plus, Trash2, ChevronDown, ChevronUp, Eye, X } from "lucide-react";

function newProject(): Project {
  return {
    id: Date.now().toString(), slug: "", title: "", description: "", problemSolved: "",
    features: [], techStack: [], category: "fullstack", featured: false,
    githubUrl: "", liveUrl: "", imageUrl: "", screenshots: [], status: "completed",
  };
}

export default function AdminProjects() {
  const { draftData, setDraftData, saveChanges } = usePortfolio();
  const projects = draftData.projects;
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const setProjects = (updater: React.SetStateAction<Project[]>) => {
    setDraftData(prev => ({
      ...prev,
      projects: typeof updater === "function" ? updater(prev.projects) : updater
    }));
  };

  const save = () => { saveChanges(); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  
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
                  ["Title", "title", "Enter project title"], ["Slug (URL)", "slug", "e.g. my-awesome-project"],
                  ["GitHub URL", "githubUrl", "https://github.com/user/repo"], ["Live Demo URL", "liveUrl", "https://your-demo-url.com"],
                ].map(([label, field, placeholder]) => (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">{label}</label>
                    <input className="input" placeholder={placeholder} value={(proj[field as keyof Project] as string) || ""}
                      onChange={e => update(proj.id, field as keyof Project, e.target.value)} />
                  </div>
                ))}

                {/* Project Image Field with upload, preview & delete */}
                <div className="col-span-full flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                  <div className="relative w-20 h-12 rounded-lg overflow-hidden bg-slate-800 border border-indigo-500/20 flex-shrink-0 flex items-center justify-center group">
                    {proj.imageUrl ? (
                      <>
                        <img src={proj.imageUrl} alt="Project Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPreviewImage(proj.imageUrl || null)}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                          title="Click to preview large"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] text-[var(--muted-foreground)]">No Image</span>
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-1.5">
                    <label className="block text-xs font-semibold text-[var(--foreground)]">Project Thumbnail / Image</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input className="input flex-1 min-w-0" placeholder="/images/project.jpg or paste URL"
                        value={proj.imageUrl || ""} onChange={e => update(proj.id, "imageUrl", e.target.value)} />
                      
                      <div className="flex gap-2">
                        <label className="btn btn-secondary cursor-pointer py-2 px-4 text-xs flex items-center gap-1.5 flex-shrink-0 relative overflow-hidden">
                          <span>Upload File</span>
                          <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => { update(proj.id, "imageUrl", reader.result as string); };
                                reader.readAsDataURL(file);
                              }
                            }} />
                        </label>

                        {proj.imageUrl && (
                          <button
                            type="button"
                            onClick={() => update(proj.id, "imageUrl", "")}
                            className="btn border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-2 px-3 text-xs flex items-center gap-1.5 flex-shrink-0 rounded-lg transition-all"
                            title="Delete project image"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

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

                {[["Description", "description", "Describe what this project does"], ["Problem Solved", "problemSolved", "What problem does this project solve?"]].map(([label, field, placeholder]) => (
                  <div key={field} className="col-span-full">
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">{label}</label>
                    <textarea rows={3} className="input resize-none" placeholder={placeholder} value={(proj[field as keyof Project] as string) || ""}
                      onChange={e => update(proj.id, field as keyof Project, e.target.value)} />
                  </div>
                ))}

                {[
                  { label: "Tech Stack (comma separated)", field: "techStack", placeholder: "React, Node.js, MongoDB" },
                  { label: "Features (one per line)", field: "features", placeholder: "User authentication\nReal-time notifications\nAdmin dashboard" },
                ].map(({ label, field, placeholder }) => (
                  <div key={field} className="col-span-full">
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">{label}</label>
                    <textarea rows={3} className="input resize-none font-mono text-xs" placeholder={placeholder}
                      value={field === "techStack" ? (proj.techStack as string[]).join(", ") : (proj.features as string[]).join("\n")}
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

      {/* Image Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative max-w-2xl max-h-[85vh] overflow-hidden bg-slate-900 border border-white/10 rounded-2xl p-2 flex flex-col items-center">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-white hover:bg-slate-700 transition-all z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="overflow-auto w-full flex justify-center mt-8">
              <img src={previewImage} alt="Full Preview" className="max-w-full max-h-[70vh] object-contain rounded-xl" />
            </div>
            <div className="p-3 text-xs text-slate-400 font-medium">Image Preview</div>
          </div>
        </div>
      )}
    </div>
  );
}

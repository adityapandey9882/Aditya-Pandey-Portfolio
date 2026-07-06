"use client";

import { useState } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { Testimonial } from "@/types";
import { Plus, Trash2 } from "lucide-react";

function newT(): Testimonial {
  return { id: Date.now().toString(), name: "", role: "", company: "", content: "", rating: 5, linkedinUrl: "" };
}

export default function AdminTestimonials() {
  const { data, updateData } = usePortfolio();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([...data.testimonials]);
  const [saved, setSaved] = useState(false);

  const save = () => { updateData({ ...data, testimonials }); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const update = (id: string, field: keyof Testimonial, value: string | number) =>
    setTestimonials(t => t.map(tt => tt.id === id ? { ...tt, [field]: value } : tt));
  const remove = (id: string) => setTestimonials(t => t.filter(tt => tt.id !== id));

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[var(--foreground)]">Testimonials</h2>
          <p className="text-sm text-[var(--muted-foreground)]">Manage recommendations and testimonials.</p>
        </div>
        <button onClick={() => setTestimonials(t => [...t, newT()])} className="btn btn-primary py-2 px-4 text-sm">
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      <div className="space-y-4">
        {testimonials.map(t => (
          <div key={t.id} className="card space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-[var(--foreground)]">{t.name || "New Testimonial"}</span>
              <button onClick={() => remove(t.id)} className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/10 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[["Name", "name"], ["Role", "role"], ["Company", "company"], ["LinkedIn URL", "linkedinUrl"]].map(([label, field]) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">{label}</label>
                  <input className="input" value={(t[field as keyof Testimonial] as string) || ""}
                    onChange={e => update(t.id, field as keyof Testimonial, e.target.value)} />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Rating (1-5)</label>
                <input type="number" min={1} max={5} className="input" value={t.rating}
                  onChange={e => update(t.id, "rating", parseInt(e.target.value))} />
              </div>
              <div className="col-span-full">
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Testimonial Content</label>
                <textarea rows={3} className="input resize-none" value={t.content}
                  onChange={e => update(t.id, "content", e.target.value)} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save Testimonials"}
      </button>
    </div>
  );
}

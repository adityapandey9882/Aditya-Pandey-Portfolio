"use client";

import { useState } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { SEOConfig } from "@/types";

export default function AdminSEO() {
  const { data, updateData } = usePortfolio();
  const [seo, setSeo] = useState<SEOConfig>({ ...data.seoConfig });
  const [saved, setSaved] = useState(false);

  const save = () => { updateData({ ...data, seoConfig: seo }); setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const Field = ({ label, id, value, onChange, multiline = false }: {
    label: string; id: string; value: string; onChange: (v: string) => void; multiline?: boolean;
  }) => (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">{label}</label>
      {multiline ? (
        <textarea id={id} rows={3} className="input resize-none" value={value} onChange={e => onChange(e.target.value)} />
      ) : (
        <input id={id} className="input" value={value} onChange={e => onChange(e.target.value)} />
      )}
    </div>
  );

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--foreground)]">SEO Settings</h2>
        <p className="text-sm text-[var(--muted-foreground)]">Manage metadata, Open Graph, and Twitter card settings.</p>
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold text-sm text-[var(--foreground)] border-b border-[var(--border)] pb-2">Basic SEO</h3>
        <Field label="Site URL" id="seo-url" value={seo.siteUrl} onChange={v => setSeo(s => ({ ...s, siteUrl: v }))} />
        <Field label="Site Name" id="seo-name" value={seo.siteName} onChange={v => setSeo(s => ({ ...s, siteName: v }))} />
        <Field label="Page Title" id="seo-title" value={seo.title} onChange={v => setSeo(s => ({ ...s, title: v }))} />
        <Field label="Meta Description" id="seo-desc" value={seo.description} onChange={v => setSeo(s => ({ ...s, description: v }))} multiline />
        <Field label="OG Image Path" id="seo-og" value={seo.ogImage} onChange={v => setSeo(s => ({ ...s, ogImage: v }))} />
        <Field label="Twitter Handle" id="seo-tw" value={seo.twitterHandle || ""} onChange={v => setSeo(s => ({ ...s, twitterHandle: v }))} />
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">Keywords (comma separated)</label>
          <textarea rows={3} className="input resize-none font-mono text-xs" value={seo.keywords.join(", ")}
            onChange={e => setSeo(s => ({ ...s, keywords: e.target.value.split(",").map(k => k.trim()).filter(Boolean) }))} />
        </div>
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save SEO Settings"}
      </button>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { SEOConfig } from "@/types";

interface FieldProps {
  label: string;
  id: string;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
  multiline?: boolean;
}

const Field = ({ label, id, value, placeholder, onChange, multiline = false }: FieldProps) => (
  <div>
    <label htmlFor={id} className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">{label}</label>
    {multiline ? (
      <textarea id={id} rows={3} className="input resize-none" value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    ) : (
      <input id={id} className="input" value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    )}
  </div>
);

export default function AdminSEO() {
  const { draftData, setDraftData, saveChanges } = usePortfolio();
  const seo = draftData.seoConfig;
  const [saved, setSaved] = useState(false);

  const setSeo = (updater: React.SetStateAction<SEOConfig>) => {
    setDraftData(prev => ({
      ...prev,
      seoConfig: typeof updater === "function" ? updater(prev.seoConfig) : updater
    }));
  };

  const save = () => { saveChanges(); setSaved(true); setTimeout(() => setSaved(false), 2000); };


  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--foreground)]">SEO Settings</h2>
        <p className="text-sm text-[var(--muted-foreground)]">Manage metadata, Open Graph, and Twitter card settings.</p>
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold text-sm text-[var(--foreground)] border-b border-[var(--border)] pb-2">Basic SEO</h3>
        <Field label="Site URL" id="seo-url" value={seo.siteUrl} placeholder="https://yourdomain.com" onChange={v => setSeo(s => ({ ...s, siteUrl: v }))} />
        <Field label="Site Name" id="seo-name" value={seo.siteName} placeholder="Your Name | Your Title" onChange={v => setSeo(s => ({ ...s, siteName: v }))} />
        <Field label="Page Title" id="seo-title" value={seo.title} placeholder="Your Name — Full Stack Developer" onChange={v => setSeo(s => ({ ...s, title: v }))} />
        <Field label="Meta Description" id="seo-desc" value={seo.description} placeholder="A compelling description of your portfolio for search engines" onChange={v => setSeo(s => ({ ...s, description: v }))} multiline />
        <Field label="OG Image Path" id="seo-og" value={seo.ogImage} placeholder="/images/og-image.jpg" onChange={v => setSeo(s => ({ ...s, ogImage: v }))} />
        <Field label="Twitter Handle" id="seo-tw" value={seo.twitterHandle || ""} placeholder="@your_handle" onChange={v => setSeo(s => ({ ...s, twitterHandle: v }))} />
        <Field label="Google Site Verification Code / HTML Tag Content" id="seo-google" value={seo.googleVerification || ""} placeholder="e.g. HLZMhC_8pk84Hv_LU6w7G1IViAjzL23w16v..." onChange={v => setSeo(s => ({ ...s, googleVerification: v }))} />
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">Keywords (comma separated)</label>
          <textarea rows={3} className="input resize-none font-mono text-xs"
            placeholder="Full Stack Developer, React, Java, Spring Boot, Portfolio"
            value={seo.keywords.join(", ")}
            onChange={e => setSeo(s => ({ ...s, keywords: e.target.value.split(",").map(k => k.trim()).filter(Boolean) }))} />
        </div>
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save SEO Settings"}
      </button>
    </div>
  );
}

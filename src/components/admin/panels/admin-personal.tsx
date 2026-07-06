"use client";

import { useState } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { PersonalInfo, SocialLinks } from "@/types";

export default function AdminPersonal() {
  const { data, updateData } = usePortfolio();
  const [info, setInfo] = useState<PersonalInfo>({ ...data.personalInfo });
  const [social, setSocial] = useState<SocialLinks>({ ...data.socialLinks });
  const [saved, setSaved] = useState(false);

  const save = () => {
    updateData({ ...data, personalInfo: info, socialLinks: social });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const Field = ({ label, id, value, onChange, type = "text", multiline = false }: {
    label: string; id: string; value: string; onChange: (v: string) => void; type?: string; multiline?: boolean;
  }) => (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">{label}</label>
      {multiline ? (
        <textarea id={id} rows={4} className="input resize-none" value={value} onChange={e => onChange(e.target.value)} />
      ) : (
        <input id={id} type={type} className="input" value={value} onChange={e => onChange(e.target.value)} />
      )}
    </div>
  );

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">Personal Information</h2>
        <p className="text-sm text-[var(--muted-foreground)]">Edit your name, bio, contact details, and social links.</p>
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold text-[var(--foreground)] text-sm border-b border-[var(--border)] pb-2">Basic Info</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full Name" id="pi-name" value={info.name} onChange={v => setInfo(i => ({ ...i, name: v }))} />
          <Field label="Title / Role" id="pi-title" value={info.title} onChange={v => setInfo(i => ({ ...i, title: v }))} />
          <Field label="Tagline" id="pi-tagline" value={info.tagline} onChange={v => setInfo(i => ({ ...i, tagline: v }))} />
          <Field label="Email" id="pi-email" value={info.email} type="email" onChange={v => setInfo(i => ({ ...i, email: v }))} />
          <Field label="Phone" id="pi-phone" value={info.phone} onChange={v => setInfo(i => ({ ...i, phone: v }))} />
          <Field label="Location" id="pi-location" value={info.location} onChange={v => setInfo(i => ({ ...i, location: v }))} />
          <Field label="Resume URL" id="pi-resume" value={info.resumeUrl} onChange={v => setInfo(i => ({ ...i, resumeUrl: v }))} />
          <Field label="Avatar Image Path" id="pi-avatar" value={info.avatar} onChange={v => setInfo(i => ({ ...i, avatar: v }))} />
        </div>
        <Field label="Short Bio" id="pi-bio" value={info.bio} onChange={v => setInfo(i => ({ ...i, bio: v }))} multiline />
        <Field label="Career Objective" id="pi-objective" value={info.careerObjective} onChange={v => setInfo(i => ({ ...i, careerObjective: v }))} multiline />
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold text-[var(--foreground)] text-sm border-b border-[var(--border)] pb-2">Social Links</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="GitHub URL" id="sl-github" value={social.github} onChange={v => setSocial(s => ({ ...s, github: v }))} />
          <Field label="LinkedIn URL" id="sl-linkedin" value={social.linkedin} onChange={v => setSocial(s => ({ ...s, linkedin: v }))} />
          <Field label="Twitter URL" id="sl-twitter" value={social.twitter || ""} onChange={v => setSocial(s => ({ ...s, twitter: v }))} />
          <Field label="Website URL" id="sl-website" value={social.website || ""} onChange={v => setSocial(s => ({ ...s, website: v }))} />
        </div>
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save Changes"}
      </button>
    </div>
  );
}

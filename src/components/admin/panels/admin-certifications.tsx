"use client";

import { useState, useEffect } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { Certification } from "@/types";
import { Plus, Trash2 } from "lucide-react";

function newCert(): Certification {
  return { id: Date.now().toString(), title: "", issuer: "", date: "", credentialId: "", credentialUrl: "", description: "" };
}

export default function AdminCertifications() {
  const { draftData, setDraftData, saveChanges } = usePortfolio();
  const certs = draftData.certifications;
  const [saved, setSaved] = useState(false);

  const setCerts = (updater: React.SetStateAction<Certification[]>) => {
    setDraftData(prev => ({
      ...prev,
      certifications: typeof updater === "function" ? updater(prev.certifications) : updater
    }));
  };

  const save = () => { saveChanges(); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const update = (id: string, field: keyof Certification, value: string) =>
    setCerts(c => c.map(ct => ct.id === id ? { ...ct, [field]: value } : ct));
  const remove = (id: string) => setCerts(c => c.filter(ct => ct.id !== id));

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[var(--foreground)]">Certifications</h2>
          <p className="text-sm text-[var(--muted-foreground)]">Manage your credentials and certificates.</p>
        </div>
        <button onClick={() => setCerts(c => [...c, newCert()])} className="btn btn-primary py-2 px-4 text-sm">
          <Plus className="w-4 h-4" /> Add Certificate
        </button>
      </div>

      <div className="space-y-4">
        {certs.map(cert => (
          <div key={cert.id} className="card space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-[var(--foreground)]">{cert.title || "New Certificate"}</span>
              <button onClick={() => remove(cert.id)} className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/10 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                ["Title", "title", "e.g. AWS Cloud Practitioner"],
                ["Issuer", "issuer", "e.g. Amazon Web Services"],
                ["Date", "date", "e.g. January 2024"],
                ["Credential ID", "credentialId", "e.g. UC-XXXXX"],
                ["Credential URL", "credentialUrl", "https://verify.certificate.com/XXXXX"],
              ].map(([label, field, placeholder]) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">{label}</label>
                  <input className="input" placeholder={placeholder} value={(cert[field as keyof Certification] as string) || ""}
                    onChange={e => update(cert.id, field as keyof Certification, e.target.value)} />
                </div>
              ))}
              <div className="col-span-full">
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Description</label>
                <textarea rows={2} className="input resize-none" placeholder="Brief description of what this certification covers"
                  value={cert.description || ""} onChange={e => update(cert.id, "description", e.target.value)} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save Certifications"}
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { PersonalInfo, SocialLinks, HeroContent } from "@/types";
import { Eye, Trash2, X, Share2, KeyRound, Shield, Check, EyeOff } from "lucide-react";
interface FieldProps {
  label: string;
  id: string;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
  type?: string;
  multiline?: boolean;
}

const Field = ({
  label, id, value, placeholder, onChange, type = "text", multiline = false,
}: FieldProps) => (
  <div>
    <label htmlFor={id} className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">{label}</label>
    {multiline ? (
      <textarea id={id} rows={4} className="input resize-none" value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    ) : (
      <input id={id} type={type} className="input" value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    )}
  </div>
);

export default function AdminPersonal() {
  const { draftData, setDraftData, saveChanges } = usePortfolio();
  const info = draftData.personalInfo;
  const social = draftData.socialLinks;
  const [saved, setSaved] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [customPin, setCustomPin] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("admin_master_pin") || "";
    }
    return "";
  });
  const [gestureClicks, setGestureClicks] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("admin_gesture_clicks") || "6";
    }
    return "6";
  });
  const [showPinText, setShowPinText] = useState(false);
  const [pinSaved, setPinSaved] = useState(false);

  const savePin = () => {
    if (customPin.trim()) {
      localStorage.setItem("admin_master_pin", customPin.trim());
    } else {
      localStorage.removeItem("admin_master_pin");
    }
    const clicksNum = Math.max(3, parseInt(gestureClicks, 10) || 6);
    localStorage.setItem("admin_gesture_clicks", clicksNum.toString());
    setGestureClicks(clicksNum.toString());
    setPinSaved(true);
    setTimeout(() => setPinSaved(false), 2000);
  };

  const resetPin = () => {
    localStorage.removeItem("admin_master_pin");
    setCustomPin("");
    setPinSaved(true);
    setTimeout(() => setPinSaved(false), 2000);
  };

  const setInfo = (updater: (prev: PersonalInfo) => PersonalInfo) => {
    setDraftData(prev => ({
      ...prev,
      personalInfo: updater(prev.personalInfo)
    }));
  };

  const setSocial = (updater: (prev: SocialLinks) => SocialLinks) => {
    setDraftData(prev => ({
      ...prev,
      socialLinks: updater(prev.socialLinks)
    }));
  };

  const setHero = (updater: (prev: HeroContent) => HeroContent) => {
    setDraftData(prev => ({
      ...prev,
      heroContent: updater(prev.heroContent)
    }));
  };

  const save = () => {
    saveChanges();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">Personal Information</h2>
        <p className="text-sm text-[var(--muted-foreground)]">Edit your name, bio, contact details, and social links.</p>
      </div>

      {/* Security & Master Recovery PIN Card */}
      <div className="card space-y-4 border-l-4 border-l-purple-500">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-purple-400" />
            <h3 className="font-semibold text-[var(--foreground)] text-sm">Security & Master Recovery PIN</h3>
          </div>
          <span className="text-[10px] text-[var(--muted-foreground)]">WebAuthn / Passkey Fallback</span>
        </div>

        <p className="text-xs text-[var(--muted-foreground)]">
          Set a custom 6-digit Recovery PIN or secret password. If Fingerprint authentication is unavailable on any device, you can use this Master PIN to unlock the Admin Panel.
        </p>

        <div className="flex flex-col sm:flex-row gap-2.5 items-end">
          <div className="flex-1 w-full relative">
            <label htmlFor="custom-pin" className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
              Master Recovery PIN / Security Key
            </label>
            <div className="relative">
              <input
                id="custom-pin"
                type={showPinText ? "text" : "password"}
                value={customPin}
                placeholder="e.g. 123456 or custom secret password"
                onChange={(e) => setCustomPin(e.target.value)}
                className="input pr-10 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPinText(!showPinText)}
                className="absolute right-3 top-3 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                title={showPinText ? "Hide PIN" : "Show PIN"}
              >
                {showPinText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={savePin}
              className={`btn ${pinSaved ? "bg-emerald-500 text-white" : "btn-primary"} h-10 flex items-center gap-2`}
            >
              {pinSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Save Password</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetPin}
              className="btn btn-secondary h-10 flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300"
              title="Reset to default env password"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Secret Gesture Rapid Clicks Threshold Setting */}
        <div className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <label htmlFor="gesture-clicks-input" className="block text-xs font-semibold text-[var(--foreground)]">
              Secret Logo Rapid Clicks Threshold
            </label>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Number of consecutive rapid clicks on Navbar Logo or 404 Badge required to trigger Fingerprint Auth (default: 6 clicks).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="gesture-clicks-input"
              type="number"
              min={3}
              max={20}
              value={gestureClicks}
              onChange={(e) => setGestureClicks(e.target.value)}
              className="input w-24 text-center font-bold text-sm"
            />
            <span className="text-xs text-[var(--muted-foreground)] font-medium">Clicks</span>
          </div>
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold text-[var(--foreground)] text-sm border-b border-[var(--border)] pb-2">Basic Info</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full Name" id="pi-name" value={info.name} placeholder="Enter your full name" onChange={v => setInfo(i => ({ ...i, name: v }))} />
          <Field label="Title / Role" id="pi-title" value={info.title} placeholder="e.g. Full Stack Developer" onChange={v => setInfo(i => ({ ...i, title: v }))} />
          <Field label="Tagline" id="pi-tagline" value={info.tagline} placeholder="A short tagline about you" onChange={v => setInfo(i => ({ ...i, tagline: v }))} />
          <Field label="Email" id="pi-email" value={info.email} placeholder="your@email.com" type="email" onChange={v => setInfo(i => ({ ...i, email: v }))} />
          <Field label="Phone" id="pi-phone" value={info.phone} placeholder="+91 98765 43210" onChange={v => setInfo(i => ({ ...i, phone: v }))} />
          <Field label="Location" id="pi-location" value={info.location} placeholder="e.g. India" onChange={v => setInfo(i => ({ ...i, location: v }))} />
          <Field label="Resume URL" id="pi-resume" value={info.resumeUrl} placeholder="/resume/your_resume.pdf" onChange={v => setInfo(i => ({ ...i, resumeUrl: v }))} />
        </div>

        {/* Avatar Image Field with upload, preview & delete */}
        <div className="col-span-full flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 mt-2">
          {/* Preview circle on left */}
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-800 border-2 border-indigo-500/30 flex-shrink-0 flex items-center justify-center group">
            {info.avatar ? (
              <>
                <img src={info.avatar} alt="Avatar Preview" className="w-full h-full object-cover" style={{ objectPosition: "50% 25%" }} />
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(true)}
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                  title="Click to preview large"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </>
            ) : (
              <span className="text-xs text-[var(--muted-foreground)]">No Photo</span>
            )}
          </div>

          <div className="flex-1 w-full space-y-2">
            <label htmlFor="pi-avatar" className="block text-xs font-semibold text-[var(--foreground)]">Avatar Image / Photo</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input id="pi-avatar" type="text" className="input flex-1 min-w-0" placeholder="/images/avatar.jpg or paste URL/Base64" value={info.avatar} onChange={e => setInfo(i => ({ ...i, avatar: e.target.value }))} />
              
              <div className="flex gap-2">
                <label className="btn btn-secondary cursor-pointer py-2 px-4 text-xs flex items-center gap-1.5 flex-shrink-0 relative overflow-hidden">
                  <span>Upload File</span>
                  <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => { setInfo(i => ({ ...i, avatar: reader.result as string })); };
                        reader.readAsDataURL(file);
                      }
                    }} />
                </label>

                {info.avatar && (
                  <button
                    type="button"
                    onClick={() => setInfo(i => ({ ...i, avatar: "" }))}
                    className="btn border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-2 px-3 text-xs flex items-center gap-1.5 flex-shrink-0 rounded-lg transition-all"
                    title="Delete uploaded image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
            <p className="text-[10px] text-[var(--muted-foreground)]">Upload a photo to convert to Base64, or specify a relative path.</p>
          </div>
        </div>
        <Field label="Short Bio" id="pi-bio" value={info.bio} placeholder="Write a short bio about yourself" onChange={v => setInfo(i => ({ ...i, bio: v }))} multiline />
        <Field label="Career Objective" id="pi-objective" value={info.careerObjective} placeholder="Describe your career goals and aspirations" onChange={v => setInfo(i => ({ ...i, careerObjective: v }))} multiline />
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold text-[var(--foreground)] text-sm border-b border-[var(--border)] pb-2">Hero Section</h3>

        {/* Profile Avatar & Orbital Ring Toggle Control */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-xs text-[var(--foreground)]">Hero Profile Photo & Orbital Block</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${draftData.heroContent.showProfileBlock !== false ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-rose-500/20 text-rose-400 border border-rose-500/30"}`}>
                {draftData.heroContent.showProfileBlock !== false ? "ON (Visible)" : "OFF (Hidden)"}
              </span>
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Turn ON or OFF the circular photo, orbital animation rings, and floating skill badges (Java, React, Spring, MySQL).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setHero(h => ({ ...h, showProfileBlock: h.showProfileBlock === false ? true : false }))}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${draftData.heroContent.showProfileBlock !== false ? "bg-indigo-600" : "bg-slate-700"}`}
            aria-label="Toggle Hero Profile Block"
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${draftData.heroContent.showProfileBlock !== false ? "translate-x-5" : "translate-x-0"}`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Hero Headline / Name" id="hero-headline" value={draftData.heroContent.headline || ""} placeholder="e.g. Aditya Pandey" onChange={v => setHero(h => ({ ...h, headline: v }))} />
          <Field label="Hero Subheadline" id="hero-subheadline" value={draftData.heroContent.subheadline || ""} placeholder="e.g. Full Stack Developer & Software Engineer" onChange={v => setHero(h => ({ ...h, subheadline: v }))} />
          <div className="col-span-full">
            <Field label="Hero Description" id="hero-desc" value={draftData.heroContent.description || ""} placeholder="I craft high-performance web applications..." onChange={v => setHero(h => ({ ...h, description: v }))} multiline />
          </div>
          <div className="col-span-full">
            <label htmlFor="hero-typing" className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">Typing Titles (re-writing text, comma separated)</label>
            <textarea id="hero-typing" rows={3} className="input resize-none font-mono text-xs"
              placeholder="e.g. Full Stack Developer, Spring Boot Engineer, React Developer"
              value={draftData.heroContent.typingTitles ? draftData.heroContent.typingTitles.join(", ") : ""}
              onChange={e => setHero(h => ({ ...h, typingTitles: e.target.value.split(",").map(k => k.trim()).filter(Boolean) }))} />
            <p className="text-[10px] text-[var(--muted-foreground)] mt-1">These titles will auto-type and delete sequentially in your home screen hero section.</p>
          </div>
        </div>
      </div>

      <div className="card flex items-center gap-3 !py-3">
        <Share2 className="w-4 h-4 text-pink-400 flex-shrink-0" />
        <p className="text-xs text-[var(--muted-foreground)]">Social media links have moved to the dedicated <span className="font-semibold text-[var(--foreground)]">Social Media</span> section in the sidebar.</p>
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save Changes"}
      </button>

      {/* Image Preview Modal */}
      {showPreviewModal && info.avatar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative max-w-2xl max-h-[85vh] overflow-hidden bg-slate-900 border border-white/10 rounded-2xl p-2 flex flex-col items-center">
            <button
              onClick={() => setShowPreviewModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-white hover:bg-slate-700 transition-all z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="overflow-auto w-full flex justify-center mt-8">
              <img src={info.avatar} alt="Full Preview" className="max-w-full max-h-[70vh] object-contain rounded-xl" />
            </div>
            <div className="p-3 text-xs text-slate-400 font-medium">Image Preview</div>
          </div>
        </div>
      )}
    </div>
  );
}

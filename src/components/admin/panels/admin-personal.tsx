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
      return localStorage.getItem("admin_gesture_clicks") || "4";
    }
    return "4";
  });
  const [phoneTaps, setPhoneTaps] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("admin_phone_taps") || "2";
    }
    return "2";
  });
  const [showPinText, setShowPinText] = useState(false);
  const [pinSaved, setPinSaved] = useState(false);

  const savePin = async () => {
    const pinVal = customPin.trim();
    if (pinVal) {
      localStorage.setItem("admin_master_pin", pinVal);
    } else {
      localStorage.removeItem("admin_master_pin");
    }

    // Call API to sync PIN directly into .env file
    try {
      await fetch("/api/admin/update-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinVal || "aditya@63076" }),
      });
    } catch (err) {
      console.warn("Could not sync PIN to .env:", err);
    }

    const clicksNum = Math.max(3, parseInt(gestureClicks, 10) || 4);
    localStorage.setItem("admin_gesture_clicks", clicksNum.toString());
    setGestureClicks(clicksNum.toString());

    const tapsNum = Math.max(1, parseInt(phoneTaps, 10) || 2);
    localStorage.setItem("admin_phone_taps", tapsNum.toString());
    setPhoneTaps(tapsNum.toString());

    setPinSaved(true);
    setTimeout(() => setPinSaved(false), 2000);
  };

  const resetPin = async () => {
    localStorage.removeItem("admin_master_pin");
    setCustomPin("");

    // Reset .env PIN back to aditya@63076
    try {
      await fetch("/api/admin/update-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: "aditya@63076" }),
      });
    } catch (err) {
      console.warn("Could not reset PIN in .env:", err);
    }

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
          <span className="text-[10px] text-[var(--muted-foreground)]">Stealth Security System</span>
        </div>

        <p className="text-xs text-[var(--muted-foreground)]">
          Set a custom Master Password and configure secret gestures for triggering Admin Verification and Phone Email Authorization.
        </p>

        <div className="flex flex-col sm:flex-row gap-2.5 items-end">
          <div className="flex-1 w-full relative">
            <label htmlFor="custom-pin" className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
              Master Security Password
            </label>
            <div className="relative">
              <input
                id="custom-pin"
                type={showPinText ? "text" : "password"}
                value={customPin}
                placeholder="e.g. aditya@63076 or custom secret password"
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
              Secret 404 Badge Clicks Threshold
            </label>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Number of consecutive rapid clicks on 404 Badge required to trigger Admin Verification Modal (default: 4 clicks).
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

        {/* Smartphone Icon Secret Taps Threshold Setting */}
        <div className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <label htmlFor="phone-taps-input" className="block text-xs font-semibold text-[var(--foreground)]">
              Smartphone Icon Taps for Authorization Email
            </label>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Number of consecutive taps on Smartphone Icon inside security modal required to send email notification (default: 2 taps).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="phone-taps-input"
              type="number"
              min={1}
              max={10}
              value={phoneTaps}
              onChange={(e) => setPhoneTaps(e.target.value)}
              className="input w-24 text-center font-bold text-sm"
            />
            <span className="text-xs text-[var(--muted-foreground)] font-medium">Taps</span>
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
        <div>
          <Field label="Bio / Summary" id="pi-bio" value={info.bio} placeholder="Write a short bio..." onChange={v => setInfo(i => ({ ...i, bio: v }))} multiline />
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold text-[var(--foreground)] text-sm border-b border-[var(--border)] pb-2">Hero Section Content</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Headline" id="hero-headline" value={draftData.heroContent.headline} placeholder="e.g. Building Next-Gen Web Apps" onChange={v => setHero(h => ({ ...h, headline: v }))} />
          <Field label="Subheadline" id="hero-subheadline" value={draftData.heroContent.subheadline} placeholder="Full Stack Developer & AI Engineer" onChange={v => setHero(h => ({ ...h, subheadline: v }))} />
          <Field label="Primary CTA Text" id="hero-cta1" value={draftData.heroContent.ctaPrimary} placeholder="View Projects" onChange={v => setHero(h => ({ ...h, ctaPrimary: v }))} />
          <Field label="Secondary CTA Text" id="hero-cta2" value={draftData.heroContent.ctaSecondary} placeholder="Contact Me" onChange={v => setHero(h => ({ ...h, ctaSecondary: v }))} />
        </div>
        <div>
          <Field label="Hero Description" id="hero-desc" value={draftData.heroContent.description} placeholder="Short intro paragraph on home page..." onChange={v => setHero(h => ({ ...h, description: v }))} multiline />
        </div>

        {/* Toggle Switch for Hero Profile Photo / Orbiting Badges Block */}
        <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between">
          <div className="space-y-0.5">
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              Show Profile Photo & Orbiting Tech Badges Block
            </label>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Enable or disable the animated profile photo avatar and orbiting badges on home page hero section.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setHero((h) => ({
                ...h,
                showProfileBlock: h.showProfileBlock === false ? true : false,
              }))
            }
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              draftData.heroContent.showProfileBlock !== false ? "bg-indigo-600" : "bg-slate-700"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                draftData.heroContent.showProfileBlock !== false ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="font-semibold text-[var(--foreground)] text-sm border-b border-[var(--border)] pb-2">Social Profile Links</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="GitHub URL" id="soc-github" value={social.github} placeholder="https://github.com/..." onChange={v => setSocial(s => ({ ...s, github: v }))} />
          <Field label="LinkedIn URL" id="soc-linkedin" value={social.linkedin} placeholder="https://linkedin.com/in/..." onChange={v => setSocial(s => ({ ...s, linkedin: v }))} />
          <Field label="Twitter / X URL" id="soc-twitter" value={social.twitter || ""} placeholder="https://x.com/..." onChange={v => setSocial(s => ({ ...s, twitter: v }))} />
          <Field label="YouTube URL" id="soc-youtube" value={social.youtube || ""} placeholder="https://youtube.com/..." onChange={v => setSocial(s => ({ ...s, youtube: v }))} />
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <button
          type="button"
          onClick={() => setShowPreviewModal(true)}
          className="btn btn-secondary flex items-center gap-2"
        >
          <Eye className="w-4 h-4" />
          <span>Preview Changes</span>
        </button>

        <button
          type="button"
          onClick={save}
          className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"} min-w-32 flex items-center justify-center gap-2`}
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              <span>Saved!</span>
            </>
          ) : (
            <span>Save All Changes</span>
          )}
        </button>
      </div>

      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative">
            <button
              onClick={() => setShowPreviewModal(false)}
              className="absolute top-4 right-4 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-bold text-lg text-[var(--foreground)] flex items-center gap-2">
              <Eye className="w-5 h-5 text-indigo-400" />
              Draft Preview: Personal Info
            </h3>

            <div className="space-y-2 text-sm bg-[var(--background)] p-4 rounded-xl border border-[var(--border)] font-mono text-xs">
              <p><strong>Name:</strong> {info.name}</p>
              <p><strong>Title:</strong> {info.title}</p>
              <p><strong>Email:</strong> {info.email}</p>
              <p><strong>Phone:</strong> {info.phone}</p>
              <p><strong>Location:</strong> {info.location}</p>
              <p><strong>Master Password Set:</strong> {customPin ? "Yes (Custom)" : "No (Default .env)"}</p>
              <p><strong>404 Badge Clicks:</strong> {gestureClicks}</p>
              <p><strong>Phone Icon Taps:</strong> {phoneTaps}</p>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="btn btn-primary"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

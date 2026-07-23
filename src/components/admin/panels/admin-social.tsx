"use client";

import { useState } from "react";
import { usePortfolio } from "@/lib/portfolio-context";
import { SocialLinks } from "@/types";
import { ExternalLink, CheckCircle2 } from "lucide-react";
import { GithubIcon, LinkedInIcon, TwitterXIcon } from "@/components/ui/social-icons";

interface SocialFieldProps {
  label: string;
  id: string;
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
  icon: React.ReactNode;
  brandColor: string;
}

const SocialField = ({ label, id, value, placeholder, onChange, icon, brandColor }: SocialFieldProps) => (
  <div className="group relative p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300">
    <div className="flex items-center gap-3 mb-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${brandColor} transition-colors`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <label htmlFor={id} className="block text-xs font-semibold text-[var(--foreground)]">{label}</label>
        {value && (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 truncate transition-colors"
          >
            <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
            <span className="truncate">{value}</span>
          </a>
        )}
      </div>
      {value && (
        <div className="w-5 h-5 rounded-full bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
        </div>
      )}
    </div>
    <input
      id={id}
      type="url"
      className="input w-full"
      value={value}
      placeholder={placeholder}
      onChange={e => onChange(e.target.value)}
    />
  </div>
);

// YouTube SVG icon component
const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

// Globe/Website icon
const GlobeIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

export default function AdminSocial() {
  const { draftData, setDraftData, saveChanges } = usePortfolio();
  const social = draftData.socialLinks;
  const [saved, setSaved] = useState(false);

  const setSocial = (updater: (prev: SocialLinks) => SocialLinks) => {
    setDraftData(prev => ({
      ...prev,
      socialLinks: updater(prev.socialLinks)
    }));
  };

  const save = () => {
    saveChanges();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const filledCount = [social.github, social.linkedin, social.twitter, social.youtube, social.website].filter(Boolean).length;

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">Social Media Links</h2>
        <p className="text-sm text-[var(--muted-foreground)]">Manage your social media profiles. These links appear in the navbar, hero section, footer, and contact section.</p>
      </div>

      {/* Stats bar */}
      <div className="card flex items-center gap-4 !py-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${filledCount >= 3 ? "bg-emerald-400" : filledCount >= 1 ? "bg-amber-400" : "bg-red-400"}`} />
          <span className="text-xs text-[var(--muted-foreground)]">
            <span className="font-semibold text-[var(--foreground)]">{filledCount}</span> of 5 profiles linked
          </span>
        </div>
        <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
            style={{ width: `${(filledCount / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* Social links grid */}
      <div className="card space-y-3">
        <h3 className="font-semibold text-[var(--foreground)] text-sm border-b border-[var(--border)] pb-2">Your Profiles</h3>
        
        <div className="grid grid-cols-1 gap-3">
          <SocialField
            label="GitHub"
            id="social-github"
            value={social.github}
            placeholder="https://github.com/your-username"
            onChange={v => setSocial(s => ({ ...s, github: v }))}
            icon={<GithubIcon className="w-4.5 h-4.5 text-white" />}
            brandColor="bg-gray-800 border border-gray-700"
          />
          
          <SocialField
            label="LinkedIn"
            id="social-linkedin"
            value={social.linkedin}
            placeholder="https://linkedin.com/in/your-profile"
            onChange={v => setSocial(s => ({ ...s, linkedin: v }))}
            icon={<LinkedInIcon className="w-4.5 h-4.5 text-white" />}
            brandColor="bg-blue-700 border border-blue-600"
          />
          
          <SocialField
            label="Twitter / X"
            id="social-twitter"
            value={social.twitter || ""}
            placeholder="https://twitter.com/your-handle"
            onChange={v => setSocial(s => ({ ...s, twitter: v }))}
            icon={<TwitterXIcon className="w-4.5 h-4.5 text-white" />}
            brandColor="bg-slate-800 border border-slate-700"
          />
          
          <SocialField
            label="YouTube"
            id="social-youtube"
            value={social.youtube || ""}
            placeholder="https://youtube.com/@your-channel"
            onChange={v => setSocial(s => ({ ...s, youtube: v }))}
            icon={<YoutubeIcon className="w-4.5 h-4.5 text-white" />}
            brandColor="bg-red-700 border border-red-600"
          />
          
          <SocialField
            label="Personal Website"
            id="social-website"
            value={social.website || ""}
            placeholder="https://yourwebsite.com"
            onChange={v => setSocial(s => ({ ...s, website: v }))}
            icon={<GlobeIcon className="w-4.5 h-4.5 text-white" />}
            brandColor="bg-indigo-700 border border-indigo-600"
          />
        </div>
      </div>

      <button onClick={save} className={`btn ${saved ? "bg-emerald-500 text-white" : "btn-primary"}`}>
        {saved ? "✓ Saved!" : "Save Changes"}
      </button>
    </div>
  );
}

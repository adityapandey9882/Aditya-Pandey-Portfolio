"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Code2, Folder, Briefcase, GraduationCap, Award,
  Star, Settings, Download, Upload, RotateCcw,
  Save, LogOut, ChevronRight, Home, PanelLeftClose, PanelLeft,
  CheckCircle2, AlertTriangle, Share2
} from "lucide-react";
import Link from "next/link";
import { usePortfolio } from "@/lib/portfolio-context";
import AdminPersonal from "./panels/admin-personal";
import AdminSkills from "./panels/admin-skills";
import AdminProjects from "./panels/admin-projects";
import AdminExperience from "./panels/admin-experience";
import AdminEducation from "./panels/admin-education";
import AdminCertifications from "./panels/admin-certifications";
import AdminTestimonials from "./panels/admin-testimonials";
import AdminSEO from "./panels/admin-seo";
import AdminSocial from "./panels/admin-social";

const NAV_ITEMS = [
  { id: "personal", label: "Personal Info", icon: User, color: "text-indigo-400" },
  { id: "social", label: "Social Media", icon: Share2, color: "text-pink-400" },
  { id: "skills", label: "Skills", icon: Code2, color: "text-purple-400" },
  { id: "projects", label: "Projects", icon: Folder, color: "text-cyan-400" },
  { id: "experience", label: "Experience", icon: Briefcase, color: "text-emerald-400" },
  { id: "education", label: "Education", icon: GraduationCap, color: "text-amber-400" },
  { id: "certifications", label: "Certifications", icon: Award, color: "text-rose-400" },
  { id: "testimonials", label: "Testimonials", icon: Star, color: "text-yellow-400" },
  { id: "seo", label: "SEO Settings", icon: Settings, color: "text-slate-400" },
];

type ToastState = { type: "success" | "error" | "warning"; msg: string } | null;

interface AdminDashboardProps {
  onLock?: () => void;
}

export default function AdminDashboard({ onLock }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState("personal");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toast, setToast] = useState<ToastState>(null);
  const { exportJSON, importJSON, resetData, saveChanges } = usePortfolio();

  const showToast = (type: "success" | "error" | "warning", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const text = await file.text();
      const ok = importJSON(text);
      if (ok) showToast("success", "Portfolio data imported successfully!");
      else showToast("error", "Invalid JSON file. Please check the format.");
    };
    input.click();
  };

  const handleReset = () => {
    if (confirm("⚠️ This will reset ALL data to defaults. Are you sure?")) {
      resetData();
      showToast("warning", "Reset to default data.");
    }
  };


  const handleSave = () => {
    saveChanges();
    showToast("success", "Changes saved successfully!");
  };

  const renderPanel = () => {
    switch (activeTab) {
      case "personal": return <AdminPersonal />;
      case "social": return <AdminSocial />;
      case "skills": return <AdminSkills />;
      case "projects": return <AdminProjects />;
      case "experience": return <AdminExperience />;
      case "education": return <AdminEducation />;
      case "certifications": return <AdminCertifications />;
      case "testimonials": return <AdminTestimonials />;
      case "seo": return <AdminSEO />;
      default: return <AdminPersonal />;
    }
  };

  const activeItem = NAV_ITEMS.find(n => n.id === activeTab);

  return (
    <div className="h-screen max-h-screen overflow-hidden admin-dash-bg flex flex-col">
      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -60, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -60, x: "-50%" }}
            className="fixed top-5 left-1/2 z-[100] flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl text-sm font-medium backdrop-blur-xl"
            style={{
              background: toast.type === "success" ? "rgba(16,185,129,0.15)" : toast.type === "error" ? "rgba(239,68,68,0.15)" : "rgba(245,158,11,0.15)",
              borderColor: toast.type === "success" ? "rgba(16,185,129,0.35)" : toast.type === "error" ? "rgba(239,68,68,0.35)" : "rgba(245,158,11,0.35)",
              color: toast.type === "success" ? "#34d399" : toast.type === "error" ? "#f87171" : "#fbbf24"
            }}
          >
            {toast.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top bar */}
      <header className="h-14 border-b border-white/5 flex items-center justify-between px-4 admin-topbar sticky top-0 z-40">
        {/* Left: Logo + Breadcrumb */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="h-11 w-auto flex-shrink-0 flex items-center justify-center">
              <img src="/images/logo.png" alt="Logo" className="h-full w-auto object-contain" />
            </div>
            <span className="font-bold text-sm text-white hidden sm:block">Portfolio</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-sm text-slate-400 capitalize flex items-center gap-1.5">
            {activeItem && <activeItem.icon className={`w-3.5 h-3.5 ${activeItem.color}`} />}
            {activeItem?.label}
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={exportJSON}
            className="admin-action-btn gap-1.5 hidden sm:flex"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Export</span>
          </button>
          <button
            onClick={handleImport}
            className="admin-action-btn gap-1.5 hidden sm:flex"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Import</span>
          </button>
          <button
            onClick={handleReset}
            className="admin-action-btn gap-1.5 text-red-400 hover:bg-red-500/10 hover:border-red-500/30 hidden sm:flex"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Reset</span>
          </button>
          <button
            onClick={handleSave}
            className="admin-save-btn gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            Save
          </button>
          <Link
            href="/"
            className="admin-action-btn gap-1.5 ml-1"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Portfolio</span>
          </Link>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${sidebarOpen ? "w-56" : "w-14"} admin-sidebar flex flex-col transition-all duration-300 flex-shrink-0 overflow-hidden`}
        >
          <div className="p-2.5 flex-1">
            {sidebarOpen && (
              <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-3 mb-3 mt-1">
                Navigation
              </p>
            )}
            <nav className="space-y-0.5" aria-label="Admin navigation">
              {NAV_ITEMS.map(({ id, label, icon: Icon, color }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all text-left relative overflow-hidden group ${
                      isActive
                        ? "admin-nav-active"
                        : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                    }`}
                    title={!sidebarOpen ? label : undefined}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="admin-nav-pill"
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/15 to-purple-500/10 border border-indigo-500/25"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon className={`w-4 h-4 flex-shrink-0 relative z-10 ${isActive ? color : "text-slate-600 group-hover:text-slate-400"} transition-colors`} />
                    {sidebarOpen && (
                      <span className="truncate relative z-10">{label}</span>
                    )}
                    {isActive && sidebarOpen && (
                      <div className={`w-1.5 h-1.5 rounded-full ml-auto flex-shrink-0 relative z-10 ${color.replace("text-", "bg-")}`} />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar footer */}
          <div className="p-2.5 border-t border-white/5 space-y-1">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-600 hover:text-slate-400 hover:bg-white/5 transition-all"
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-4 h-4 flex-shrink-0" />
              ) : (
                <PanelLeft className="w-4 h-4 flex-shrink-0" />
              )}
              {sidebarOpen && <span>Collapse</span>}
            </button>
            <Link
              href="/"
              onClick={() => {
                sessionStorage.removeItem("admin_authenticated");
                if (onLock) onLock();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-600 hover:text-red-400 hover:bg-red-500/5 transition-all"
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              {sidebarOpen && <span>Exit Admin</span>}
            </Link>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto admin-main-content" role="main">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="p-6 md:p-8 max-w-5xl mx-auto w-full"
            >
              {renderPanel()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Footer notice */}
      <footer className="border-t border-white/5 px-4 py-2 admin-topbar text-[10px] text-slate-600 text-center flex items-center justify-center gap-3">
        <span>Frontend-only CMS</span>
        <span className="w-1 h-1 rounded-full bg-slate-700 inline-block" />
        <span>Data saved to localStorage</span>
        <span className="w-1 h-1 rounded-full bg-slate-700 inline-block" />
        <span>Use Export/Import JSON to backup</span>
      </footer>
    </div>
  );
}

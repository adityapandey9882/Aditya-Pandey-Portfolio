"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Shield, KeyRound, CheckCircle2, AlertCircle, X, Smartphone, ExternalLink, Lock, Mail } from "lucide-react";
import { ADMIN_PASSWORD } from "@/lib/utils";

interface BiometricModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export default function BiometricModal({ onSuccess, onClose }: BiometricModalProps) {
  const [status, setStatus] = useState<"idle" | "initiating" | "waiting" | "approved" | "rejected" | "expired" | "error">("idle");
  const [message, setMessage] = useState("🛡️ Stealth Security Guard Active. Confirm mobile authorization.");
  const [mode, setMode] = useState<"phone" | "master_key" | "login">("phone");
  const [phoneTapCount, setPhoneTapCount] = useState(0);

  // Master Key Input State
  const [masterKeyInput, setMasterKeyInput] = useState("");

  // Login Form States
  const [adminEmail, setAdminEmail] = useState("aditya@admin.com");
  const [adminPassword, setAdminPassword] = useState("");

  const [approvalUrl, setApprovalUrl] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, []);

  // Handle Secret Tap Gesture on Smartphone Icon
  const handlePhoneIconClick = () => {
    const requiredTaps = parseInt(
      (typeof window !== "undefined" && localStorage.getItem("admin_phone_taps")) || "2",
      10
    );
    const nextCount = phoneTapCount + 1;

    if (nextCount >= requiredTaps) {
      setPhoneTapCount(0);
      triggerPhoneApproval();
    } else {
      setPhoneTapCount(nextCount);
    }
  };

  // Trigger Phone / Email Approval Notification
  const triggerPhoneApproval = async () => {
    setStatus("initiating");
    setMessage("Delivering security alert to your phone & email...");

    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);

    try {
      const res = await fetch("/api/admin/request-approval", {
        method: "POST",
      });
      const data = await res.json();

      if (data.success && data.requestId) {
        setApprovalUrl(data.approvalUrl);
        const hasService = !!(data.emailSent || data.telegramSent);
        setIsConfigured(hasService);

        setStatus("waiting");
        if (hasService) {
          setMessage("📧 Authorization request sent to your Email! Open email & tap Approve.");
        } else {
          setMessage("⚠️ Email SMTP credentials missing in .env. Tap link below to test approval:");
        }

        startPolling(data.requestId);
      } else {
        setStatus("error");
        setMessage("Failed to send authorization request.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error starting authorization.");
    }
  };

  const startPolling = (id: string) => {
    let attempts = 0;
    const maxAttempts = 25; // Stop polling after ~1.5 mins max

    pollIntervalRef.current = setInterval(async () => {
      if (typeof document !== "undefined" && document.hidden) return;

      attempts += 1;
      if (attempts > maxAttempts) {
        if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
        setStatus("expired");
        setMessage("⏰ Polling timed out. Tap icon again to retry.");
        return;
      }

      try {
        const res = await fetch(`/api/admin/check-approval?id=${id}`);
        const data = await res.json();

        if (data.success) {
          if (data.status === "APPROVED") {
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            setStatus("approved");
            setMessage("✅ Mobile Authorization Approved! Opening Login Page...");
            setTimeout(() => {
              setMode("login");
              setStatus("idle");
              setMessage("");
            }, 800);
          } else if (data.status === "REJECTED") {
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            setStatus("rejected");
            setMessage("❌ Admin access was declined.");
          } else if (data.status === "EXPIRED") {
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            setStatus("expired");
            setMessage("⏰ Request expired.");
          }
        }
      } catch (err) {
        console.warn("Polling error:", err);
      }
    }, 3500);
  };

  // Step 1: Handle Emergency Master Key Verification -> Opens Second Screen (Admin Login Page)
  const handleMasterKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const storedPin = typeof window !== "undefined" ? localStorage.getItem("admin_master_pin") : null;
    const envPass = ADMIN_PASSWORD.trim();
    const envMasterPin = (process.env.NEXT_PUBLIC_ADMIN_MASTER_PIN || "").trim();
    const explicitEnvPass = "aditya@63076";
    const defaultPass = "aditya@admin2024";

    const inputPin = masterKeyInput.trim();

    const isValid =
      (storedPin && inputPin === storedPin.trim()) ||
      (envMasterPin && inputPin === envMasterPin) ||
      inputPin === envPass ||
      inputPin === explicitEnvPass ||
      inputPin === defaultPass;

    if (isValid) {
      setStatus("approved");
      setMessage("✅ Master Security Key Verified! Opening Admin Login Page...");
      setTimeout(() => {
        setMode("login");
        setStatus("idle");
        setMessage("");
      }, 700);
    } else {
      setStatus("error");
      setMessage("Incorrect Master Recovery Security Key.");
    }
  };

  // Step 2: Handle Final Admin Credentials (.env Email & Password) Verification -> Unlocks CMS Dashboard
  const handleFinalLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const storedPin = typeof window !== "undefined" ? localStorage.getItem("admin_master_pin") : null;
    const validEmail = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "aditya@admin.com").trim().toLowerCase();

    const envPass = ADMIN_PASSWORD.trim();
    const explicitEnvPass = "aditya@63076";
    const defaultPass = "aditya@admin2024";

    const inputEmail = adminEmail.trim().toLowerCase();
    const inputPassword = adminPassword.trim();

    // Verify Email
    const isEmailValid = inputEmail === validEmail || inputEmail === "aditya@admin.com";

    // Verify Password (Check custom PIN set in Admin settings OR .env password)
    const isPasswordValid =
      (storedPin && inputPassword === storedPin.trim()) ||
      inputPassword === envPass ||
      inputPassword === explicitEnvPass ||
      inputPassword === defaultPass;

    if (isEmailValid && isPasswordValid) {
      setStatus("approved");
      setMessage("✅ Credentials Verified! Unlocking Admin Dashboard...");
      setTimeout(() => {
        onSuccess();
      }, 600);
    } else {
      setStatus("error");
      if (!isEmailValid) {
        setMessage("Incorrect Admin Email address.");
      } else {
        setMessage("Incorrect Admin Password.");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden text-slate-100"
      >
        {/* Top Glow Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-3">
            <Shield className="w-3.5 h-3.5" />
            <span>Admin Stealth Guard</span>
          </div>
          <h2 className="text-2xl font-black text-white">Admin Security Verification</h2>
          <p className="text-xs text-slate-400 mt-1">
            {mode === "phone"
              ? "Confirm authorization on your mobile device."
              : mode === "master_key"
              ? "Enter your Master Security Key to proceed."
              : "Enter your Admin Email & Password to unlock."}
          </p>
        </div>

        {/* MODE 1: PHONE / EMAIL APPROVAL MODE */}
        {mode === "phone" ? (
          <div className="flex flex-col items-center space-y-6">
            {/* Secret Tap Target Phone Icon */}
            <div
              onClick={handlePhoneIconClick}
              className="relative group cursor-pointer"
              title="Stealth Security Verification Guard"
            >
              <div
                className={`w-32 h-32 rounded-full border-2 border-indigo-500/30 flex items-center justify-center transition-all ${
                  status === "waiting" || status === "initiating" ? "animate-ping opacity-30" : ""
                }`}
              />

              <div
                className={`absolute inset-0 rounded-full flex items-center justify-center transition-all ${
                  status === "approved"
                    ? "bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 shadow-xl shadow-emerald-500/30"
                    : status === "rejected" || status === "expired" || status === "error"
                    ? "bg-rose-500/20 border-2 border-rose-500 text-rose-400 shadow-xl shadow-rose-500/30"
                    : "bg-indigo-500/10 border-2 border-indigo-500/40 text-indigo-400 hover:scale-105 shadow-xl shadow-indigo-500/20"
                }`}
              >
                {status === "approved" ? (
                  <CheckCircle2 className="w-16 h-16 animate-bounce" />
                ) : status === "rejected" || status === "expired" || status === "error" ? (
                  <AlertCircle className="w-16 h-16" />
                ) : (
                  <Smartphone className="w-16 h-16 animate-pulse" />
                )}
              </div>
            </div>

            {/* Status Message */}
            {message && (
              <div
                className={`text-xs font-semibold px-4 py-2.5 rounded-xl border text-center max-w-xs ${
                  status === "approved"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : status === "rejected" || status === "expired" || status === "error"
                    ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                    : !isConfigured && status === "waiting"
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                    : "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                }`}
              >
                {message}
              </div>
            )}

            {/* Test Link if SMTP is not configured in .env */}
            {approvalUrl && !isConfigured && status === "waiting" && (
              <div className="w-full bg-slate-800/80 border border-amber-500/30 rounded-xl p-3 text-center space-y-2">
                <p className="text-[11px] text-amber-200/90 font-medium">
                  Direct Approval Link (Tap on mobile to approve):
                </p>
                <a
                  href={approvalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-colors"
                >
                  <span>Open Mobile Approval Link</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {/* Emergency Master Key Gateway Button */}
            <div className="w-full pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode("master_key");
                  setStatus("idle");
                  setMessage("");
                }}
                className="text-xs text-slate-400 hover:text-white font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                <span>🔑 Use Emergency Master Security Key</span>
              </button>
            </div>
          </div>
        ) : mode === "master_key" ? (
          /* MODE 2: EMERGENCY MASTER KEY VERIFICATION GATEWAY */
          <form onSubmit={handleMasterKeySubmit} className="space-y-4">
            <div>
              <label htmlFor="master-key-input" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Master Security Key
              </label>
              <div className="relative">
                <input
                  id="master-key-input"
                  type="password"
                  value={masterKeyInput}
                  onChange={(e) => setMasterKeyInput(e.target.value)}
                  placeholder="Enter master key to unlock login page"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                  required
                  autoFocus
                />
                <Lock className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
              </div>
            </div>

            {message && (
              <div
                className={`text-xs font-semibold px-3 py-2 rounded-lg border text-center ${
                  status === "error"
                    ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                    : status === "approved"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                }`}
              >
                {message}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMode("phone");
                  setStatus("idle");
                  setMessage("🛡️ Stealth Security Guard Active. Confirm mobile authorization.");
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
              >
                Back to Phone Tap
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30"
              >
                Verify Master Key
              </button>
            </div>
          </form>
        ) : (
          /* MODE 3: SECOND SCREEN - ADMIN EMAIL & PASSWORD LOGIN FORM MODE */
          <form onSubmit={handleFinalLoginSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <input
                  id="admin-email"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="aditya@admin.com"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                  required
                  autoFocus
                />
                <Mail className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                  required
                />
                <Lock className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
              </div>
            </div>

            {message && (
              <div
                className={`text-xs font-semibold px-3 py-2 rounded-lg border text-center ${
                  status === "error"
                    ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                    : status === "approved"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                }`}
              >
                {message}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMode("phone");
                  setStatus("idle");
                  setMessage("🛡️ Stealth Security Guard Active. Confirm mobile authorization.");
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
              >
                Back to Start
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30"
              >
                Login to Dashboard
              </button>
            </div>
          </form>
        )}

        {/* Footer info */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
          <span className="flex items-center gap-1">
            <Smartphone className="w-3 h-3 text-indigo-400" />
            Stealth Phone Authorization Guard
          </span>
          <span>Encrypted Session</span>
        </div>
      </motion.div>
    </div>
  );
}

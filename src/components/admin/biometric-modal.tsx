"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Shield, KeyRound, CheckCircle2, AlertCircle, X, Smartphone, ExternalLink, RefreshCw, Lock } from "lucide-react";
import { ADMIN_PASSWORD } from "@/lib/utils";

interface BiometricModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export default function BiometricModal({ onSuccess, onClose }: BiometricModalProps) {
  const [status, setStatus] = useState<"initiating" | "waiting" | "approved" | "rejected" | "expired" | "error">("initiating");
  const [message, setMessage] = useState("Initializing phone verification...");
  const [mode, setMode] = useState<"phone" | "password">("phone");
  const [masterPassword, setMasterPassword] = useState("");
  const [requestId, setRequestId] = useState<string | null>(null);
  const [approvalUrl, setApprovalUrl] = useState<string | null>(null);
  const [telegramSent, setTelegramSent] = useState(false);

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Automatically trigger phone approval request on mount
  useEffect(() => {
    triggerPhoneApproval();

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, []);

  const triggerPhoneApproval = async () => {
    setStatus("initiating");
    setMessage("Sending login request to your phone...");

    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);

    try {
      const res = await fetch("/api/admin/request-approval", {
        method: "POST",
      });
      const data = await res.json();

      if (data.success && data.requestId) {
        setRequestId(data.requestId);
        setApprovalUrl(data.approvalUrl);
        setTelegramSent(!!data.telegramSent);
        setStatus("waiting");
        setMessage(
          data.telegramSent
            ? "📲 Telegram Alert sent to your phone! Tap Approve on phone."
            : "📲 Login request sent to phone! Tap Approve on phone."
        );

        // Start polling status every 1.5 seconds
        startPolling(data.requestId);
      } else {
        setStatus("error");
        setMessage("Failed to initiate phone verification request.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error starting phone approval.");
    }
  };

  const startPolling = (id: string) => {
    pollIntervalRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/admin/check-approval?id=${id}`);
        const data = await res.json();

        if (data.success) {
          if (data.status === "APPROVED") {
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            setStatus("approved");
            setMessage("✅ Approved on phone! Unlocking Admin Dashboard...");
            setTimeout(() => {
              onSuccess();
            }, 800);
          } else if (data.status === "REJECTED") {
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            setStatus("rejected");
            setMessage("❌ Admin access was declined from phone.");
          } else if (data.status === "EXPIRED") {
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            setStatus("expired");
            setMessage("⏰ Request expired. Click retry to send new alert.");
          }
        }
      } catch (err) {
        console.warn("Polling error:", err);
      }
    }, 1500);
  };

  // Handle Master Password / Recovery PIN Fallback
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const storedPin = typeof window !== "undefined" ? localStorage.getItem("admin_master_pin") : null;
    const envPin = ADMIN_PASSWORD;
    const defaultPin = "aditya@admin2024";
    const explicitEnvPin = "aditya@63076";

    const inputPin = masterPassword.trim();

    const isValid =
      (storedPin && inputPin === storedPin.trim()) ||
      inputPin === envPin.trim() ||
      inputPin === defaultPin.trim() ||
      inputPin === explicitEnvPin.trim();

    if (isValid) {
      setStatus("approved");
      setMessage("Master Recovery Security Key verified!");
      setTimeout(() => {
        onSuccess();
      }, 500);
    } else {
      setStatus("error");
      setMessage("Incorrect Master Recovery Security Key.");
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
            <span>Stealth Phone Security Guard</span>
          </div>
          <h2 className="text-2xl font-black text-white">Admin Security Verification</h2>
          <p className="text-xs text-slate-400 mt-1">
            {mode === "phone"
              ? "Confirm login approval on your mobile phone."
              : "Enter your Master Admin Security Key."}
          </p>
        </div>

        {/* PHONE APPROVAL MODE */}
        {mode === "phone" ? (
          <div className="flex flex-col items-center space-y-6">
            {/* Animated Phone Approval Pulse Icon */}
            <div className="relative group cursor-pointer" onClick={triggerPhoneApproval}>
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
                    : "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                }`}
              >
                {message}
              </div>
            )}

            {/* Direct Link Preview / Resend Button */}
            {approvalUrl && status === "waiting" && (
              <div className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl p-3 text-center">
                <p className="text-[11px] text-slate-400 mb-1.5">
                  {telegramSent
                    ? "Check Telegram on your phone or use direct link below:"
                    : "Open this approval link on your phone:"}
                </p>
                <a
                  href={approvalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 underline font-medium truncate max-w-full"
                >
                  <span>Open Mobile Approval Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {/* Main Action Buttons */}
            <div className="w-full space-y-3">
              <button
                type="button"
                onClick={triggerPhoneApproval}
                disabled={status === "initiating"}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${status === "initiating" ? "animate-spin" : ""}`} />
                <span>Resend Request to Phone</span>
              </button>

              <button
                type="button"
                onClick={() => setMode("password")}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-medium border border-slate-700 flex items-center justify-center gap-2 transition-all"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Use Master Password Fallback</span>
              </button>
            </div>
          </div>
        ) : (
          /* MASTER PASSWORD FALLBACK MODE */
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label htmlFor="master-key" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Master Security Key
              </label>
              <div className="relative">
                <input
                  id="master-key"
                  type="password"
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  placeholder="Enter master admin key"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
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
                    : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                }`}
              >
                {message}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMode("phone")}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
              >
                Back to Phone Auth
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30"
              >
                Verify Key
              </button>
            </div>
          </form>
        )}

        {/* Footer info */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
          <span className="flex items-center gap-1">
            <Smartphone className="w-3 h-3 text-indigo-400" />
            Direct Phone Approval Guard
          </span>
          <span>Encrypted Session</span>
        </div>
      </motion.div>
    </div>
  );
}

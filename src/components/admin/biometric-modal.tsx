"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fingerprint, Shield, KeyRound, CheckCircle2, AlertCircle, X, Sparkles, Smartphone, Lock } from "lucide-react";
import { authenticatePasskey, registerPasskey, hasRegisteredPasskey, isWebAuthnSupported } from "@/lib/webauthn";
import { ADMIN_PASSWORD } from "@/lib/utils";

interface BiometricModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export default function BiometricModal({ onSuccess, onClose }: BiometricModalProps) {
  const [status, setStatus] = useState<"idle" | "scanning" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"passkey" | "password">("passkey");
  const [masterPassword, setMasterPassword] = useState("");
  const [hasRegistered, setHasRegistered] = useState(false);
  const [webAuthnOk, setWebAuthnOk] = useState(true);

  useEffect(() => {
    setHasRegistered(hasRegisteredPasskey());
    setWebAuthnOk(isWebAuthnSupported());
  }, []);

  // Handle Biometric Fingerprint Authenticate
  const handleScanFingerprint = async () => {
    setStatus("scanning");
    setMessage("Scanning Fingerprint / Passkey...");

    const res = await authenticatePasskey();
    if (res.success) {
      setStatus("success");
      setMessage(res.message || "Fingerprint verified!");
      setTimeout(() => {
        onSuccess();
      }, 700);
    } else {
      setStatus("error");
      setMessage(res.message || "Biometric scan failed.");
    }
  };

  // Handle Register Fingerprint on this device
  const handleRegisterDevice = async () => {
    setStatus("scanning");
    setMessage("Registering Fingerprint on this device...");

    const res = await registerPasskey("Aditya Pandey");
    if (res.success) {
      setHasRegistered(true);
      setStatus("success");
      setMessage("Fingerprint registered successfully! Verifying...");
      setTimeout(() => {
        onSuccess();
      }, 800);
    } else {
      setStatus("error");
      setMessage(res.message || "Fingerprint registration failed.");
    }
  };

  // Handle Master Password / Recovery PIN Fallback
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const storedPin = typeof window !== "undefined" ? localStorage.getItem("admin_master_pin") : null;
    const validPin = storedPin || ADMIN_PASSWORD;

    if (masterPassword.trim() === validPin.trim() || masterPassword.trim() === ADMIN_PASSWORD) {
      setStatus("success");
      setMessage("Master Recovery PIN verified!");
      setTimeout(() => {
        onSuccess();
      }, 500);
    } else {
      setStatus("error");
      setMessage("Incorrect Master Recovery PIN / Key.");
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
            <span>Biometric Security Guard</span>
          </div>
          <h2 className="text-2xl font-black text-white">Admin Security Verification</h2>
          <p className="text-xs text-slate-400 mt-1">
            {mode === "passkey"
              ? "Verify your Fingerprint, Touch ID, or Face ID to unlock."
              : "Enter your Master Admin Security Key."}
          </p>
        </div>

        {/* PASSKEY / FINGERPRINT MODE */}
        {mode === "passkey" ? (
          <div className="flex flex-col items-center space-y-6">
            {/* Animated Fingerprint Scanner Icon */}
            <div className="relative group cursor-pointer" onClick={hasRegistered ? handleScanFingerprint : handleRegisterDevice}>
              {/* Outer Pulsing Rings */}
              <div
                className={`w-32 h-32 rounded-full border-2 border-indigo-500/30 flex items-center justify-center transition-all ${
                  status === "scanning" ? "animate-ping opacity-30" : ""
                }`}
              />

              <div
                className={`absolute inset-0 rounded-full flex items-center justify-center transition-all ${
                  status === "success"
                    ? "bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 shadow-xl shadow-emerald-500/30"
                    : status === "error"
                    ? "bg-rose-500/20 border-2 border-rose-500 text-rose-400 shadow-xl shadow-rose-500/30"
                    : "bg-indigo-500/10 border-2 border-indigo-500/40 text-indigo-400 hover:scale-105 shadow-xl shadow-indigo-500/20"
                }`}
              >
                {status === "success" ? (
                  <CheckCircle2 className="w-16 h-16 animate-bounce" />
                ) : status === "error" ? (
                  <AlertCircle className="w-16 h-16" />
                ) : (
                  <Fingerprint className="w-16 h-16 animate-pulse" />
                )}
              </div>
            </div>

            {/* Status Message */}
            {message && (
              <div
                className={`text-xs font-semibold px-4 py-2 rounded-xl border text-center ${
                  status === "success"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : status === "error"
                    ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                    : "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                }`}
              >
                {message}
              </div>
            )}

            {/* Main Action Buttons */}
            <div className="w-full space-y-3">
              {hasRegistered ? (
                <button
                  type="button"
                  onClick={handleScanFingerprint}
                  disabled={status === "scanning"}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
                >
                  <Fingerprint className="w-5 h-5" />
                  <span>Scan Fingerprint / Passkey</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRegisterDevice}
                  disabled={status === "scanning"}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Register Phone / Device Fingerprint</span>
                </button>
              )}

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
                onClick={() => setMode("passkey")}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
              >
                Back to Fingerprint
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
            WebAuthn Biometric Guard
          </span>
          <span>Encrypted Session</span>
        </div>
      </motion.div>
    </div>
  );
}

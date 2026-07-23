"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ShieldCheck, ShieldAlert, CheckCircle2, XCircle, Smartphone, Lock, AlertTriangle } from "lucide-react";

function ApproveContent() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("id");

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"pending" | "approved" | "rejected" | "expired" | "error">("pending");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!requestId) {
      setStatus("error");
      setMessage("No approval request ID specified.");
      return;
    }

    // Check current status on load
    fetch(`/api/admin/check-approval?id=${requestId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) {
          setStatus("expired");
          setMessage("This login request has expired or does not exist.");
        } else if (data.status === "APPROVED") {
          setStatus("approved");
          setMessage("Admin login has already been approved!");
        } else if (data.status === "REJECTED") {
          setStatus("rejected");
          setMessage("Admin login was rejected.");
        } else if (data.status === "EXPIRED") {
          setStatus("expired");
          setMessage("This request has expired.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Unable to reach authentication server.");
      });
  }, [requestId]);

  const handleAction = async (action: "approve" | "reject") => {
    if (!requestId) return;
    setLoading(true);

    try {
      const res = await fetch("/api/admin/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: requestId, action }),
      });

      const data = await res.json();

      if (data.success) {
        setStatus(action === "approve" ? "approved" : "rejected");
        setMessage(data.message || (action === "approve" ? "Access granted!" : "Access denied."));
      } else {
        setStatus("error");
        setMessage(data.error || "Failed to update request status.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-sm bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden text-center"
      >
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500" />

        {/* Status Icons */}
        <div className="mb-6 flex justify-center">
          {status === "approved" ? (
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/30 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
          ) : status === "rejected" || status === "expired" || status === "error" ? (
            <div className="w-20 h-20 rounded-full bg-rose-500/20 border-2 border-rose-500 text-rose-400 flex items-center justify-center shadow-lg shadow-rose-500/30">
              <XCircle className="w-10 h-10" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full bg-indigo-500/20 border-2 border-indigo-500/40 text-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 animate-pulse">
              <ShieldCheck className="w-10 h-10" />
            </div>
          )}
        </div>

        {/* Heading */}
        <h1 className="text-xl font-black text-white mb-2">
          {status === "approved"
            ? "Access Granted!"
            : status === "rejected"
            ? "Access Denied"
            : status === "expired"
            ? "Request Expired"
            : status === "error"
            ? "Authentication Error"
            : "Admin Login Request"}
        </h1>

        <p className="text-xs text-slate-400 leading-relaxed mb-6">
          {message || "An admin login attempt was initiated on PC. Tap below to verify and grant access."}
        </p>

        {/* Action Buttons */}
        {status === "pending" && (
          <div className="space-y-3">
            <button
              onClick={() => handleAction("approve")}
              disabled={loading}
              className="w-full py-4 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all disabled:opacity-50"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{loading ? "Approving..." : "✅ Approve Admin Login"}</span>
            </button>

            <button
              onClick={() => handleAction("reject")}
              disabled={loading}
              className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-rose-400 font-semibold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" />
              <span>Reject Request</span>
            </button>
          </div>
        )}

        {/* Security Details Footer */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <Lock className="w-3.5 h-3.5 text-indigo-400" />
          <span>Stealth 1-Tap Security Shield</span>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminApprovePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#090d16]" />}>
      <ApproveContent />
    </Suspense>
  );
}

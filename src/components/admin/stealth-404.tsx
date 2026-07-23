"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Home, ShieldAlert } from "lucide-react";

interface Stealth404Props {
  onUnlockTrigger: () => void;
}

export default function Stealth404({ onUnlockTrigger }: Stealth404Props) {
  const [tapCount, setTapCount] = useState(0);
  const tapTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Check URL query parameters on mount for secret access key (?unlock=aditya, ?key=secret, etc.)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.has("unlock") || params.has("key") || params.has("secret") || params.has("admin")) {
        setTimeout(() => {
          onUnlockTrigger();
        }, 0);
      }
    }
  }, [onUnlockTrigger]);

  // Global Keyboard Shortcut: Ctrl + Shift + A
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === "A" || e.key === "a")) {
        e.preventDefault();
        onUnlockTrigger();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onUnlockTrigger]);

  // Secret Configurable Multi-Tap Gesture on the 404 badge
  const handleBadgeClick = () => {
    const requiredClicks = parseInt(
      (typeof window !== "undefined" && localStorage.getItem("admin_gesture_clicks")) || "6",
      10
    );

    const nextCount = tapCount + 1;

    if (nextCount >= requiredClicks) {
      setTapCount(0);
      setTimeout(() => {
        onUnlockTrigger();
      }, 0);
    } else {
      setTapCount(nextCount);
    }

    if (tapTimeoutRef.current) clearTimeout(tapTimeoutRef.current);
    tapTimeoutRef.current = setTimeout(() => {
      setTapCount(0);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Subtle Background Orbs */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-lg w-full text-center relative z-10 p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl shadow-2xl"
      >
        {/* Secret Tap Trigger Target: 404 Badge */}
        <div className="flex justify-center mb-6">
          <motion.div
            onClick={handleBadgeClick}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="cursor-pointer relative group inline-flex items-center justify-center"
            title="404 Page Not Found"
          >
            <div className="w-24 h-24 rounded-3xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-center shadow-lg group-hover:border-indigo-500/50 transition-colors">
              <ShieldAlert className="w-12 h-12 text-slate-500 group-hover:text-indigo-400 transition-colors" />
            </div>
          </motion.div>
        </div>

        <h1 className="text-6xl font-black tracking-tight text-white mb-3">404</h1>
        <h2 className="text-xl font-bold text-slate-300 mb-2">Page Not Found</h2>
        <p className="text-sm text-slate-400 leading-relaxed mb-8 max-w-sm mx-auto">
          The requested page URL does not exist or has been moved. Please check the web address or return to the homepage.
        </p>

        <div className="flex justify-center">
          <Link
            href="/"
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/30"
          >
            <Home className="w-4 h-4" />
            <span>Return to Portfolio</span>
          </Link>
        </div>
      </motion.div>

      {/* Footer Info */}
      <div className="mt-8 text-xs text-slate-600 font-mono">
        HTTP Status: 404 Error (Not Found)
      </div>
    </div>
  );
}

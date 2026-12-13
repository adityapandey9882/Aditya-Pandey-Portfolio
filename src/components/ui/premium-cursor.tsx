"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

type Mode = "default" | "link" | "card" | "text";

const INTERACTIVE = "a, button, [role='button'], summary, label, select";
const TEXT_INPUT = "input:not([type='checkbox']):not([type='radio']):not([type='range']), textarea, [contenteditable='true']";

/**
 * Premium two-part cursor for mouse users: a precise dot plus a soft ring that
 * trails behind on a spring and morphs over links, buttons and cards.
 * Only mounts for fine pointers with motion allowed; touch devices and
 * reduced-motion users keep the normal system cursor.
 */
export default function PremiumCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<Mode>("default");
  const [pressed, setPressed] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 420, damping: 34, mass: 0.5 });
  const ringY = useSpring(y, { stiffness: 420, damping: 34, mass: 0.5 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(fine.matches && !reduced.matches);
    sync();
    fine.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("has-premium-cursor");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const t = e.target as Element | null;
      const next: Mode = t?.closest?.(TEXT_INPUT)
        ? "text"
        : t?.closest?.(INTERACTIVE)
          ? "link"
          : t?.closest?.(".card")
            ? "card"
            : "default";
      setMode((m) => (m === next ? m : next));
    };
    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.classList.remove("has-premium-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const ringSize = mode === "link" ? 56 : mode === "card" ? 72 : 34;
  const show = visible && mode !== "text";

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="premium-cursor-ring"
        data-mode={mode}
        style={{ x: ringX, y: ringY }}
        animate={{
          width: ringSize,
          height: ringSize,
          opacity: show ? 1 : 0,
          scale: pressed ? 0.82 : 1,
        }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
      />
      <motion.div
        aria-hidden="true"
        className="premium-cursor-dot"
        style={{ x, y }}
        animate={{ opacity: show && mode !== "link" ? 1 : 0, scale: pressed ? 0.6 : 1 }}
        transition={{ duration: 0.15 }}
      />
    </>
  );
}

// ============================================================
// Portfolio Context + localStorage hook
// Admin panel saves to localStorage; portfolio reads from it,
// falling back to default data if nothing is stored.
// ============================================================

"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { PortfolioData } from "@/types";
import { defaultPortfolioData } from "@/data/portfolio";

const STORAGE_KEY = "portfolio_data";

interface PortfolioContextValue {
  data: PortfolioData;
  draftData: PortfolioData;
  setDraftData: React.Dispatch<React.SetStateAction<PortfolioData>>;
  saveChanges: () => void;
  resetData: () => void;
  exportJSON: () => void;
  importJSON: (json: string) => boolean;
  isLoaded: boolean;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioData>(defaultPortfolioData);
  const [draftData, setDraftData] = useState<PortfolioData>(defaultPortfolioData);
  const [isLoaded, setIsLoaded] = useState(false);

  // Hydrate from localStorage on mount & listen for real-time updates across tabs/windows
  useEffect(() => {
    const syncData = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as PortfolioData;
          setData(parsed);
          setDraftData(parsed);
        }
      } catch {
        // ignore parse errors — fall back to defaults
      } finally {
        setIsLoaded(true);
      }
    };

    syncData();

    window.addEventListener("storage", syncData);
    window.addEventListener("portfolio_updated", syncData);

    return () => {
      window.removeEventListener("storage", syncData);
      window.removeEventListener("portfolio_updated", syncData);
    };
  }, []);

  const saveChanges = useCallback(() => {
    const freshData = JSON.parse(JSON.stringify(draftData));
    setData(freshData);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(freshData));
      window.dispatchEvent(new Event("portfolio_updated"));
    } catch {
      console.warn("localStorage write failed — changes are in memory only.");
    }
  }, [draftData]);

  const resetData = useCallback(() => {
    setData(defaultPortfolioData);
    setDraftData(defaultPortfolioData);
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("portfolio_updated"));
  }, []);

  const exportJSON = useCallback(() => {
    const json = JSON.stringify(draftData, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [draftData]);

  const importJSON = useCallback(
    (json: string): boolean => {
      try {
        const parsed = JSON.parse(json) as PortfolioData;
        setDraftData(parsed);
        setData(parsed);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        window.dispatchEvent(new Event("portfolio_updated"));
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  return (
    <PortfolioContext.Provider
      value={{
        data,
        draftData,
        setDraftData,
        saveChanges,
        resetData,
        exportJSON,
        importJSON,
        isLoaded,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used within PortfolioProvider");
  return ctx;
}

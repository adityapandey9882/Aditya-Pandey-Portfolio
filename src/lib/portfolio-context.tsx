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
  updateData: (newData: PortfolioData) => void;
  resetData: () => void;
  exportJSON: () => void;
  importJSON: (json: string) => boolean;
  isLoaded: boolean;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioData>(defaultPortfolioData);
  const [isLoaded, setIsLoaded] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as PortfolioData;
        setData(parsed);
      }
    } catch {
      // ignore parse errors — fall back to defaults
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const updateData = useCallback((newData: PortfolioData) => {
    setData(newData);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    } catch {
      console.warn("localStorage write failed — changes are in memory only.");
    }
  }, []);

  const resetData = useCallback(() => {
    setData(defaultPortfolioData);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const exportJSON = useCallback(() => {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [data]);

  const importJSON = useCallback(
    (json: string): boolean => {
      try {
        const parsed = JSON.parse(json) as PortfolioData;
        updateData(parsed);
        return true;
      } catch {
        return false;
      }
    },
    [updateData]
  );

  return (
    <PortfolioContext.Provider
      value={{ data, updateData, resetData, exportJSON, importJSON, isLoaded }}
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

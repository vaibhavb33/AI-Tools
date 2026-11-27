"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ToolSummary } from "@/types/directory";

type ThemeMode = "light" | "dark";

interface WorkspaceContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  savedTools: ToolSummary[];
  isSaved: (id: string) => boolean;
  toggleSave: (tool: ToolSummary) => void;
  compareTools: ToolSummary[];
  isComparing: (id: string) => boolean;
  toggleCompare: (tool: ToolSummary) => void;
  clearCompare: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function ThemeAndWorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [searchOpen, setSearchOpen] = useState(false);
  const [savedTools, setSavedTools] = useState<ToolSummary[]>([]);
  const [compareTools, setCompareTools] = useState<ToolSummary[]>([]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("veristack_theme") as ThemeMode | null;
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
        document.documentElement.setAttribute("data-theme", savedTheme);
      }
      const rawSaved = localStorage.getItem("veristack_saved_tools");
      if (rawSaved) setSavedTools(JSON.parse(rawSaved) as ToolSummary[]);
      const rawCompare = localStorage.getItem("veristack_compare_tools");
      if (rawCompare) setCompareTools(JSON.parse(rawCompare) as ToolSummary[]);
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("veristack_theme", next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const isSaved = useCallback((id: string) => savedTools.some((t) => t.id === id), [savedTools]);

  const toggleSave = useCallback((tool: ToolSummary) => {
    setSavedTools((prev) => {
      const exists = prev.some((t) => t.id === tool.id);
      const next = exists ? prev.filter((t) => t.id !== tool.id) : [...prev, tool];
      try {
        localStorage.setItem("veristack_saved_tools", JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const isComparing = useCallback((id: string) => compareTools.some((t) => t.id === id), [compareTools]);

  const toggleCompare = useCallback((tool: ToolSummary) => {
    setCompareTools((prev) => {
      const exists = prev.some((t) => t.id === tool.id);
      let next = prev;
      if (exists) {
        next = prev.filter((t) => t.id !== tool.id);
      } else if (prev.length < 4) {
        next = [...prev, tool];
      }
      try {
        localStorage.setItem("veristack_compare_tools", JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareTools([]);
    try {
      localStorage.removeItem("veristack_compare_tools");
    } catch {
      // Ignore
    }
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        theme,
        toggleTheme,
        searchOpen,
        setSearchOpen,
        savedTools,
        isSaved,
        toggleSave,
        compareTools,
        isComparing,
        toggleCompare,
        clearCompare,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside ThemeAndWorkspaceProvider");
  return ctx;
}

"use client";

import { useLayoutEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "resume-analyzer-theme";

type Theme = "light" | "dark";

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark";
}

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export default function ThemeToggle({
  showLabel = false,
  className,
}: {
  showLabel?: boolean;
  className?: string;
}) {
  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    function syncTheme() {
      try {
        const storedTheme = window.localStorage.getItem(STORAGE_KEY);
        applyTheme(isTheme(storedTheme) ? storedTheme : systemTheme());
      } catch {
        applyTheme(systemTheme());
      }
    }

    function syncAcrossTabs(event: StorageEvent) {
      if (event.key === STORAGE_KEY) syncTheme();
    }

    syncTheme();
    media.addEventListener("change", syncTheme);
    window.addEventListener("storage", syncAcrossTabs);

    return () => {
      media.removeEventListener("change", syncTheme);
      window.removeEventListener("storage", syncAcrossTabs);
    };
  }, []);

  function toggleTheme() {
    const currentTheme =
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const nextTheme: Theme = currentTheme === "dark" ? "light" : "dark";

    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // The theme can still change for this page when storage is unavailable.
    }

    applyTheme(nextTheme);
  }

  return (
    <Button
      type="button"
      onClick={toggleTheme}
      variant="ghost"
      size={showLabel ? "default" : "icon"}
      className={cn(showLabel && "w-full justify-start px-2 font-normal", className)}
      aria-label="Toggle color theme"
      title="Toggle color theme"
    >
      <Moon aria-hidden="true" className="theme-toggle__moon" />
      <Sun aria-hidden="true" className="theme-toggle__sun" />
      {showLabel && <span>Toggle theme</span>}
    </Button>
  );
}

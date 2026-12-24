"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { cn } from "@/lib/utils";

/**
 * Segmented Dark (Black) / Light (White) theme switcher for header/nav.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Theme selector"
      className={cn(
        "inline-flex items-center rounded-full border border-[var(--border-default)] bg-surface-2 p-0.5",
        className
      )}
    >
      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-pressed={theme === "dark"}
        aria-label="Dark theme"
        title="Dark Theme (Black)"
        className={cn(
          "inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-medium transition-colors",
          theme === "dark"
            ? "specular-btn bg-accent-blue text-white"
            : "text-ink-muted hover:text-ink-primary"
        )}
      >
        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden lg:inline">Dark</span>
      </button>
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-pressed={theme === "light"}
        aria-label="Light theme"
        title="Light Theme (White)"
        className={cn(
          "inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-medium transition-colors",
          theme === "light"
            ? "specular-btn bg-accent-blue text-white"
            : "text-ink-muted hover:text-ink-primary"
        )}
      >
        <Sun className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden lg:inline">Light</span>
      </button>
    </div>
  );
}

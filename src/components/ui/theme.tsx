"use client";

import { useLayoutEffect, useSyncExternalStore, type ReactNode } from "react";
import { Toaster } from "sonner";
import { DARK_SCHEME_QUERY, THEME_STORAGE_KEY } from "@/constants/theme";
import { cn } from "@/lib/cn";
import type { Theme } from "@/types/common";
import { Icon } from "./icon";

const THEME_CHANGE_EVENT = "themechange";

function getTheme(): Theme {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {}
  if (stored === "light" || stored === "dark") return stored;
  return matchMedia(DARK_SCHEME_QUERY).matches ? "dark" : "light";
}

function applyTheme() {
  document.documentElement.classList.toggle("dark", getTheme() === "dark");
}

function subscribe(onChange: () => void) {
  const media = matchMedia(DARK_SCHEME_QUERY);
  media.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
  };
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme, (): Theme => "light");
}

function setTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}

  function update() {
    applyTheme();
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("startViewTransition" in document && !reduceMotion) {
    document.startViewTransition(update);
  } else {
    update();
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useTheme();

  // Also restores the class after React's dev-only remount of <html> clears it.
  useLayoutEffect(() => applyTheme(), [theme]);

  return (
    <>
      {children}
      <Toaster theme={theme} position="top-right" richColors closeButton />
    </>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const isDark = useTheme() === "dark";

  return (
    <button
      type="button"
      aria-label="Dark theme"
      aria-pressed={isDark}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(getTheme() === "dark" ? "light" : "dark")}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white/10 text-white transition outline-hidden hover:bg-white/20 focus-visible:ring-4 focus-visible:ring-white/30",
        className,
      )}
    >
      <Icon src="/icons/moon.svg" size={20} className="dark:hidden" />
      <Icon src="/icons/sun.svg" size={20} className="not-dark:hidden" />
    </button>
  );
}

"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/ui/theme";
import { cn } from "@/lib/cn";
import { GH_ICON_BUTTON } from "@/constants/common";
import { NAV_LINKS } from "@/constants/nav";

export function SiteHeader() {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setIsScrolled(y > 24));

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        isScrolled
          ? "border-gh-border bg-gh-canvas/80 backdrop-blur-md"
          : "border-transparent",
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          aria-label="DevMentor home"
          className="rounded-md outline-hidden focus-visible:ring-4 focus-visible:ring-gh-accent/30"
        >
          <Logo eager className="h-8 not-dark:brightness-0 sm:h-9" />
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-gh-fg/80 transition-colors hover:bg-gh-subtle hover:text-gh-fg"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <ThemeToggle className={GH_ICON_BUTTON} />
          <Link
            href="/login"
            className="rounded-md px-3 py-1.5 text-sm font-semibold text-gh-fg transition-colors outline-hidden hover:bg-gh-subtle focus-visible:ring-4 focus-visible:ring-gh-accent/30"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-md border border-gh-border px-3 py-1.5 text-sm font-semibold text-gh-fg transition outline-hidden hover:border-gh-neutral hover:bg-gh-subtle focus-visible:ring-4 focus-visible:ring-gh-accent/30"
          >
            Sign up
          </Link>
        </div>
      </nav>
    </motion.header>
  );
}

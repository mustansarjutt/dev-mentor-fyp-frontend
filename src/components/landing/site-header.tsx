"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/ui/theme";
import { cn } from "@/lib/cn";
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
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300",
        isScrolled
          ? "bg-navy/85 shadow-[0_10px_30px_-15px_rgb(12_20_70/0.6)] backdrop-blur-md"
          : "bg-transparent",
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          aria-label="DevMentor home"
          className="rounded-lg outline-hidden focus-visible:ring-4 focus-visible:ring-white/30"
        >
          <Logo eager className="h-9 sm:h-10" />
        </Link>
        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-sm font-medium text-white/75 transition-colors hover:text-white"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5 sm:gap-3">
          <ThemeToggle className="size-10" />
          <Link
            href="/login"
            className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white transition-colors outline-hidden hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-white/30 sm:px-4"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-xl scheme-light bg-white px-3.5 py-2.5 text-sm font-semibold text-navy shadow-sm transition outline-hidden hover:bg-sky-50 focus-visible:ring-4 focus-visible:ring-white/40 sm:px-4"
          >
            Register
          </Link>
        </div>
      </nav>
    </motion.header>
  );
}

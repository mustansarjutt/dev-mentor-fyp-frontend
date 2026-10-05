"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type AuthFieldProps = {
  id: string;
  label: string;
  /** The bolder label of the reset password screen. */
  strongLabel?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
};

export function AuthField({
  id,
  label,
  strongLabel = false,
  error,
  className,
  children,
}: AuthFieldProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label
        htmlFor={id}
        className={cn(
          "mb-2 text-sm leading-5 text-ink",
          strongLabel ? "font-bold tracking-tight" : "font-semibold",
        )}
      >
        {label}
      </label>
      <div className="flex flex-col gap-2">{children}</div>
      <AnimatePresence initial={false}>
        {error ? (
          <motion.div
            key="error"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <p
              id={`${id}-error`}
              className="flex items-center gap-1.5 pt-3 text-[13px] leading-4 font-semibold text-[#ee3838]"
            >
              <span
                aria-hidden
                className="flex size-4 shrink-0 items-center justify-center rounded-full bg-[#ee3838] font-jakarta text-[10px] leading-2.5 font-extrabold text-white"
              >
                !
              </span>
              {error}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

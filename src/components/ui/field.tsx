"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

const labelStyles = {
  sm: "text-xs leading-4 font-semibold text-navy",
  md: "text-sm leading-5 font-bold text-slate-800",
};

type FieldProps = {
  id: string;
  label: ReactNode;
  labelSize?: keyof typeof labelStyles;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

export function Field({
  id,
  label,
  labelSize = "sm",
  hint,
  error,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={id} className={cn("mb-1.5", labelStyles[labelSize])}>
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-4 text-slate-400">
          {hint}
        </p>
      ) : null}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export const collapseMotion = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.2, ease: "easeOut" },
} as const;

export function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message ? (
        <motion.div key="error" {...collapseMotion} className="overflow-hidden">
          <p
            id={id}
            className="flex items-center gap-1.5 pt-2 text-xs leading-4 font-medium text-rose-500"
          >
            <Icon src="/icons/alert-circle.svg" size={14} />
            {message}
          </p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function describedBy(
  id: string,
  { hint, error }: { hint?: string; error?: string },
) {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

export function focusFirstInvalid(
  fields: readonly string[],
  errors: Partial<Record<string, string>>,
) {
  const firstInvalid = fields.find((field) => errors[field]);
  if (firstInvalid) document.getElementById(firstInvalid)?.focus();
  return Boolean(firstInvalid);
}

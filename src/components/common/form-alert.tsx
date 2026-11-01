"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { collapseMotion } from "./field";
import { Icon } from "./icon";

const tones = {
  error: "border-rose-200 bg-rose-50 text-rose-600",
  info: "border-blue-100/70 bg-[#f0f6fc] text-slate-600",
  success: "border-sky-100 bg-sky-50 text-sky-700",
};

type FormAlertProps = {
  tone?: keyof typeof tones;
  className?: string;
  children?: ReactNode;
};

export function FormAlert({
  tone = "error",
  className,
  children,
}: FormAlertProps) {
  return (
    <AnimatePresence initial={false}>
      {children ? (
        <motion.div
          key="alert"
          {...collapseMotion}
          className={cn("overflow-hidden", className)}
        >
          <div
            role={tone === "error" ? "alert" : "status"}
            className={cn(
              "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm leading-5 font-medium",
              tones[tone],
            )}
          >
            {tone === "error" ? (
              <Icon
                src="/icons/alert-circle.svg"
                className="mt-0.5 text-rose-500"
              />
            ) : (
              <span
                aria-hidden
                className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-brand font-serif text-[10px] leading-none font-bold text-white italic"
              >
                {tone === "info" ? (
                  "i"
                ) : (
                  <Icon src="/icons/check.svg" size={10} />
                )}
              </span>
            )}
            <p>{children}</p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { PASSWORD_RULES } from "@/lib/validation";
import { Icon } from "./common/icon";

type PasswordRequirementsProps = {
  id: string;
  password: string;
  className?: string;
  layout?: "inline" | "stacked";
};

export function PasswordRequirements({
  id,
  password,
  className,
  layout = "inline",
}: PasswordRequirementsProps) {
  const stacked = layout === "stacked";
  return (
    <div
      id={id}
      className={cn(
        !stacked &&
          "flex flex-col gap-2 rounded-lg border border-sky-100/70 bg-sky-50/80 p-3",
        className,
      )}
    >
      {!stacked && (
        <p className="text-xs leading-4 font-semibold text-navy">
          Password must include:
        </p>
      )}
      <ul
        className={
          stacked
            ? "flex flex-col gap-2.5 rounded-xl border border-[rgba(239,246,255,0.5)] bg-[#f6f9fd] p-4.25"
            : "flex flex-wrap gap-x-4 gap-y-1.5"
        }
      >
        {PASSWORD_RULES.map((rule) => {
          const isMet = rule.test(password);
          return (
            <li
              key={rule.label}
              className={cn(
                "flex items-center",
                stacked
                  ? "gap-2.5 text-[13px] leading-4 font-semibold"
                  : "gap-1.5 text-xs leading-4 text-slate-600",
                stacked && (isMet ? "text-brand-strong" : "text-slate-500"),
              )}
            >
              <motion.span
                initial={false}
                animate={isMet ? "met" : "unmet"}
                variants={{ met: { scale: [1, 1.25, 1] }, unmet: { scale: 1 } }}
                transition={{ duration: 0.3 }}
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-full transition-colors duration-200",
                  stacked
                    ? "size-4 drop-shadow-[0_1px_1px_rgba(0,0,0,0.05)]"
                    : "size-3.5",
                  isMet
                    ? stacked
                      ? "bg-[#18a058]"
                      : "bg-brand"
                    : "bg-slate-300",
                )}
              >
                <Icon src="/icons/check.svg" size={10} className="text-white" />
              </motion.span>
              {rule.label}
              <span className="sr-only">{isMet ? "(done)" : "(missing)"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

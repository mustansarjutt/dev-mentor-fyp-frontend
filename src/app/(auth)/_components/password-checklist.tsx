"use client";

import { motion } from "framer-motion";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { PASSWORD_RULES } from "@/lib/validation";

type PasswordChecklistProps = {
  id: string;
  password: string;
};

export function PasswordChecklist({ id, password }: PasswordChecklistProps) {
  return (
    <ul
      id={id}
      className="flex flex-col gap-2.5 rounded-xl border border-[rgba(239,246,255,0.5)] bg-[#f6f9fd] p-4.25"
    >
      {PASSWORD_RULES.map((rule) => {
        const isMet = rule.test(password);
        return (
          <li key={rule.label} className="flex items-center gap-2.5">
            <motion.span
              initial={false}
              animate={isMet ? "met" : "unmet"}
              variants={{ met: { scale: [1, 1.25, 1] }, unmet: { scale: 1 } }}
              transition={{ duration: 0.3 }}
              className={cn(
                "flex size-4 shrink-0 items-center justify-center rounded-full drop-shadow-[0_1px_1px_rgba(0,0,0,0.05)] transition-colors duration-200",
                isMet ? "bg-[#18a058]" : "bg-slate-300",
              )}
            >
              <Icon src="/icons/check.svg" size={10} className="text-white" />
            </motion.span>
            <span
              className={cn(
                "text-[13px] leading-4 font-semibold transition-colors duration-200",
                isMet ? "text-brand-strong" : "text-slate-500",
              )}
            >
              {rule.label}
              <span className="sr-only">{isMet ? " (done)" : " (missing)"}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

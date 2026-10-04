"use client";

import { motion } from "framer-motion";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

export const PASSWORD_RULES = [
  { label: "8+ characters", test: (password: string) => password.length >= 8 },
  { label: "A number", test: (password: string) => /\d/.test(password) },
  {
    label: "A special character",
    test: (password: string) => /[^A-Za-z0-9\s]/.test(password),
  },
];

type PasswordRequirementsProps = {
  id: string;
  password: string;
  className?: string;
};

export function PasswordRequirements({ id, password, className }: PasswordRequirementsProps) {
  return (
    <div
      id={id}
      className={cn(
        "flex flex-col gap-2 rounded-lg border border-sky-100/70 bg-sky-50/80 p-3",
        className,
      )}
    >
      <p className="text-xs leading-4 font-semibold text-navy">Password must include:</p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
        {PASSWORD_RULES.map((rule) => {
          const isMet = rule.test(password);
          return (
            <li
              key={rule.label}
              className="flex items-center gap-1.5 text-xs leading-4 text-slate-600"
            >
              <motion.span
                initial={false}
                animate={isMet ? "met" : "unmet"}
                variants={{ met: { scale: [1, 1.25, 1] }, unmet: { scale: 1 } }}
                transition={{ duration: 0.3 }}
                className={cn(
                  "flex size-3.5 items-center justify-center rounded-full transition-colors duration-200",
                  isMet ? "bg-brand" : "bg-slate-300",
                )}
              >
                <Icon src="/icons/check-sm.svg" size={10} />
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

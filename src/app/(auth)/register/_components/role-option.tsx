"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import type { Role } from "@/lib/registration-flow";

type RoleOptionProps = {
  value: Role;
  title: string;
  description: string;
  iconSrc: string;
  checked: boolean;
  onSelect: (role: Role) => void;
};

export function RoleOption({
  value,
  title,
  description,
  iconSrc,
  checked,
  onSelect,
}: RoleOptionProps) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer items-center rounded-2xl border-2 bg-white p-5 transition-colors duration-200 has-focus-visible:ring-4 has-focus-visible:ring-brand/15",
        checked ? "border-brand" : "border-slate-200 hover:border-slate-300",
      )}
    >
      <input
        type="radio"
        name="role"
        value={value}
        checked={checked}
        onChange={() => onSelect(value)}
        className="sr-only"
      />
      <span
        className={cn(
          "mr-4 flex size-13 shrink-0 items-center justify-center rounded-2xl transition-colors duration-300",
          checked ? "bg-brand/10" : "bg-slate-100",
        )}
      >
        <Icon
          src={iconSrc}
          size={24}
          className={cn(
            "transition-colors duration-300",
            checked ? "text-brand" : "text-slate-600",
          )}
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 pr-3">
        <span className="text-base leading-5.5 font-bold text-navy">
          {title}
        </span>
        <span className="max-w-80 text-sm leading-5.25 text-slate-500">
          {description}
        </span>
      </span>
      <span className="relative size-6 shrink-0 rounded-full border-2 border-slate-300">
        <AnimatePresence initial={false}>
          {checked ? (
            <motion.span
              key="checked"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="absolute -inset-0.5 flex items-center justify-center rounded-full bg-brand"
            >
              <Icon
                src="/icons/check-bold.svg"
                size={14}
                className="text-white"
              />
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
    </label>
  );
}

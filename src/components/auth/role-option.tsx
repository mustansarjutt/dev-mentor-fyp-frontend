"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import type { RoleOptionProps } from "@/types/auth";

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
        "relative flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors duration-200 has-focus-visible:ring-4 has-focus-visible:ring-gh-accent/30",
        checked
          ? "border-gh-accent bg-gh-accent/5 ring-1 ring-gh-accent"
          : "border-gh-border bg-gh-canvas hover:border-gh-neutral",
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
          "flex size-11 shrink-0 items-center justify-center rounded-lg border transition-colors duration-300",
          checked
            ? "border-gh-accent/30 bg-gh-accent/10 text-gh-accent"
            : "border-gh-border bg-gh-subtle text-gh-muted",
        )}
      >
        <Icon src={iconSrc} size={22} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-base leading-5.5 font-semibold text-gh-fg">
          {title}
        </span>
        <span className="max-w-80 text-sm leading-5.25 text-gh-muted">
          {description}
        </span>
      </span>
      <span
        className={cn(
          "relative size-5 shrink-0 rounded-full border-2 transition-colors",
          checked ? "border-gh-accent" : "border-gh-border",
        )}
      >
        <AnimatePresence initial={false}>
          {checked ? (
            <motion.span
              key="checked"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="absolute -inset-0.5 flex items-center justify-center rounded-full bg-gh-accent"
            >
              <Icon
                src="/icons/check-bold.svg"
                size={12}
                className="text-white"
              />
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
    </label>
  );
}

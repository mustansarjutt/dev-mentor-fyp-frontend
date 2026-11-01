"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useId, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/common/icon";
import {
  popoverMotion,
  popoverPanelStyles,
  usePopover,
} from "@/components/common/use-popover";
import { cn } from "@/lib/cn";
import type { Viewer } from "@/lib/viewer";
import { logOut } from "@/lib/auth-actions";
import { Avatar } from "./avatar";

type AccountMenuProps = {
  viewer: Viewer;
  variant: "sidebar" | "compact";
  className?: string;
};

const menuItemStyles =
  "flex h-10 w-full cursor-pointer items-center rounded-xl px-3 text-left text-sm font-semibold text-navy transition-colors outline-hidden hover:bg-surface focus-visible:bg-surface disabled:cursor-wait disabled:opacity-60";

export function AccountMenu({ viewer, variant, className }: AccountMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popover = usePopover(containerRef, triggerRef);
  const panelId = useId();
  const isSidebar = variant === "sidebar";

  return (
    <div
      ref={containerRef}
      className={cn("relative", className)}
      {...popover.containerHandlers}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={popover.isOpen}
        aria-controls={panelId}
        aria-label={
          isSidebar ? undefined : `Account menu for ${viewer.fullName}`
        }
        onClick={popover.toggle}
        className={cn(
          "cursor-pointer text-white outline-hidden transition-colors",
          isSidebar
            ? "flex w-full items-center gap-3 rounded-2xl border border-white/16 bg-white/8 p-3 text-left backdrop-blur-xs hover:bg-white/14 focus-visible:ring-4 focus-visible:ring-white/30 aria-expanded:bg-white/14"
            : "flex rounded-full border-2 border-white/30 focus-visible:ring-4 focus-visible:ring-white/30",
        )}
      >
        {isSidebar ? (
          <>
            <Avatar initials={viewer.initials} photoUrl={viewer.avatarUrl} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.75">
              <span className="truncate text-sm font-bold">
                {viewer.fullName}
              </span>
              <span className="text-xs text-white/75">{viewer.roleLabel}</span>
              {viewer.badge ? (
                <span className="mt-1 self-start rounded-full border border-white/20 bg-white/10 px-2.25 py-0.5 text-[11px] font-semibold text-ice">
                  {viewer.badge}
                </span>
              ) : null}
            </span>
            <Icon
              src="/icons/chevron-down-sm.svg"
              className={cn(
                "self-start text-white/70 transition-transform",
                !popover.isOpen && "rotate-180",
              )}
            />
          </>
        ) : (
          <Avatar
            initials={viewer.initials}
            photoUrl={viewer.avatarUrl}
            size="sm"
          />
        )}
      </button>
      <AnimatePresence>
        {popover.isOpen ? (
          <motion.div
            id={panelId}
            {...popoverMotion}
            className={cn(
              popoverPanelStyles,
              isSidebar
                ? "inset-x-0 bottom-full mb-2"
                : "top-full right-0 mt-2 w-64",
            )}
          >
            <div className="flex flex-col gap-0.5 px-3 pt-2 pb-2.5">
              <p className="truncate text-sm font-bold text-navy">
                {viewer.fullName}
              </p>
              <p className="truncate text-xs text-slate-500">{viewer.email}</p>
            </div>
            <div className="mx-1 mb-1 h-px bg-slate-100" />
            <Link
              href="/dashboard/account"
              onClick={popover.close}
              className={menuItemStyles}
            >
              Account
            </Link>
            <form action={logOut}>
              <LogOutButton />
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function LogOutButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={menuItemStyles}>
      {pending ? "Logging out…" : "Log out"}
    </button>
  );
}

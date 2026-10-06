"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useRef, useState } from "react";
import { MaskIcon } from "@/components/ui/mask-icon";
import { cn } from "@/lib/cn";
import type { Notification } from "../../_lib/sample-data";
import { popoverMotion, popoverPanelStyles, usePopover } from "./use-popover";

type NotificationsMenuProps = {
  notifications: Notification[];
  /** `toolbar` sits in the desktop header, `compact` in the mobile top bar. */
  variant: "toolbar" | "compact";
};

export function NotificationsMenu({
  notifications,
  variant,
}: NotificationsMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popover = usePopover(containerRef, triggerRef);
  const [hasReadAll, setHasReadAll] = useState(false);
  const panelId = useId();
  const items = notifications.map((notification) => ({
    ...notification,
    unread: notification.unread && !hasReadAll,
  }));
  const unread = items.filter((item) => item.unread).length;

  return (
    // The compact panel is positioned against the top bar rather than this
    // button, so it can span the screen instead of hanging off its left edge.
    <div
      ref={containerRef}
      className={variant === "toolbar" ? "relative" : undefined}
      {...popover.containerHandlers}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={popover.isOpen}
        aria-controls={panelId}
        onClick={popover.toggle}
        className={cn(
          "flex cursor-pointer items-center gap-2 font-semibold transition-colors outline-hidden",
          variant === "toolbar"
            ? "h-10.5 rounded-[10px] border border-slate-200 bg-white pr-2.5 pl-3.5 text-sm text-navy shadow-[0_1px_1px_rgb(0_0_0/0.05)] hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand/25"
            : "h-9 rounded-full border border-white/20 bg-white/10 px-3 text-[13px] text-white hover:bg-white/15 focus-visible:ring-4 focus-visible:ring-white/30",
        )}
      >
        {variant === "toolbar" ? (
          <>
            Notifications
            {unread > 0 ? (
              <span className="flex h-5 min-w-5.5 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
                {unread}
                <span className="sr-only"> unread</span>
              </span>
            ) : null}
          </>
        ) : (
          <>
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-full",
                unread > 0 ? "bg-ice" : "bg-white/40",
              )}
            />
            <span className="sr-only">Notifications: </span>
            {unread > 0 ? `${unread} new` : "All read"}
          </>
        )}
      </button>

      <AnimatePresence>
        {popover.isOpen ? (
          <motion.div
            id={panelId}
            {...popoverMotion}
            className={cn(
              popoverPanelStyles,
              "top-full mt-2 flex flex-col",
              variant === "toolbar"
                ? "right-0 w-90"
                : "inset-x-4 sm:right-6 sm:left-auto sm:w-90",
            )}
          >
            <div className="flex items-center justify-between px-3 py-2">
              <h2 className="text-[15px] font-bold text-navy">Notifications</h2>
              <button
                type="button"
                disabled={unread === 0}
                onClick={() => setHasReadAll(true)}
                className="cursor-pointer rounded-sm text-[12.5px] font-semibold text-brand outline-hidden hover:text-brand-deep focus-visible:ring-2 focus-visible:ring-brand/30 disabled:cursor-default disabled:text-slate-400"
              >
                Mark all as read
              </button>
            </div>
            <ul className="flex flex-col">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-surface"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-brand/10 text-brand">
                    <MaskIcon src={`/icons/${item.icon}.svg`} className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[13.5px] leading-4.75 text-slate-700 text-pretty">
                      {item.text}
                    </span>
                    <span className="text-xs text-slate-400">
                      {item.timeLabel} ago
                    </span>
                  </span>
                  {item.unread ? (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand">
                      <span className="sr-only">Unread</span>
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

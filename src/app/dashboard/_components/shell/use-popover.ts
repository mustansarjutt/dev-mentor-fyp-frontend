"use client";

import {
  useEffect,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";

/**
 * Open state for a trigger button and the panel it reveals. The panel closes
 * on a click outside the container, on Escape (focus returns to the trigger)
 * and when focus tabs away from it. Spread `containerHandlers` onto the
 * element that wraps both the trigger and the panel.
 */
export function usePopover(
  containerRef: RefObject<HTMLElement | null>,
  triggerRef: RefObject<HTMLElement | null>,
) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen, containerRef]);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  }

  // relatedTarget is null when a click lands on something that can't take
  // focus, which the pointerdown listener already handles.
  function handleBlur(event: FocusEvent<HTMLElement>) {
    const next = event.relatedTarget;
    if (next && !event.currentTarget.contains(next)) setIsOpen(false);
  }

  return {
    isOpen,
    toggle: () => setIsOpen((open) => !open),
    close: () => setIsOpen(false),
    containerHandlers: { onKeyDown: handleKeyDown, onBlur: handleBlur },
  };
}

export const popoverPanelStyles =
  "absolute z-40 rounded-2xl border border-slate-200 bg-white p-2 text-left text-slate-800 shadow-[0_12px_32px_-8px_rgb(18_34_84/0.18)]";

export const popoverMotion = {
  initial: { opacity: 0, y: -4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.15 },
};

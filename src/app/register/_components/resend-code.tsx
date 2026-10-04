"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";

const RESEND_COOLDOWN_SECONDS = 45;

const swap = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.2 },
};

function formatCountdown(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function ResendCode() {
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (secondsLeft === 0) return;
    const timeout = window.setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timeout);
  }, [secondsLeft]);

  function handleResend() {
    setSecondsLeft(RESEND_COOLDOWN_SECONDS);
  }

  return (
    <div className="flex flex-col items-center pt-4 text-center">
      <AnimatePresence mode="wait" initial={false}>
        {secondsLeft > 0 ? (
          <motion.p
            key="countdown"
            {...swap}
            className="flex items-center gap-2 text-sm leading-5 font-medium text-slate-600"
          >
            <Icon src="/icons/clock.svg" />
            <span>
              Resend code in{" "}
              <span className="font-semibold text-brand tabular-nums">
                {formatCountdown(secondsLeft)}
              </span>
            </span>
          </motion.p>
        ) : (
          <motion.p key="resend" {...swap} className="text-sm leading-5 font-medium text-slate-600">
            Didn&apos;t get the code?{" "}
            <button
              type="button"
              onClick={handleResend}
              className="cursor-pointer rounded-sm font-semibold text-brand outline-hidden hover:underline focus-visible:ring-3 focus-visible:ring-brand/20"
            >
              Resend code
            </button>
          </motion.p>
        )}
      </AnimatePresence>
      <p className="pt-1.5 text-xs leading-4 text-slate-400">Code expires in 10 minutes.</p>
    </div>
  );
}

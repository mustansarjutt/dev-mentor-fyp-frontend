"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import {
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_SECONDS,
} from "@/lib/registration-flow";

const swap = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.2 },
};

function formatCountdown(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function secondsLeft(sentAt: number | null, durationSeconds: number, now: number) {
  if (sentAt === null) return 0;
  return Math.max(0, Math.ceil((sentAt + durationSeconds * 1000 - now) / 1000));
}

type ResendCodeProps = {
  /** When the current code was sent; null when there's no usable code. */
  sentAt: number | null;
  isResending: boolean;
  disabled?: boolean;
  onResend: () => void;
};

// Give this a `key` of `sentAt` so the clock restarts with every new code.
export function ResendCode({
  sentAt,
  isResending,
  disabled = false,
  onResend,
}: ResendCodeProps) {
  const [now, setNow] = useState(Date.now);
  const resendIn = secondsLeft(sentAt, OTP_RESEND_COOLDOWN_SECONDS, now);
  const expiresIn = secondsLeft(sentAt, OTP_TTL_SECONDS, now);
  const isTicking = resendIn > 0 || expiresIn > 0;

  useEffect(() => {
    if (!isTicking) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [isTicking]);

  return (
    <div className="flex flex-col items-center pt-4 text-center">
      <AnimatePresence mode="wait" initial={false}>
        {resendIn > 0 ? (
          <motion.p
            key="countdown"
            {...swap}
            className="flex items-center gap-2 text-sm leading-5 font-medium text-slate-600"
          >
            <Icon src="/icons/clock.svg" className="text-slate-500" />
            <span>
              Resend code in{" "}
              <span className="font-semibold text-brand tabular-nums">
                {formatCountdown(resendIn)}
              </span>
            </span>
          </motion.p>
        ) : (
          <motion.p key="resend" {...swap} className="text-sm leading-5 font-medium text-slate-600">
            Didn&apos;t get the code?{" "}
            <button
              type="button"
              onClick={onResend}
              disabled={disabled || isResending}
              aria-busy={isResending || undefined}
              className="cursor-pointer rounded-sm font-semibold text-brand outline-hidden enabled:hover:underline focus-visible:ring-3 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-60 aria-busy:cursor-wait"
            >
              {isResending ? "Sending…" : "Resend code"}
            </button>
          </motion.p>
        )}
      </AnimatePresence>
      {sentAt !== null ? (
        <p className="pt-1.5 text-xs leading-4 text-slate-400">
          {expiresIn > 0 ? (
            <>
              Code expires in{" "}
              <span className="tabular-nums">{formatCountdown(expiresIn)}</span>.
            </>
          ) : (
            "Your code has expired. Request a new one."
          )}
        </p>
      ) : null}
    </div>
  );
}

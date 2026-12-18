"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import type { ClaimExpiryNoticeProps } from "@/types/snippet";

const MINUTE_MS = 60_000;

function useMinutesLeft(expiresAt: string): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), MINUTE_MS);
    return () => window.clearInterval(timer);
  }, []);

  return Math.ceil((new Date(expiresAt).getTime() - now) / MINUTE_MS);
}

function formatTimeLeft(minutesLeft: number): string {
  const hours = Math.floor(minutesLeft / 60);
  const minutes = minutesLeft % 60;
  return hours > 0 ? `${hours}h ${minutes}m left` : `${minutes}m left`;
}

export function ClaimExpiryBadge({ expiresAt }: { expiresAt: string }) {
  const minutesLeft = useMinutesLeft(expiresAt);
  const isExpired = minutesLeft <= 0;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1",
        isExpired
          ? "border-rose-200/80 bg-rose-50 text-rose-800"
          : "border-sky-200/80 bg-sky-50 text-brand-strong",
      )}
    >
      <Icon
        src={isExpired ? "/icons/alert-circle.svg" : "/icons/clock.svg"}
        size={13}
      />
      {isExpired ? "Claim expired" : formatTimeLeft(minutesLeft)}
    </span>
  );
}

export function ClaimExpiryNotice({
  expiresAt,
  canRenew,
  isRenewing,
  onRenew,
}: ClaimExpiryNoticeProps) {
  const minutesLeft = useMinutesLeft(expiresAt);

  if (minutesLeft > 0) {
    return (
      <div
        role="status"
        className="mt-8 flex items-center gap-2.5 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-4 py-3.5 text-sm font-medium text-brand-strong"
      >
        <Icon src="/icons/clock.svg" size={18} className="shrink-0" />
        <p>
          Your claim is active ·{" "}
          <span className="font-bold">{formatTimeLeft(minutesLeft)}</span> to
          submit your review before other mentors can claim it.
        </p>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/75 px-4 py-3.5 text-sm text-amber-900"
    >
      <p className="flex items-center gap-2.5 font-medium">
        <Icon
          src="/icons/alert-circle.svg"
          size={18}
          className="shrink-0 text-amber-700"
        />
        Your claim has expired. Another mentor can now claim this snippet, but
        you can still submit until they do.
      </p>
      {canRenew ? (
        <Button
          variant="outline"
          loading={isRenewing}
          loadingContent="Renewing..."
          onClick={onRenew}
          className="h-9.5 w-auto gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
        >
          <Icon src="/icons/shield.svg" size={14} />
          Renew claim
        </Button>
      ) : null}
    </div>
  );
}

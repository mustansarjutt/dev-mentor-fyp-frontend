"use client";

import { useEffect, useState } from "react";
import { Flash } from "@/components/dashboard/dashboard-ui";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { GH_LABEL, GH_TONES } from "@/constants/common";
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
      className={cn(GH_LABEL, isExpired ? GH_TONES.danger : GH_TONES.accent)}
    >
      <Icon
        src={isExpired ? "/icons/alert-circle.svg" : "/icons/clock.svg"}
        size={12}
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
      <Flash
        tone="accent"
        icon="/icons/clock.svg"
        role="status"
        className="mt-6"
      >
        Your claim is active ·{" "}
        <span className="font-semibold">{formatTimeLeft(minutesLeft)}</span> to
        submit your review before other mentors can claim it.
      </Flash>
    );
  }

  return (
    <Flash
      tone="attention"
      icon="/icons/alert-circle.svg"
      role="status"
      className="mt-6"
      action={
        canRenew ? (
          <Button
            variant="outline"
            size="sm"
            loading={isRenewing}
            loadingContent="Renewing..."
            onClick={onRenew}
          >
            <Icon src="/icons/shield.svg" size={14} />
            Renew claim
          </Button>
        ) : null
      }
    >
      Your claim has expired. Another mentor can now claim this snippet, but you
      can still submit until they do.
    </Flash>
  );
}

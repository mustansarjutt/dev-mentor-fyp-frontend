"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Logo } from "@/components/brand/logo";
import { actionButtonStyles } from "./_components/ui/action-button";

type DashboardErrorProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function DashboardError({ error, retry }: DashboardErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center rounded-b-3xl bg-[linear-gradient(135deg,#0c1446,#2b5c92)] px-4 py-3 sm:px-10">
        <Logo eager className="h-10" />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <div className="flex max-w-md flex-col gap-2">
          <h1 className="font-jakarta text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            We couldn&apos;t load your dashboard
          </h1>
          <p className="text-[15px] leading-6 text-slate-500">
            This is usually a connection problem on our side. Please try again
            in a moment.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            className={actionButtonStyles({ variant: "primary", size: "xl" })}
          >
            Try again
          </button>
          <Link href="/login" className={actionButtonStyles({ size: "xl" })}>
            Back to log in
          </Link>
        </div>
      </main>
    </div>
  );
}

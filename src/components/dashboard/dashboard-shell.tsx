"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { logout } from "@/lib/api/auth";
import { getCurrentUser } from "@/lib/api/users";
import type { GetCurrentUserResult } from "@/types/api";
import type {
  DashboardContextValue,
  DashboardHeaderProps,
} from "@/types/dashboard";
import type { User } from "@/types/user";
import { DashboardSidebar, MobileDashboardSidebar } from "./dashboard-sidebar";

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within DashboardShell");
  }
  return context;
}

export function DashboardHeader({ title, description }: DashboardHeaderProps) {
  return (
    <header className="mb-8 lg:mb-10">
      <div className="flex items-center gap-3">
        <MobileDashboardSidebar />
        <h1 className="min-w-0 wrap-break-word font-jakarta text-3xl font-bold tracking-tight text-ink sm:text-[38px]">
          {title}
        </h1>
      </div>
      {description ? (
        <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-[15px]">
          {description}
        </p>
      ) : null}
    </header>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [result, setResult] = useState<GetCurrentUserResult | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isLoggingOut, startTransition] = useTransition();
  const submitting = useRef(false);
  const sessionRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    async function verifySession(background = false) {
      if (submitting.current) return;
      sessionRequest.current?.abort();
      const controller = new AbortController();
      sessionRequest.current = controller;
      const response = await getCurrentUser(controller.signal);
      if (controller.signal.aborted) return;

      if (!response.success && response.status === 401) {
        setResult(null);
        router.replace("/login");
        return;
      }

      setResult((current) => {
        if (
          background &&
          current?.success &&
          !response.success &&
          response.status !== 403
        ) {
          return current;
        }
        return response;
      });
    }

    function handleVisibilityChange() {
      if (document.visibilityState !== "visible" || submitting.current) return;
      void verifySession(true);
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (!event.persisted || submitting.current) return;
      void verifySession(true);
    }

    void verifySession();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      sessionRequest.current?.abort();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [router, retryCount]);

  function handleUserUpdated(user: User) {
    sessionRequest.current?.abort();
    setResult({ success: true, user });
  }

  function handleUnauthorized() {
    sessionRequest.current?.abort();
    setResult(null);
    router.replace("/login");
  }

  function handleLogout() {
    if (submitting.current) return;
    submitting.current = true;
    sessionRequest.current?.abort();

    startTransition(async () => {
      const response = await logout();
      if (!response.success) {
        submitting.current = false;
        toast.error(response.message);
        return;
      }

      setResult(null);
      window.location.replace("/login");
    });
  }

  if (!result) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6">
        <p
          role="status"
          className="flex items-center gap-3 text-sm font-medium text-brand-strong"
        >
          <Icon
            src="/icons/spinner.svg"
            size={20}
            className="motion-safe:animate-spin"
          />
          Checking your session...
        </p>
      </main>
    );
  }

  if (!result.success) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Icon
            src="/icons/alert-circle.svg"
            size={32}
            className="text-brand"
          />
          <h1 className="mt-4 font-jakarta text-2xl font-bold text-ink">
            Unable to open your account
          </h1>
          <p role="alert" className="mt-3 text-sm leading-6 text-slate-500">
            {result.message}
          </p>
          <Button
            onClick={() => {
              setResult(null);
              setRetryCount((count) => count + 1);
            }}
            className="mt-6 rounded-xl text-sm font-semibold"
          >
            Try again
          </Button>
          <Link
            href="/login"
            className="mt-4 inline-block rounded text-sm font-semibold text-brand-strong outline-hidden hover:underline focus-visible:ring-4 focus-visible:ring-brand/25"
          >
            Back to login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <DashboardContext.Provider
      value={{
        user: result.user,
        onUserUpdated: handleUserUpdated,
        onUnauthorized: handleUnauthorized,
        onLogout: handleLogout,
        isLoggingOut,
      }}
    >
      <div className="flex min-h-dvh flex-col lg:flex-row">
        <a
          href="#dashboard-content"
          className="sr-only z-20 rounded-lg bg-white p-3 text-brand-strong focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <DashboardSidebar />
        <main
          id="dashboard-content"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 py-8 outline-hidden sm:px-8 lg:px-10 lg:py-12 xl:px-14"
        >
          {children}
        </main>
      </div>
    </DashboardContext.Provider>
  );
}

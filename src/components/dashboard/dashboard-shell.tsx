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
import { DashboardSidebar, MobileDashboardHeader } from "./dashboard-sidebar";

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within DashboardShell");
  }
  return context;
}

export function DashboardHeader({
  title,
  description,
  action,
}: DashboardHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-gh-border pb-4 lg:mb-8">
      <div className="min-w-0">
        <h1 className="wrap-break-word text-2xl font-semibold tracking-tight text-gh-fg sm:text-[28px] sm:leading-9">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 text-sm leading-6 text-gh-muted">{description}</p>
        ) : null}
      </div>
      {action}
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
      <main className="flex min-h-dvh flex-1 items-center justify-center bg-gh-canvas px-6">
        <p
          role="status"
          className="flex items-center gap-3 text-sm font-medium text-gh-muted"
        >
          <Icon
            src="/icons/spinner.svg"
            size={20}
            className="text-gh-accent motion-safe:animate-spin"
          />
          Checking your session...
        </p>
      </main>
    );
  }

  if (!result.success) {
    return (
      <main className="flex min-h-dvh flex-1 items-center justify-center bg-gh-canvas px-6 text-gh-fg">
        <div className="w-full max-w-md rounded-lg border border-gh-border bg-gh-canvas p-8 text-center">
          <Icon
            src="/icons/alert-circle.svg"
            size={32}
            className="text-gh-danger"
          />
          <h1 className="mt-4 text-xl font-semibold text-gh-fg">
            Unable to open your account
          </h1>
          <p role="alert" className="mt-2 text-sm leading-6 text-gh-muted">
            {result.message}
          </p>
          <Button
            onClick={() => {
              setResult(null);
              setRetryCount((count) => count + 1);
            }}
            className="mt-6 w-full"
          >
            Try again
          </Button>
          <Link
            href="/login"
            className="mt-4 inline-block rounded-md text-sm font-semibold text-gh-accent outline-hidden hover:underline focus-visible:ring-4 focus-visible:ring-gh-accent/30"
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
      <div className="flex min-h-dvh flex-1 flex-col bg-gh-canvas text-gh-fg lg:flex-row">
        <a
          href="#dashboard-content"
          className="sr-only z-20 rounded-md border border-gh-border bg-gh-canvas p-3 text-sm font-semibold text-gh-accent focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <DashboardSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <MobileDashboardHeader />
          <main
            id="dashboard-content"
            tabIndex={-1}
            className="min-w-0 flex-1 px-4 py-6 outline-hidden sm:px-8 lg:px-10 lg:py-10 xl:px-14"
          >
            {children}
          </main>
        </div>
      </div>
    </DashboardContext.Provider>
  );
}

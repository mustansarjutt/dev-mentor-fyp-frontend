"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { STEP_PATHS } from "@/constants/auth";
import { useRegistration } from "./registration-provider";

export function RegistrationGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { role } = useRegistration();
  const requiresRole = pathname !== STEP_PATHS.role;
  const shouldRedirect = requiresRole && !role;

  useEffect(() => {
    if (shouldRedirect) router.replace(STEP_PATHS.role);
  }, [router, shouldRedirect]);

  return shouldRedirect ? null : children;
}

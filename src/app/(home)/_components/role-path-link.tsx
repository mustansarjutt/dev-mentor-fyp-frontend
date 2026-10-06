"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { STEP_PATHS, updateRegistration, type Role } from "@/lib/registration-flow";

type RolePathLinkProps = {
  role: Role;
  className?: string;
  children: ReactNode;
};

export function RolePathLink({ role, className, children }: RolePathLinkProps) {
  return (
    <Link
      href={STEP_PATHS.role}
      onClick={() => updateRegistration({ role })}
      className={className}
    >
      {children}
    </Link>
  );
}

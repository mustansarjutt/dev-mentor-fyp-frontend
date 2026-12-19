"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FadeIn } from "@/components/ui/motion";
import { ROLE_OPTIONS, STEP_PATHS } from "@/constants/auth";
import type { Role } from "@/types/auth";
import { useRegistration } from "./registration-provider";
import { AuthDivider, AuthHeading, AuthNote } from "./auth-ui";
import { RegistrationStepper } from "./registration-stepper";
import { RoleOption } from "./role-option";

export function ChooseRoleForm({ initialRole }: { initialRole?: Role }) {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const { role: currentRole, setRole } = useRegistration();
  const [selectedRole, setSelectedRole] = useState(
    initialRole ?? currentRole ?? "junior",
  );

  function handleContinue() {
    setRole(selectedRole);
    startTransition(() => router.push(STEP_PATHS.account));
  }

  return (
    <div className="flex flex-col">
      <RegistrationStepper current="role" />

      <FadeIn className="flex flex-col gap-8 pt-10">
        <AuthHeading
          title="Create your account"
          description="Choose your role to get started on your journey."
        />

        <div className="flex flex-col gap-5">
          <fieldset disabled={isNavigating} className="flex flex-col gap-3">
            <legend className="sr-only">Choose your role</legend>
            {ROLE_OPTIONS.map((option) => (
              <RoleOption
                key={option.value}
                {...option}
                checked={selectedRole === option.value}
                onSelect={setSelectedRole}
              />
            ))}
          </fieldset>

          <Button
            appearance="auth"
            onClick={handleContinue}
            loading={isNavigating}
            className="mt-1"
          >
            Continue
            <Icon
              src="/icons/arrow-right.svg"
              className="transition-transform group-hover:translate-x-1"
            />
          </Button>

          <AuthDivider />

          <Button appearance="auth" variant="secondary" disabled={isNavigating}>
            <Icon src="/icons/github.svg" size={20} />
            Continue with GitHub
          </Button>
        </div>

        <AuthNote
          text="Already have an account?"
          href="/login"
          label="Log in."
        />
      </FadeIn>
    </div>
  );
}

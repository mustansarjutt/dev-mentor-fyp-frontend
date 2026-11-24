"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FadeIn } from "@/components/ui/motion";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import type { Role } from "@/types/auth";
import { STEP_PATHS, ROLE_OPTIONS } from "@/constants/auth";
import { RoleOption } from "./role-option";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setRole } from "@/lib/features/registration-flow/registrationFlowSlics";

export function ChooseRoleForm({ initialRole }: { initialRole?: Role }) {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const currentRole = useAppSelector((state) => state.registrationFlow.role);
  const dispatch = useAppDispatch();
  const [selectedRole, setSelectedRole] = useState(
    initialRole ?? currentRole ?? "junior",
  );

  function handleContinue() {
    dispatch(setRole(selectedRole));
    startTransition(() => router.push(STEP_PATHS.account));
  }

  return (
    <FadeIn className="my-auto flex flex-col gap-8">
      <header className="flex flex-col gap-2.5">
        <h1 className="text-[34px] leading-[42.5px] font-extrabold tracking-tight text-navy">
          Create your account
        </h1>
        <p className="text-base leading-6 text-slate-500">
          Choose your role to get started on your journey.
        </p>
      </header>

      <div className="flex flex-col gap-4 pt-1">
        <fieldset disabled={isNavigating} className="flex flex-col gap-4">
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

        <div className="flex flex-col gap-3.5 pt-4">
          <Button
            onClick={handleContinue}
            loading={isNavigating}
            className="gap-2 rounded-xl text-[15px] leading-[22.5px] font-semibold"
          >
            Create Account
            <Icon src="/icons/arrow-right.svg" />
          </Button>
          <Button
            variant="outline"
            disabled={isNavigating}
            className="gap-3 rounded-xl text-[15px] leading-[22.5px] font-semibold"
          >
            <Icon
              src="/icons/github.svg"
              size={20}
              className="text-slate-900"
            />
            Continue with GitHub
          </Button>
        </div>
      </div>

      <p className="text-center text-sm leading-5 text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand hover:underline">
          Log in.
        </Link>
      </p>
    </FadeIn>
  );
}

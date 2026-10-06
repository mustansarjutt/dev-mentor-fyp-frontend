"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition, type FormEvent } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  STEP_PATHS,
  updateRegistration,
  useRegistration,
  type Role,
} from "@/lib/registration-flow";
import { RoleOption } from "./role-option";

const ROLE_OPTIONS: ReadonlyArray<{
  value: Role;
  title: string;
  description: string;
  iconSrc: string;
}> = [
  {
    value: "junior",
    title: "Junior Developer",
    description: "Get your code reviewed by AI and experienced developers.",
    iconSrc: "/icons/code.svg",
  },
  {
    value: "mentor",
    title: "Senior Mentor",
    description: "Guide junior developers. Requires admin verification.",
    iconSrc: "/icons/shield.svg",
  },
];

export function ChooseRoleForm() {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const registration = useRegistration();
  const selectedRole = registration.role ?? "junior";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateRegistration({ role: selectedRole });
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

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 pt-1">
        <fieldset className="flex flex-col gap-4">
          <legend className="sr-only">Choose your role</legend>
          {ROLE_OPTIONS.map((option) => (
            <RoleOption
              key={option.value}
              {...option}
              checked={selectedRole === option.value}
              onSelect={(role) => updateRegistration({ role })}
            />
          ))}
        </fieldset>

        <div className="flex flex-col gap-3.5 pt-4">
          <Button
            type="submit"
            loading={isNavigating}
            className="gap-2 rounded-xl text-[15px] leading-[22.5px] font-semibold"
          >
            Create Account
            <Icon src="/icons/arrow-right.svg" />
          </Button>
          <Button
            variant="outline"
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
      </form>

      <p className="text-center text-sm leading-5 text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand hover:underline">
          Log in.
        </Link>
      </p>
    </FadeIn>
  );
}

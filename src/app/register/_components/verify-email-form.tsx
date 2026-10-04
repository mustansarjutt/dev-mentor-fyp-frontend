"use client";

import { useAnimate } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import {
  SIGNUP_COMPLETE_PATH,
  STEP_PATHS,
  updateRegistration,
  useRegistrationGuard,
} from "@/lib/registration-flow";
import { OtpInput } from "./otp-input";
import { RegistrationStepper } from "./registration-stepper";
import { ResendCode } from "./resend-code";

const CODE_LENGTH = 6;

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  return name && domain ? `${name[0]}***@${domain}` : email;
}

export function VerifyEmailForm() {
  const registration = useRegistrationGuard("verify-email");
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [code, setCode] = useState<string[]>(() => Array(CODE_LENGTH).fill(""));
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [codeScope, animateCode] = useAnimate<HTMLDivElement>();

  const isComplete = code.every(Boolean);
  const error =
    hasSubmitted && !isComplete
      ? `Enter the ${CODE_LENGTH}-digit code from your email`
      : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    if (!isComplete) {
      animateCode(
        codeScope.current,
        { x: [0, -8, 8, -6, 6, -3, 3, 0] },
        { duration: 0.4 },
      );
      codeScope.current
        .querySelectorAll("input")
        [code.findIndex((digit) => !digit)]?.focus();
      return;
    }
    updateRegistration({ emailVerified: true });
    startTransition(() =>
      router.push(
        registration.role === "mentor"
          ? STEP_PATHS["mentor-details"]
          : SIGNUP_COMPLETE_PATH,
      ),
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <RegistrationStepper current="verify-email" />

      <div
        aria-hidden
        className="h-10 shrink-0 lg:h-[clamp(2rem,calc(23vh-78px),158px)]"
      />

      <FadeIn className="flex flex-col gap-8 py-2">
        <header className="flex flex-col gap-3">
          <h1 className="text-4xl leading-10 font-extrabold tracking-tight text-navy">
            Verify your email
          </h1>
          <p className="text-base leading-6 text-slate-600">
            We sent a {CODE_LENGTH}-digit code to{" "}
            {registration.email ? (
              <span className="font-semibold text-slate-800">
                {maskEmail(registration.email)}
              </span>
            ) : (
              "your email"
            )}{" "}
            <Link
              href={STEP_PATHS.account}
              className="font-medium text-brand underline decoration-1 [text-underline-position:from-font] hover:decoration-2"
            >
              Change email
            </Link>
          </p>
        </header>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-6"
        >
          <fieldset className="flex flex-col pb-2">
            <legend className="sr-only">Verification code</legend>
            <div ref={codeScope}>
              <OtpInput
                value={code}
                onChange={setCode}
                invalid={Boolean(error)}
                describedBy={error ? "code-error" : undefined}
                autoFocus
              />
            </div>
            <FieldError id="code-error" message={error} />
          </fieldset>

          <Button
            type="submit"
            loading={isNavigating}
            className="gap-2 rounded-xl px-6 text-base leading-6 font-semibold"
          >
            Verify
            <Icon src="/icons/arrow-right-long.svg" size={20} />
          </Button>

          <ResendCode />
        </form>
      </FadeIn>

      <div
        aria-hidden
        className="h-10 shrink-0 lg:h-[clamp(2rem,calc(29vh-99px),198px)]"
      />

      <FadeIn delay={0.1}>
        <aside className="flex items-center gap-3.5 rounded-xl border border-blue-100/70 bg-[#f0f6fc] p-4">
          <span
            aria-hidden
            className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand font-serif text-xs leading-4 font-bold text-white italic"
          >
            i
          </span>
          <p className="text-sm leading-5 text-slate-600">
            Check your spam folder if you don&apos;t see the code.
          </p>
        </aside>
      </FadeIn>
    </div>
  );
}

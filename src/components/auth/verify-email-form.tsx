"use client";

import { useAnimate } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { FadeIn } from "@/components/common/motion";
import { Button } from "@/components/common/button";
import { FieldError } from "@/components/field";
import { FormAlert } from "@/components/common/form-alert";
import { Icon } from "@/components/common/icon";
import { CONNECTION_FAILURE, type ActionFailure } from "@/lib/action-result";
import {
  OTP_LENGTH,
  OTP_TTL_SECONDS,
  SIGNUP_COMPLETE_PATHS,
  STEP_PATHS,
  useRegistrationGuard,
} from "./registration";
import {
  registerAccount,
  verifyEmail,
  type RegisterAccountResult,
} from "@/lib/registration-actions";
import { OtpInput } from "./otp-input";
import { RegistrationStepper } from "./registration-stepper";
import { ResendCode } from "./resend-code";

const emptyCode = () => Array<string>(OTP_LENGTH).fill("");

type Alert = {
  tone: "error" | "info";
  message: string;
  link?: { href: string; label: string };
};

const LOGIN_LINK = { href: "/login", label: "Log in" };

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  return name && domain ? `${name[0]}***@${domain}` : email;
}

export function VerifyEmailForm() {
  const registration = useRegistrationGuard("verify-email");
  const router = useRouter();
  const [isVerifying, startVerifying] = useTransition();
  const [isResending, startResending] = useTransition();
  const [code, setCode] = useState(emptyCode);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [codeError, setCodeError] = useState<string>();
  const [alert, setAlert] = useState<Alert>();
  const [codeScope, animateCode] = useAnimate<HTMLDivElement>();

  const isComplete = code.every(Boolean);
  const error =
    hasSubmitted && !isComplete
      ? `Enter the ${OTP_LENGTH}-digit code from your email`
      : codeError;

  function handleCodeChange(next: string[]) {
    setCode(next);
    setCodeError(undefined);
  }

  function rejectCode(focusIndex: number) {
    animateCode(
      codeScope.current,
      { x: [0, -8, 8, -6, 6, -3, 3, 0] },
      { duration: 0.4 },
    );
    codeScope.current.querySelectorAll("input")[focusIndex]?.focus();
  }

  function handleVerifyFailure(failure: ActionFailure) {
    switch (failure.reason) {
      case "otp-locked":
        registration.updateRegistration({ otpSentAt: null });
        setCode(emptyCode());
        setHasSubmitted(false);
        setCodeError(failure.message);
        rejectCode(0);
        return;
      case "invalid": {
        const { otpSentAt } = registration;
        const hasExpired =
          otpSentAt !== null &&
          Date.now() >= otpSentAt + OTP_TTL_SECONDS * 1000;
        setCodeError(
          hasExpired
            ? "Your code has expired. Request a new one."
            : failure.message,
        );
        rejectCode(0);
        return;
      }
      case "conflict":
        setAlert({ tone: "error", message: failure.message, link: LOGIN_LINK });
        return;
      default:
        setAlert({ tone: "error", message: failure.message });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    if (!isComplete) {
      rejectCode(code.findIndex((digit) => !digit));
      return;
    }

    setCodeError(undefined);
    setAlert(undefined);

    startVerifying(async () => {
      const result = await verifyEmail({
        email: registration.email,
        otp: code.join(""),
      }).catch(() => CONNECTION_FAILURE);

      if (!result.ok) {
        handleVerifyFailure(result);
        return;
      }

      registration.updateRegistration({
        role: result.role,
        password: "",
        emailVerified: true,
      });
      if (result.role === "junior") registration.completeRegistration();
      startVerifying(() =>
        router.push(
          result.role === "mentor"
            ? STEP_PATHS["mentor-details"]
            : SIGNUP_COMPLETE_PATHS.junior,
        ),
      );
    });
  }

  function handleResend() {
    const { role, fullName, email, password } = registration;
    setCodeError(undefined);

    if (!role || !password) {
      setAlert({
        tone: "info",
        message:
          "For your security, your password isn't kept after the page reloads. Re-enter your details to get a new code.",
        link: { href: STEP_PATHS.account, label: "Re-enter details" },
      });
      return;
    }

    setAlert(undefined);
    startResending(async () => {
      const result: RegisterAccountResult = await registerAccount({
        role,
        fullName,
        email,
        password,
      }).catch(() => CONNECTION_FAILURE);

      if (!result.ok) {
        setAlert({
          tone: "error",
          message: Object.values(result.fieldErrors ?? {})[0] ?? result.message,
          link: result.reason === "conflict" ? LOGIN_LINK : undefined,
        });
        return;
      }

      registration.updateRegistration({ otpSentAt: Date.now() });
      setCode(emptyCode());
      setHasSubmitted(false);
      setAlert({
        tone: "info",
        message: "We've sent a new code to your email.",
      });
      codeScope.current.querySelector("input")?.focus();
    });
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
            We sent a {OTP_LENGTH}-digit code to{" "}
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
                onChange={handleCodeChange}
                invalid={Boolean(error)}
                describedBy={error ? "code-error" : undefined}
                autoFocus
              />
            </div>
            <FieldError id="code-error" message={error} />
          </fieldset>

          <FormAlert tone={alert?.tone}>
            {alert ? (
              <>
                {alert.message}
                {alert.link ? (
                  <>
                    {" "}
                    <Link
                      href={alert.link.href}
                      className="font-semibold text-brand hover:underline"
                    >
                      {alert.link.label}
                    </Link>
                  </>
                ) : null}
              </>
            ) : null}
          </FormAlert>

          <Button
            type="submit"
            loading={isVerifying}
            disabled={isResending}
            className="gap-2 rounded-xl px-6 text-base leading-6 font-semibold"
          >
            Verify
            <Icon src="/icons/arrow-right-long.svg" size={20} />
          </Button>

          <ResendCode
            key={registration.otpSentAt ?? "none"}
            sentAt={registration.otpSentAt}
            isResending={isResending}
            disabled={isVerifying}
            onResend={handleResend}
          />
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

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { FadeIn } from "@/components/ui/motion";
import { STEP_PATHS } from "@/constants/auth";
import { resendOtp, verifyOtp } from "@/lib/api/auth";
import { cn } from "@/lib/cn";
import { useRegistration } from "./registration-provider";
import { AuthHeading, AuthNotice } from "./auth-ui";
import { RegistrationStepper } from "./registration-stepper";

const CODE_LENGTH = 6;

function emptyCode() {
  return Array<string>(CODE_LENGTH).fill("");
}

export function VerifyEmailForm() {
  const router = useRouter();
  const { role, email, clearEmail, markVerified } = useRegistration();
  const [digits, setDigits] = useState(emptyCode);
  const [error, setError] = useState<string>();
  const [isVerifying, startTransition] = useTransition();
  const [isResending, setIsResending] = useState(false);
  const [needsReentry, setNeedsReentry] = useState(false);
  const requestInFlight = useRef(false);
  const verificationSucceeded = useRef(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const isBusy = isVerifying || isResending;

  useEffect(() => {
    if (!email && !verificationSucceeded.current)
      router.replace(STEP_PATHS.account);
  }, [email, router]);

  useEffect(() => {
    return () => {
      if (email && verificationSucceeded.current) clearEmail(email);
    };
  }, [clearEmail, email]);

  function focusDigit(index: number) {
    const input = inputs.current[Math.max(0, Math.min(index, CODE_LENGTH - 1))];
    input?.focus();
    input?.select();
  }

  function updateDigits(index: number, value: string) {
    const code = value.replace(/\D/g, "");
    if (value && !code) return;

    setError(undefined);

    if (!code) {
      setDigits((current) =>
        current.map((digit, i) => (i === index ? "" : digit)),
      );
      focusDigit(index - 1);
      return;
    }

    const start = code.length >= CODE_LENGTH ? 0 : index;
    const nextDigits = code.slice(0, CODE_LENGTH - start).split("");
    setDigits((current) => {
      const next = [...current];
      next.splice(start, nextDigits.length, ...nextDigits);
      return next;
    });
    focusDigit(start + nextDigits.length);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>, index: number) {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text");
    if (pasted.replace(/\D/g, "")) updateDigits(index, pasted);
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    index: number,
  ) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      const target =
        event.key === "Backspace" && !digits[index]
          ? Math.max(0, index - 1)
          : index;
      setDigits((current) =>
        current.map((digit, i) => (i === target ? "" : digit)),
      );
      setError(undefined);
      if (event.key === "Backspace") focusDigit(index - 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      focusDigit(index + (event.key === "ArrowLeft" ? -1 : 1));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      focusDigit(event.key === "Home" ? 0 : CODE_LENGTH - 1);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !email ||
      requestInFlight.current ||
      isBusy ||
      verificationSucceeded.current
    )
      return;

    const otp = digits.join("");
    if (otp.length !== CODE_LENGTH || !/^\d+$/.test(otp)) {
      setError(`Enter the ${CODE_LENGTH}-digit code from your email.`);
      focusDigit(digits.findIndex((digit) => !digit));
      return;
    }

    setError(undefined);
    setNeedsReentry(false);
    requestInFlight.current = true;
    startTransition(async () => {
      try {
        const response = await verifyOtp({ email, otp });
        if (!response.success) {
          toast.error(response.message);
          return;
        }

        verificationSucceeded.current = true;
        markVerified();
        toast.success(response.message);

        startTransition(() => {
          router.replace(
            role === "mentor"
              ? STEP_PATHS["mentor-details"]
              : STEP_PATHS.success,
          );
        });
      } finally {
        requestInFlight.current = false;
      }
    });
  }

  async function handleResend() {
    if (
      !email ||
      requestInFlight.current ||
      isBusy ||
      verificationSucceeded.current
    )
      return;

    requestInFlight.current = true;
    setIsResending(true);
    setNeedsReentry(false);

    try {
      const result = await resendOtp({ email });

      if (result.success) {
        setDigits(emptyCode());
        setError(undefined);
        toast.success(result.message);
      } else {
        setNeedsReentry(result.status === 400 || result.status === 404);
        toast.error(result.message);
      }
    } finally {
      requestInFlight.current = false;
      setIsResending(false);
    }
  }

  if (!email) return null;

  return (
    <div className="flex flex-col">
      <RegistrationStepper current="verify-email" />

      <FadeIn className="flex flex-col gap-8 pt-10">
        <div className="flex flex-col gap-5">
          <AuthHeading
            title="Verify your email"
            description={`Enter the ${CODE_LENGTH}-digit code we sent to your email to verify your account.`}
          />
          <div className="flex items-center justify-between gap-3 rounded-lg border border-gh-border bg-gh-subtle px-4 py-3">
            <span className="min-w-0 text-sm font-semibold break-all text-gh-fg">
              {email}
            </span>
            {!isBusy && (
              <Link
                href={STEP_PATHS.account}
                className="shrink-0 rounded-sm text-sm font-semibold text-gh-accent outline-hidden hover:underline focus-visible:ring-4 focus-visible:ring-gh-accent/30"
              >
                Change email
              </Link>
            )}
          </div>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          aria-busy={isBusy || undefined}
          className="flex flex-col gap-6"
        >
          <fieldset disabled={isBusy} className="min-w-0">
            <legend className="mb-3 text-sm font-semibold text-gh-fg">
              Verification code
            </legend>
            <div className="grid grid-cols-6 gap-2 sm:gap-3">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(input) => {
                    inputs.current[index] = input;
                  }}
                  type="text"
                  name="otp-digit"
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={CODE_LENGTH}
                  pattern="[0-9]*"
                  spellCheck={false}
                  value={digit}
                  placeholder="–"
                  onChange={(event) =>
                    updateDigits(index, event.currentTarget.value)
                  }
                  onPaste={(event) => handlePaste(event, index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  onFocus={(event) => event.currentTarget.select()}
                  onClick={(event) => event.currentTarget.select()}
                  aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
                  aria-invalid={Boolean(error) || undefined}
                  aria-describedby={error ? "otp-hint otp-error" : "otp-hint"}
                  className={cn(
                    "aspect-square w-full min-w-0 rounded-lg border text-center font-mono text-2xl font-semibold text-gh-fg caret-gh-accent transition outline-hidden placeholder:text-gh-muted/50 focus:ring-3 disabled:cursor-wait disabled:opacity-60 sm:text-3xl",
                    error
                      ? "border-gh-danger bg-gh-danger/5 focus:ring-gh-danger/30"
                      : digit
                        ? "border-gh-accent/60 bg-gh-accent/5 focus:border-gh-accent focus:ring-gh-accent/30"
                        : "border-gh-border bg-gh-canvas hover:border-gh-neutral focus:border-gh-accent focus:ring-gh-accent/30",
                  )}
                />
              ))}
            </div>
            <p id="otp-hint" className="mt-3 text-xs leading-5 text-gh-muted">
              Type or paste your {CODE_LENGTH}-digit code.
            </p>
            <FieldError id="otp-error" message={error} />
          </fieldset>

          <Button
            appearance="auth"
            type="submit"
            loading={isVerifying}
            disabled={isResending}
            loadingContent="Verifying..."
          >
            Verify email
            <Icon
              src="/icons/arrow-right.svg"
              className="transition-transform group-hover:translate-x-1"
            />
          </Button>

          <div className="flex flex-col items-center text-center">
            <p className="text-sm leading-5 text-gh-muted">
              Didn&apos;t get the code?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={isBusy}
                aria-busy={isResending || undefined}
                className="cursor-pointer rounded-sm font-semibold text-gh-accent outline-hidden enabled:hover:underline focus-visible:ring-3 focus-visible:ring-gh-accent/30 disabled:cursor-not-allowed disabled:opacity-60 aria-busy:cursor-wait"
              >
                {isResending ? "Sending…" : "Resend code"}
              </button>
            </p>

            {needsReentry ? (
              <Link
                href={STEP_PATHS.account}
                className="mt-2 rounded-sm text-xs font-semibold text-gh-accent underline underline-offset-4"
              >
                Re-enter account details
              </Link>
            ) : null}
          </div>
        </form>

        <AuthNotice icon="/icons/mail.svg">
          Can&apos;t find the email? Check your spam or junk folder.
        </AuthNotice>
      </FadeIn>
    </div>
  );
}

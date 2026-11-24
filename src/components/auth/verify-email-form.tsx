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
import { clearEmail } from "@/lib/features/registration-flow/registrationFlowSlics";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { RegistrationStepper } from "./registration-stepper";

const CODE_LENGTH = 6;

function emptyCode() {
  return Array<string>(CODE_LENGTH).fill("");
}

export function VerifyEmailForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const email = useAppSelector((state) => state.registrationFlow.email);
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
      if (email && verificationSucceeded.current) dispatch(clearEmail(email));
    };
  }, [dispatch, email]);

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
        toast.success(response.message);

        startTransition(() => {
          router.replace(STEP_PATHS.success);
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
    <div className="flex flex-1 flex-col font-jakarta">
      <RegistrationStepper current="verify-email" />

      <FadeIn className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 py-12 sm:py-16">
        <header className="flex flex-col gap-3">
          <span className="mb-3 flex size-14 items-center justify-center rounded-2xl border border-brand/15 bg-brand/5 text-brand">
            <Icon src="/icons/mail-outline.svg" size={28} />
          </span>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-navy sm:text-4xl">
            Verify your email
          </h1>
          <p className="text-sm leading-6 text-slate-500 sm:text-base">
            Enter the {CODE_LENGTH}-digit code we sent to your email to
            verify your account.
          </p>
          <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <span className="min-w-0 break-all text-sm font-semibold text-slate-700">
              {email}
            </span>
            {!isBusy && (
              <Link
                href={STEP_PATHS.account}
                className="shrink-0 rounded-sm text-xs font-semibold text-brand underline underline-offset-4 outline-hidden hover:text-brand-deep focus-visible:ring-4 focus-visible:ring-brand/15"
              >
                Change email
              </Link>
            )}
          </div>
        </header>

        <form
          noValidate
          onSubmit={handleSubmit}
          aria-busy={isBusy || undefined}
          className="flex flex-col gap-6"
        >
          <fieldset disabled={isBusy} className="min-w-0">
            <legend className="mb-3 text-sm font-semibold text-navy">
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
                    "aspect-square w-full min-w-0 rounded-xl border-2 text-center text-2xl font-semibold text-navy caret-brand shadow-xs transition outline-hidden placeholder:text-slate-300 focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10 disabled:cursor-wait disabled:opacity-60 sm:text-3xl",
                    digit
                      ? "border-brand/40 bg-brand/5"
                      : "border-slate-200 bg-white hover:border-brand-light",
                    error &&
                      "border-rose-300 bg-rose-50 focus:border-rose-500 focus:ring-rose-500/10",
                  )}
                />
              ))}
            </div>
            <p
              id="otp-hint"
              className="mt-3 text-xs leading-5 text-slate-500"
            >
              Type or paste your {CODE_LENGTH}-digit code.
            </p>
            <FieldError id="otp-error" message={error} />
          </fieldset>

          <Button
            type="submit"
            loading={isVerifying}
            disabled={isResending}
            loadingContent="Verifying..."
            className="gap-2 rounded-xl px-6 text-base leading-6 font-semibold"
          >
            Verify email
            <Icon src="/icons/arrow-right-long.svg" size={20} />
          </Button>

          <div className="flex flex-col items-center text-center">
            <p className="text-sm leading-5 text-slate-500">
              Didn&apos;t get the code?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={isBusy}
                aria-busy={isResending || undefined}
                className="cursor-pointer rounded-sm font-semibold text-brand outline-hidden enabled:hover:underline focus-visible:ring-3 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-60 aria-busy:cursor-wait"
              >
                {isResending ? "Sending…" : "Resend code"}
              </button>
            </p>

            {needsReentry ? (
              <Link
                href={STEP_PATHS.account}
                className="mt-2 rounded-sm text-xs font-semibold text-brand underline underline-offset-4"
              >
                Re-enter account details
              </Link>
            ) : null}
          </div>
        </form>

        <aside className="flex items-start gap-3 rounded-xl border border-brand/10 bg-brand/5 p-4">
          <Icon
            src="/icons/mail.svg"
            size={18}
            className="mt-0.5 text-brand"
          />
          <p className="text-sm leading-5 text-slate-600">
            Can&apos;t find the email? Check your spam or junk folder.
          </p>
        </aside>
      </FadeIn>
    </div>
  );
}

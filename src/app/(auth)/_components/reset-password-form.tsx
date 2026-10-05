"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { describedBy } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { PasswordInput } from "@/components/ui/password-input";
import { PASSWORD_MAX_LENGTH, PASSWORD_RULES } from "@/lib/validation";
import { AuthField } from "./auth-field";
import { PasswordChecklist } from "./password-checklist";

type ResetValues = {
  newPassword: string;
  confirmPassword: string;
};

type ResetErrors = Partial<Record<keyof ResetValues, string>>;

const FIELDS = ["newPassword", "confirmPassword"] as const;

function validate(values: ResetValues): ResetErrors {
  const errors: ResetErrors = {};

  if (!values.newPassword) errors.newPassword = "Create a new password.";
  else if (!PASSWORD_RULES.every((rule) => rule.test(values.newPassword)))
    errors.newPassword = "Password doesn't meet all the requirements.";
  else if (values.newPassword.length > PASSWORD_MAX_LENGTH)
    errors.newPassword = `Password can be up to ${PASSWORD_MAX_LENGTH} characters.`;

  if (!values.confirmPassword)
    errors.confirmPassword = "Confirm your new password.";
  else if (values.confirmPassword !== values.newPassword)
    errors.confirmPassword = "Passwords do not match.";

  return errors;
}

type ResetPasswordFormProps = {
  /** False when the page was opened without the token from the emailed link. */
  hasResetToken: boolean;
};

export function ResetPasswordForm({ hasResetToken }: ResetPasswordFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState<ResetValues>({
    newPassword: "",
    confirmPassword: "",
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const errors = hasSubmitted ? validate(values) : {};

  function setValue(key: keyof ResetValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    const submitErrors = validate(values);
    const firstInvalid = FIELDS.find((field) => submitErrors[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    // Not connected to the API yet; this is where the new password is saved.
    startTransition(() => router.push("/reset-password/success"));
  }

  return (
    <FadeIn className="my-auto flex flex-col gap-7">
      <header className="flex flex-col gap-2">
        <h1 className="text-[34px] leading-9 font-extrabold tracking-tight text-ink">
          Reset Password
        </h1>
        <p className="text-base leading-6 text-slate-500">
          Create a new password for your account.
        </p>
      </header>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-6 pt-1"
      >
        <AuthField
          id="newPassword"
          label="New Password"
          strongLabel
          error={errors.newPassword}
        >
          <PasswordInput
            id="newPassword"
            name="newPassword"
            size="lg"
            icon="/icons/lock-lg.svg"
            iconSize={20}
            placeholder="Enter new password"
            autoComplete="new-password"
            value={values.newPassword}
            onChange={(event) => setValue("newPassword", event.target.value)}
            aria-invalid={errors.newPassword ? true : undefined}
            aria-describedby={[
              "newPassword-requirements",
              describedBy("newPassword", { error: errors.newPassword }),
            ]
              .filter(Boolean)
              .join(" ")}
            className="shadow-xs"
          />
          <PasswordChecklist
            id="newPassword-requirements"
            password={values.newPassword}
          />
        </AuthField>

        <AuthField
          id="confirmPassword"
          label="Confirm New Password"
          strongLabel
          error={errors.confirmPassword}
          className="pb-2"
        >
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            size="lg"
            icon="/icons/lock-lg.svg"
            iconSize={20}
            placeholder="Confirm new password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(event) =>
              setValue("confirmPassword", event.target.value)
            }
            aria-invalid={errors.confirmPassword ? true : undefined}
            aria-describedby={describedBy("confirmPassword", {
              error: errors.confirmPassword,
            })}
            className="shadow-xs"
          />
        </AuthField>

        <Button
          type="submit"
          variant="strong"
          disabled={!hasResetToken}
          loading={isPending}
          loadingContent={
            <>
              <Icon src="/icons/spinner.svg" className="animate-spin" />
              Resetting...
            </>
          }
          className="gap-2.5 rounded-xl px-6 text-sm leading-5 font-semibold"
        >
          Reset Password
        </Button>
      </form>

      <div className="relative flex justify-center">
        <span
          aria-hidden
          className="absolute inset-x-0 top-1/2 h-px bg-slate-200"
        />
        <span className="relative bg-white px-3 text-xs leading-4 font-medium tracking-wider text-slate-400 uppercase">
          Or
        </span>
      </div>

      <Link
        href="/login"
        className="flex w-fit items-center gap-2 text-sm leading-5 font-bold text-brand-strong hover:underline"
      >
        <Icon src="/icons/arrow-left-long.svg" />
        Back to login
      </Link>

      {hasResetToken ? null : (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-xl border border-blue-100 bg-[rgba(240,246,254,0.7)] px-4.25 pt-5.25 pb-4.25"
        >
          <div className="flex items-start gap-3">
            <Icon src="/icons/clock-lg.svg" size={20} className="mt-0.5" />
            <div className="flex flex-col gap-px">
              <p className="text-[13px] leading-[17.88px] font-bold text-ink">
                This reset session has expired.
              </p>
              <p className="text-xs leading-4.5 text-slate-500">
                Please request a new link.
              </p>
            </div>
          </div>
          <div className="sm:border-l sm:border-slate-200 sm:pl-3.25">
            <Link
              href="/forgot-password"
              className="flex items-center gap-1 text-[13px] leading-4 font-bold whitespace-nowrap text-brand-strong hover:underline"
            >
              Request new link
              <Icon src="/icons/arrow-right-sm.svg" size={14} />
            </Link>
          </div>
        </div>
      )}
    </FadeIn>
  );
}

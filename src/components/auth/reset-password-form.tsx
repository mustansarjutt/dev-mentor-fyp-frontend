"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { PasswordInput } from "@/components/ui/inputs";
import { FadeIn } from "@/components/ui/motion";
import { resetPassword } from "@/lib/api/auth";
import type { ResetPasswordFields, ResetPasswordFormProps } from "@/types/auth";

const INITIAL_PASSWORD_VALUES: ResetPasswordFields = {
  newPassword: "",
  confirmNewPassword: "",
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [resetPasswordValues, setResetPasswordValues] =
    useState<ResetPasswordFields>(INITIAL_PASSWORD_VALUES);
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const [isLinkExpired, setIsLinkExpired] = useState(false);
  const [isSubmitting, startTransition] = useTransition();
  const submitting = useRef(false);
  const confirmNewPasswordRef = useRef<HTMLInputElement>(null);
  const isLinkUsable = Boolean(token) && !isLinkExpired;

  function handleChangePasswordValue(
    field: keyof ResetPasswordFields,
    value: string,
  ) {
    setResetPasswordValues((current) => ({ ...current, [field]: value }));
    setPasswordMismatch(false);
  }

  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("token")) return;
    url.searchParams.delete("token");
    window.history.replaceState(window.history.state, "", url);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !isLinkUsable || submitting.current || isSubmitting) return;

    const { newPassword, confirmNewPassword } = resetPasswordValues;

    if (newPassword !== confirmNewPassword) {
      setPasswordMismatch(true);
      confirmNewPasswordRef.current?.focus();
      return;
    }

    submitting.current = true;
    startTransition(async () => {
      try {
        const result = await resetPassword({ token, newPassword });
        if (!result.success) {
          if (
            result.status === 400 &&
            result.message === "Invalid or expired password reset link"
          ) {
            setIsLinkExpired(true);
            setResetPasswordValues(INITIAL_PASSWORD_VALUES);
            setPasswordMismatch(false);
          } else {
            toast.error(result.message);
          }
          return;
        }

        toast.success(result.message);
        startTransition(() => {
          setResetPasswordValues(INITIAL_PASSWORD_VALUES);
          router.replace("/reset-password/success");
        });
      } finally {
        submitting.current = false;
      }
    });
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
        method="post"
        onSubmit={handleSubmit}
        aria-busy={isSubmitting || undefined}
        className="flex flex-col gap-6 pt-1"
      >
        <Field
          appearance="auth"
          id="newPassword"
          label="New Password"
          labelSize="md"
          hint="Use 8-72 characters with uppercase and lowercase letters, a number, and a special character."
        >
          <PasswordInput
            id="newPassword"
            name="newPassword"
            size="lg"
            icon="/icons/lock-lg.svg"
            iconSize={20}
            placeholder="Enter new password"
            autoComplete="new-password"
            aria-describedby="newPassword-hint"
            required
            disabled={!isLinkUsable || isSubmitting}
            className="shadow-xs"
            value={resetPasswordValues.newPassword}
            onChange={(event) =>
              handleChangePasswordValue("newPassword", event.target.value)
            }
          />
        </Field>

        <Field
          appearance="auth"
          id="confirmNewPassword"
          label="Confirm New Password"
          labelSize="md"
          error={passwordMismatch ? "Passwords do not match." : undefined}
          className="pb-2"
        >
          <PasswordInput
            ref={confirmNewPasswordRef}
            id="confirmNewPassword"
            name="confirmNewPassword"
            size="lg"
            icon="/icons/lock-lg.svg"
            iconSize={20}
            placeholder="Confirm new password"
            autoComplete="new-password"
            aria-invalid={passwordMismatch || undefined}
            aria-describedby={
              passwordMismatch ? "confirmNewPassword-error" : undefined
            }
            required
            disabled={!isLinkUsable || isSubmitting}
            className="shadow-xs"
            value={resetPasswordValues.confirmNewPassword}
            onChange={(event) =>
              handleChangePasswordValue("confirmNewPassword", event.target.value)
            }
          />
        </Field>

        <Button
          type="submit"
          variant="strong"
          disabled={!isLinkUsable}
          loading={isSubmitting}
          loadingContent="Resetting..."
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
        <span className="relative bg-card px-3 text-xs leading-4 font-medium tracking-wider text-slate-400 uppercase">
          Or
        </span>
      </div>

      <Link
        href="/login"
        className="flex w-fit items-center gap-2 text-sm leading-5 font-bold text-brand-strong hover:underline"
      >
        <Icon src="/icons/arrow-right-long.svg" className="rotate-180" />
        Back to login
      </Link>

      {isLinkUsable ? null : (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-xl border border-blue-100 bg-[rgba(240,246,254,0.7)] dark:bg-sky-50/70 px-4.25 pt-5.25 pb-4.25"
        >
          <div className="flex items-start gap-3">
            <Icon
              src="/icons/clock-lg.svg"
              size={20}
              className="mt-0.5 text-slate-700"
            />
            <div className="flex flex-col gap-px">
              <p className="text-[13px] leading-[17.88px] font-bold text-ink">
                This reset link is invalid or has expired.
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
              <Icon src="/icons/arrow-right-long.svg" size={14} />
            </Link>
          </div>
        </div>
      )}
    </FadeIn>
  );
}

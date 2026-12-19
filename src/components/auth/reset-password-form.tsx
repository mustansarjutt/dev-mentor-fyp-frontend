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
import { AuthHeading, AuthNote, AuthNotice } from "./auth-ui";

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
    <FadeIn className="my-auto flex flex-col gap-8">
      <AuthHeading
        icon="/icons/lock-lg.svg"
        title="Reset your password"
        description="Create a new password for your account."
      />

      {isLinkUsable ? null : (
        <AuthNotice icon="/icons/clock-lg.svg" tone="attention" role="alert">
          <p className="font-semibold">
            This reset link is invalid or has expired.
          </p>
          <p className="mt-0.5 text-gh-muted">Please request a new link.</p>
          <Link
            href="/forgot-password"
            className="mt-2 inline-flex items-center gap-1 font-semibold text-gh-accent hover:underline"
          >
            Request new link
            <Icon src="/icons/arrow-right.svg" size={14} />
          </Link>
        </AuthNotice>
      )}

      <form
        method="post"
        onSubmit={handleSubmit}
        aria-busy={isSubmitting || undefined}
        className="flex flex-col gap-5"
      >
        <Field
          appearance="auth"
          id="newPassword"
          label="New password"
          hint="Use 8-72 characters with uppercase and lowercase letters, a number, and a special character."
        >
          <PasswordInput
            appearance="auth"
            id="newPassword"
            name="newPassword"
            placeholder="Enter new password"
            autoComplete="new-password"
            aria-describedby="newPassword-hint"
            required
            disabled={!isLinkUsable || isSubmitting}
            value={resetPasswordValues.newPassword}
            onChange={(event) =>
              handleChangePasswordValue("newPassword", event.target.value)
            }
          />
        </Field>

        <Field
          appearance="auth"
          id="confirmNewPassword"
          label="Confirm new password"
          error={passwordMismatch ? "Passwords do not match." : undefined}
        >
          <PasswordInput
            appearance="auth"
            ref={confirmNewPasswordRef}
            id="confirmNewPassword"
            name="confirmNewPassword"
            placeholder="Confirm new password"
            autoComplete="new-password"
            aria-invalid={passwordMismatch || undefined}
            aria-describedby={
              passwordMismatch ? "confirmNewPassword-error" : undefined
            }
            required
            disabled={!isLinkUsable || isSubmitting}
            value={resetPasswordValues.confirmNewPassword}
            onChange={(event) =>
              handleChangePasswordValue("confirmNewPassword", event.target.value)
            }
          />
        </Field>

        <Button
          appearance="auth"
          type="submit"
          disabled={!isLinkUsable}
          loading={isSubmitting}
          loadingContent="Resetting..."
          className="mt-1"
        >
          Reset password
        </Button>
      </form>

      <AuthNote
        text="Remember your password?"
        href="/login"
        label="Back to login."
      />
    </FadeIn>
  );
}

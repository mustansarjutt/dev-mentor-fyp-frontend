"use client";

import { useState, useTransition, type FormEvent } from "react";
import { describedBy, Field, focusFirstInvalid } from "@/components/field";
import { FormAlert } from "@/components/form-alert";
import { Icon } from "@/components/icon";
import { PasswordInput } from "@/components/inputs";
import { PasswordRequirements } from "@/components/password-requirements";
import { CONNECTION_FAILURE } from "@/lib/action-result";
import { PASSWORD_MAX_LENGTH, PASSWORD_RULES } from "@/lib/validation";
import { buttonStyles } from "@/components/button";
import { SectionCard, SectionHeader } from "./section-card";
import { changePassword } from "@/lib/profile-actions";

type PasswordValues = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type PasswordErrors = Partial<Record<keyof PasswordValues, string>>;

const FIELDS = ["currentPassword", "newPassword", "confirmPassword"] as const;

const EMPTY: PasswordValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

function validate(values: PasswordValues): PasswordErrors {
  const errors: PasswordErrors = {};

  if (!values.currentPassword)
    errors.currentPassword = "Enter your current password";

  if (!values.newPassword) errors.newPassword = "Create a new password";
  else if (!PASSWORD_RULES.every((rule) => rule.test(values.newPassword)))
    errors.newPassword = "Password doesn't meet all the requirements";
  else if (values.newPassword.length > PASSWORD_MAX_LENGTH)
    errors.newPassword = `Password can be up to ${PASSWORD_MAX_LENGTH} characters`;
  else if (values.newPassword === values.currentPassword)
    errors.newPassword = "Choose a different password from your current one";

  if (!values.confirmPassword)
    errors.confirmPassword = "Confirm your new password";
  else if (values.confirmPassword !== values.newPassword)
    errors.confirmPassword = "Passwords don't match";

  return errors;
}

export function PasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState(EMPTY);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<PasswordErrors>({});
  const [formError, setFormError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const errors = { ...serverErrors, ...(hasSubmitted ? validate(values) : {}) };

  function setValue(key: keyof PasswordValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setServerErrors((current) => ({ ...current, [key]: undefined }));
    setSuccess(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    if (focusFirstInvalid(FIELDS, validate(values))) return;

    setServerErrors({});
    setFormError(undefined);

    startTransition(async () => {
      const result = await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }).catch(() => CONNECTION_FAILURE);

      if (!result.ok) {
        setServerErrors(result.fieldErrors ?? {});
        setFormError(result.fieldErrors ? undefined : result.message);
        focusFirstInvalid(FIELDS, result.fieldErrors ?? {});
        return;
      }

      setValues(EMPTY);
      setHasSubmitted(false);
      setSuccess("Your password has been changed.");
    });
  }

  return (
    <SectionCard aria-labelledby="password-title">
      <SectionHeader
        titleId="password-title"
        title="Password"
        description="Enter your current password to choose a new one."
      />
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 px-4 pb-6 sm:px-6"
      >
        <Field
          id="currentPassword"
          label="Current password"
          error={errors.currentPassword}
        >
          <PasswordInput
            id="currentPassword"
            name="currentPassword"
            autoComplete="current-password"
            value={values.currentPassword}
            onChange={(event) =>
              setValue("currentPassword", event.target.value)
            }
            aria-invalid={errors.currentPassword ? true : undefined}
            aria-describedby={describedBy("currentPassword", {
              error: errors.currentPassword,
            })}
          />
        </Field>

        <Field id="newPassword" label="New password" error={errors.newPassword}>
          <PasswordInput
            id="newPassword"
            name="newPassword"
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
          />
          <PasswordRequirements
            id="newPassword-requirements"
            password={values.newPassword}
            className="mt-1.5"
          />
        </Field>

        <Field
          id="confirmPassword"
          label="Confirm new password"
          error={errors.confirmPassword}
        >
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(event) =>
              setValue("confirmPassword", event.target.value)
            }
            aria-invalid={errors.confirmPassword ? true : undefined}
            aria-describedby={describedBy("confirmPassword", {
              error: errors.confirmPassword,
            })}
          />
        </Field>

        <FormAlert>{formError}</FormAlert>
        <FormAlert tone="success">{success}</FormAlert>

        <button
          type="submit"
          disabled={isPending}
          className={buttonStyles({
            variant: "primary",
            size: "lg",
            className: "self-start",
          })}
        >
          {isPending ? (
            <>
              <Icon src="/icons/spinner.svg" className="animate-spin" />
              Changing…
            </>
          ) : (
            "Change password"
          )}
        </button>
      </form>
    </SectionCard>
  );
}

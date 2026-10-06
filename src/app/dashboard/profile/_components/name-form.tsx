"use client";

import { useState, useTransition, type FormEvent } from "react";
import { describedBy, Field, focusFirstInvalid } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { Icon } from "@/components/ui/icon";
import { TextInput } from "@/components/ui/text-input";
import { CONNECTION_FAILURE } from "@/lib/action-result";
import { NAME_MAX_LENGTH } from "@/lib/validation";
import { actionButtonStyles } from "../../_components/action-button";
import { SectionCard, SectionHeader } from "../../_components/section-card";
import { saveName, type NameInput } from "../actions";

type NameErrors = Partial<Record<keyof NameInput, string>>;

const FIELDS = ["firstName", "lastName"] as const;

function validate(values: NameInput): NameErrors {
  const errors: NameErrors = {};
  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();

  if (!firstName) errors.firstName = "Enter your first name";
  else if (firstName.length > NAME_MAX_LENGTH)
    errors.firstName = `First name can be up to ${NAME_MAX_LENGTH} characters`;

  if (!lastName) errors.lastName = "Enter your last name";
  else if (lastName.length > NAME_MAX_LENGTH)
    errors.lastName = `Last name can be up to ${NAME_MAX_LENGTH} characters`;

  return errors;
}

export function NameForm(initial: NameInput) {
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(initial);
  const [values, setValues] = useState(initial);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<NameErrors>({});
  const [formError, setFormError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const errors = { ...serverErrors, ...(hasSubmitted ? validate(values) : {}) };
  const isUnchanged =
    values.firstName.trim() === saved.firstName &&
    values.lastName.trim() === saved.lastName;

  function setValue(key: keyof NameInput, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setServerErrors((current) => ({ ...current, [key]: undefined }));
    setSuccess(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    if (focusFirstInvalid(FIELDS, validate(values))) return;

    const name = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
    };
    setServerErrors({});
    setFormError(undefined);

    startTransition(async () => {
      const result = await saveName(name).catch(() => CONNECTION_FAILURE);

      if (!result.ok) {
        setServerErrors(result.fieldErrors ?? {});
        setFormError(result.fieldErrors ? undefined : result.message);
        focusFirstInvalid(FIELDS, result.fieldErrors ?? {});
        return;
      }

      setSaved(name);
      setValues(name);
      setHasSubmitted(false);
      setSuccess("Your name has been updated.");
    });
  }

  return (
    <SectionCard aria-labelledby="name-title">
      <SectionHeader
        titleId="name-title"
        title="Name"
        description="How you appear to other people on DevMentor."
      />
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 px-4 pb-6 sm:px-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="firstName" label="First name" error={errors.firstName}>
            <TextInput
              id="firstName"
              name="firstName"
              icon="/icons/user.svg"
              autoComplete="given-name"
              value={values.firstName}
              onChange={(event) => setValue("firstName", event.target.value)}
              aria-invalid={errors.firstName ? true : undefined}
              aria-describedby={describedBy("firstName", {
                error: errors.firstName,
              })}
            />
          </Field>
          <Field id="lastName" label="Last name" error={errors.lastName}>
            <TextInput
              id="lastName"
              name="lastName"
              icon="/icons/user.svg"
              autoComplete="family-name"
              value={values.lastName}
              onChange={(event) => setValue("lastName", event.target.value)}
              aria-invalid={errors.lastName ? true : undefined}
              aria-describedby={describedBy("lastName", {
                error: errors.lastName,
              })}
            />
          </Field>
        </div>

        <FormAlert>{formError}</FormAlert>
        <FormAlert tone="success">{success}</FormAlert>

        <button
          type="submit"
          disabled={isUnchanged || isPending}
          className={actionButtonStyles({
            variant: "primary",
            size: "lg",
            className: "self-start",
          })}
        >
          {isPending ? (
            <>
              <Icon src="/icons/spinner.svg" className="animate-spin" />
              Saving…
            </>
          ) : (
            "Save name"
          )}
        </button>
      </form>
    </SectionCard>
  );
}

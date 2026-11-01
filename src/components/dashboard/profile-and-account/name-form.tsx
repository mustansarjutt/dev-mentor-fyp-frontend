"use client";

import { useState, useTransition, type FormEvent } from "react";
import { describedBy, Field } from "@/components/field";
import { FormAlert } from "@/components/common/form-alert";
import { Icon } from "@/components/common/icon";
import { TextInput } from "@/components/inputs";
import { useForm } from "@/components/common/use-form";
import { CONNECTION_FAILURE } from "@/lib/action-result";
import { NAME_MAX_LENGTH } from "@/lib/validation";
import { buttonStyles } from "@/components/common/button";
import { SectionCard, SectionHeader } from "../common/section-card";
import { saveName, type NameInput } from "@/lib/profile-actions";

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
  const form = useForm(initial, validate, FIELDS);
  const { values, errors, formError } = form;
  const [success, setSuccess] = useState<string>();
  const isUnchanged =
    values.firstName.trim() === saved.firstName &&
    values.lastName.trim() === saved.lastName;

  function setValue(key: keyof NameInput, value: string) {
    form.setValue(key, value);
    setSuccess(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validateForm()) return;

    const name = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
    };
    form.clearErrors();

    startTransition(async () => {
      const result = await saveName(name).catch(() => CONNECTION_FAILURE);

      if (!result.ok) {
        form.showFailure(result);
        return;
      }

      const savedName = {
        firstName: result.firstName,
        lastName: result.lastName,
      };
      setSaved(savedName);
      form.resetForm(savedName);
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
              disabled={isPending}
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
              disabled={isPending}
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
          className={buttonStyles({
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

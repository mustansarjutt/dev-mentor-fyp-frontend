"use client";

import { useState } from "react";
import type { ActionFailure } from "@/lib/action-result";
import { focusFirstInvalid } from "./field";

type FormErrors<Values> = Partial<Record<keyof Values & string, string>>;

// Keep validation rules and submission flows in the form that owns them.
export function useForm<Values extends object>(
  initialValues: Values | (() => Values),
  validate: (values: Values) => FormErrors<Values>,
  fields: readonly (keyof Values & string)[],
) {
  const [values, setValues] = useState(initialValues);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<FormErrors<Values>>({});
  const [formError, setFormError] = useState<string>();
  const errors = { ...serverErrors, ...(hasSubmitted ? validate(values) : {}) };

  function setValue<Key extends keyof Values>(key: Key, value: Values[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
    setServerErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validateForm() {
    setHasSubmitted(true);
    return !focusFirstInvalid(fields, validate(values));
  }

  function clearErrors() {
    setServerErrors({});
    setFormError(undefined);
  }

  function showFailure(failure: ActionFailure<keyof Values & string>) {
    setServerErrors(failure.fieldErrors ?? {});
    setFormError(failure.fieldErrors ? undefined : failure.message);
    focusFirstInvalid(fields, failure.fieldErrors ?? {});
  }

  function resetForm(nextValues: Values) {
    setValues(nextValues);
    setHasSubmitted(false);
    clearErrors();
  }

  return {
    values,
    errors,
    formError,
    setValue,
    validateForm,
    clearErrors,
    showFailure,
    resetForm,
  };
}

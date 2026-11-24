"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { FadeIn } from "@/components/ui/motion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { PasswordInput, TextInput } from "@/components/ui/inputs";
import { validateAccountDetails } from "@/lib/validation/account-details";
import type { AccountDetailsErrors, AccountDetailsValues } from "@/types/auth";
import { setEmail } from "@/lib/features/registration-flow/registrationFlowSlics";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import type { AccountDetailPayload } from "@/types/api";
import { STEP_PATHS } from "@/constants/auth";
import { registerAccount } from "@/lib/api/auth";
import { RegistrationStepper } from "./registration-stepper";

export function AccountDetailsForm() {
  const router = useRouter();
  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptedTerms: false,
  });
  
  const [touched, setTouched] = useState<
    Partial<Record<keyof AccountDetailsValues, boolean>>
  >({});
  const [isSubmitting, startTransition] = useTransition();
  const submitting = useRef(false);
  const validationErrors = validateAccountDetails(values);
  const errors: AccountDetailsErrors = {};

  const role = useAppSelector((state) => state.registrationFlow.role);
  const dispatch = useAppDispatch();

  for (const field of Object.keys(validationErrors) as Array<
    keyof AccountDetailsValues
  >) {
    if (touched[field]) errors[field] = validationErrors[field];
  }

  function setValue<Field extends keyof AccountDetailsValues>(
    field: Field,
    value: AccountDetailsValues[Field],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function fieldFeedback(field: keyof AccountDetailsValues) {
    return {
      required: true,
      disabled: isSubmitting,
      onBlur: () => setTouched((current) => ({ ...current, [field]: true })),
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": errors[field] ? `${field}-error` : undefined,
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || isSubmitting) return;
    if (!role) {
      router.replace(STEP_PATHS.role);
      return;
    }

    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      password: true,
      confirmPassword: true,
      acceptedTerms: true,
    });

    const firstInvalid = Object.keys(validationErrors)[0];
    if (firstInvalid) {
      const input = event.currentTarget.elements.namedItem(firstInvalid);
      if (input instanceof HTMLElement) input.focus();
      return;
    }

    const payload: AccountDetailPayload = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
      role,
    };

    submitting.current = true;
    startTransition(async () => {
      try {
        const response = await registerAccount(payload);
        if (!response.success) {
          toast.error(response.message);
          return;
        }

        toast.success(response.message);
        dispatch(setEmail(payload.email));

        startTransition(() => {
          setValues((current) => ({
            ...current,
            password: "",
            confirmPassword: "",
          }));
          setTouched({});
          router.replace(STEP_PATHS["verify-email"]);
        });
      } finally {
        submitting.current = false;
      }
    });
  }

  return (
    <div className="flex flex-col font-jakarta">
      <RegistrationStepper current="account" className="pb-2" />

      <FadeIn className="flex flex-col">
        <header className="flex flex-col gap-1 pt-5.75">
          <h1 className="text-3xl leading-[41.25px] font-bold tracking-tight text-navy">
            Create your account
          </h1>
          <p className="text-sm leading-5 text-slate-500">
            Fill in your details to get started on your journey.
          </p>
        </header>

        <form
          noValidate
          onSubmit={handleSubmit}
          aria-busy={isSubmitting || undefined}
          className="flex flex-col gap-5 pt-6"
        >
          <div className="grid grid-cols-2 gap-4">
            <Field
              id="firstName"
              label="First Name"
              error={errors.firstName}
              className="min-w-0"
            >
              <TextInput
                id="firstName"
                name="firstName"
                icon="/icons/user.svg"
                placeholder="First name"
                autoComplete="given-name"
                maxLength={50}
                value={values.firstName}
                onChange={(event) => setValue("firstName", event.target.value)}
                {...fieldFeedback("firstName")}
              />
            </Field>

            <Field
              id="lastName"
              label="Last Name"
              error={errors.lastName}
              className="min-w-0"
            >
              <TextInput
                id="lastName"
                name="lastName"
                icon="/icons/user.svg"
                placeholder="Last name"
                autoComplete="family-name"
                maxLength={50}
                value={values.lastName}
                onChange={(event) => setValue("lastName", event.target.value)}
                {...fieldFeedback("lastName")}
              />
            </Field>
          </div>

          <Field id="email" label="Email" error={errors.email}>
            <TextInput
              id="email"
              name="email"
              type="email"
              icon="/icons/mail.svg"
              placeholder="you@example.com"
              autoComplete="email"
              value={values.email}
              onChange={(event) => setValue("email", event.target.value)}
              {...fieldFeedback("email")}
            />
          </Field>

          <Field id="password" label="Password" error={errors.password}>
            <PasswordInput
              id="password"
              name="password"
              placeholder="Enter your password"
              autoComplete="new-password"
              value={values.password}
              onChange={(event) => setValue("password", event.target.value)}
              {...fieldFeedback("password")}
            />
          </Field>

          <Field
            id="confirmPassword"
            label="Confirm Password"
            error={errors.confirmPassword}
          >
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Confirm your password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(event) =>
                setValue("confirmPassword", event.target.value)
              }
              {...fieldFeedback("confirmPassword")}
            />
          </Field>

          <div className="flex flex-col pt-1 pb-2">
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="acceptedTerms"
                name="acceptedTerms"
                checked={values.acceptedTerms}
                onChange={(event) =>
                  setValue("acceptedTerms", event.target.checked)
                }
                {...fieldFeedback("acceptedTerms")}
              />
              <label
                htmlFor="acceptedTerms"
                className="text-xs leading-4 text-slate-600"
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-brand hover:underline"
                >
                  Terms &amp; Privacy Policy
                </Link>
                .
              </label>
            </div>
            <FieldError
              id="acceptedTerms-error"
              message={errors.acceptedTerms}
            />
          </div>

          <Button
            type="submit"
            className="gap-2 rounded-lg px-4 text-sm leading-5 font-medium"
            loading={isSubmitting}
            loadingContent="Creating account..."
          >
            Create Account
            <Icon src="/icons/arrow-right-long.svg" />
          </Button>

          <div className="relative flex justify-center py-2">
            <span
              aria-hidden
              className="absolute inset-x-0 top-1/2 h-px bg-slate-200"
            />
            <span className="relative bg-surface px-3 text-[11px] leading-4 tracking-wider text-slate-400 uppercase">
              Or
            </span>
          </div>

          <Button
            variant="outline"
            disabled={isSubmitting}
            className="gap-2.5 rounded-lg px-4 text-sm leading-5 font-semibold"
          >
            <Icon src="/icons/github.svg" className="text-slate-900" />
            Continue with GitHub
          </Button>
        </form>

        <p className="pt-8 text-center text-xs leading-4 text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-brand hover:underline">
            Log in.
          </Link>
        </p>
      </FadeIn>
    </div>
  );
}

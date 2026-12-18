"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { TextInput } from "@/components/ui/inputs";
import { FadeIn } from "@/components/ui/motion";
import { STEP_PATHS } from "@/constants/auth";
import { submitMentorApplication } from "@/lib/api/users";
import { validate } from "@/lib/validation/update-profile";
import type { MentorApplicationPayload } from "@/types/api";
import type { MentorDetailsValues } from "@/types/auth";
import { useRegistration } from "./registration-provider";
import { RegistrationStepper } from "./registration-stepper";

const EXPERTISE_HINT = "Enter one skill per line, up to 20.";

const textareaClass =
  "w-full resize-y rounded-lg border border-slate-200 bg-card px-3.5 py-2.5 text-sm leading-5 text-slate-800 transition outline-hidden placeholder:text-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/15 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/15";

function toPayload(values: MentorDetailsValues): MentorApplicationPayload {
  const years = values.yearsExperience.trim();
  const expertise = values.expertise
    .split("\n")
    .map((skill) => skill.trim())
    .filter(Boolean);

  return {
    githubUrl: values.githubUrl.trim(),
    yearsExperience: years
      ? /^\d+$/.test(years)
        ? Number(years)
        : NaN
      : undefined,
    expertise: expertise.length ? expertise : undefined,
    bio: values.bio.trim() || undefined,
  };
}

export function MentorDetailsForm() {
  const router = useRouter();
  const { role, verified } = useRegistration();
  const canApply = role === "mentor" && verified;
  const [values, setValues] = useState<MentorDetailsValues>({
    githubUrl: "",
    yearsExperience: "",
    expertise: "",
    bio: "",
  });
  const [touched, setTouched] = useState<
    Partial<Record<keyof MentorDetailsValues, boolean>>
  >({});
  const [isSubmitting, startTransition] = useTransition();
  const submitting = useRef(false);
  const payload = toPayload(values);
  const validationErrors = validate(payload);
  const errors: Partial<Record<keyof MentorDetailsValues, string>> = {};

  for (const field of Object.keys(values) as Array<keyof MentorDetailsValues>) {
    if (touched[field]) errors[field] = validationErrors[field];
  }

  useEffect(() => {
    if (!canApply)
      router.replace(verified ? STEP_PATHS.success : STEP_PATHS.account);
  }, [canApply, router, verified]);

  function fieldProps(field: keyof MentorDetailsValues, hint?: string) {
    const describedBy = [
      hint && `${field}-hint`,
      errors[field] && `${field}-error`,
    ]
      .filter(Boolean)
      .join(" ");

    return {
      id: field,
      name: field,
      value: values[field],
      disabled: isSubmitting,
      onChange: (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        const value = event.target.value;
        setValues((current) => ({ ...current, [field]: value }));
      },
      onBlur: () => setTouched((current) => ({ ...current, [field]: true })),
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": describedBy || undefined,
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || isSubmitting) return;

    setTouched({
      githubUrl: true,
      yearsExperience: true,
      expertise: true,
      bio: true,
    });

    const firstInvalid = Object.keys(validationErrors)[0];
    if (firstInvalid) {
      const input = event.currentTarget.elements.namedItem(firstInvalid);
      if (input instanceof HTMLElement) input.focus();
      return;
    }

    submitting.current = true;
    startTransition(async () => {
      try {
        const result = await submitMentorApplication(payload);

        if (result.success || result.status === 409) {
          toast.success(result.message);
          startTransition(() => router.replace(STEP_PATHS.success));
          return;
        }

        if (result.status === 401) {
          toast.error(
            "Your session has ended. Log in to apply from your profile.",
          );
          router.replace("/login");
          return;
        }

        toast.error(result.message);
      } finally {
        submitting.current = false;
      }
    });
  }

  if (!canApply) return null;

  return (
    <div className="flex flex-col font-jakarta">
      <RegistrationStepper current="mentor-details" className="pb-2" />

      <FadeIn className="flex flex-col">
        <header className="flex flex-col gap-1 pt-5.75">
          <h1 className="text-3xl leading-[41.25px] font-bold tracking-tight text-navy">
            Mentor details
          </h1>
          <p className="text-sm leading-5 text-slate-500">
            Tell us about your experience so our team can verify your mentor
            profile.
          </p>
        </header>

        <form
          noValidate
          onSubmit={handleSubmit}
          aria-busy={isSubmitting || undefined}
          className="flex flex-col gap-5 pt-6"
        >
          <Field id="githubUrl" label="GitHub Profile URL" error={errors.githubUrl}>
            <TextInput
              type="url"
              icon="/icons/github.svg"
              placeholder="https://github.com/your-name"
              autoComplete="url"
              required
              {...fieldProps("githubUrl")}
            />
          </Field>

          <Field
            id="yearsExperience"
            label="Years of Experience (optional)"
            error={errors.yearsExperience}
          >
            <TextInput
              icon="/icons/clock.svg"
              inputMode="numeric"
              placeholder="e.g. 5"
              maxLength={2}
              {...fieldProps("yearsExperience")}
            />
          </Field>

          <Field
            id="expertise"
            label="Expertise (optional)"
            hint={EXPERTISE_HINT}
            error={errors.expertise}
          >
            <textarea
              rows={3}
              placeholder={"React\nNode.js\nPostgreSQL"}
              className={textareaClass}
              {...fieldProps("expertise", EXPERTISE_HINT)}
            />
          </Field>

          <Field id="bio" label="Bio (optional)" error={errors.bio}>
            <textarea
              rows={4}
              maxLength={1000}
              placeholder="Share your background and what you enjoy reviewing."
              className={textareaClass}
              {...fieldProps("bio")}
            />
          </Field>

          <Button
            type="submit"
            className="mt-1 gap-2 rounded-lg px-4 text-sm leading-5 font-medium"
            loading={isSubmitting}
            loadingContent="Submitting application..."
          >
            Submit Application
            <Icon src="/icons/arrow-right-long.svg" />
          </Button>
        </form>

        <aside className="mt-6 flex items-start gap-3 rounded-xl border border-brand/10 bg-brand/5 p-4">
          <Icon src="/icons/shield.svg" size={18} className="mt-0.5 text-brand" />
          <p className="text-sm leading-5 text-slate-600">
            An admin reviews every mentor application before you can start
            reviewing code.
          </p>
        </aside>
      </FadeIn>
    </div>
  );
}

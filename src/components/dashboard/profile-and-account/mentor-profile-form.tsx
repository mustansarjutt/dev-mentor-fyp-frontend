"use client";

import { useState, useTransition, type FormEvent } from "react";
import { TechStackSelect } from "@/components/auth/tech-stack-select";
import { buttonStyles } from "@/components/common/button";
import { describedBy, Field } from "@/components/field";
import { FormAlert } from "@/components/common/form-alert";
import { Icon } from "@/components/common/icon";
import { TextInput } from "@/components/inputs";
import { useForm } from "@/components/common/use-form";
import { CONNECTION_FAILURE } from "@/lib/action-result";
import type { MentorProfile } from "@/lib/api-types";
import { saveMentorProfile } from "@/lib/profile-actions";
import {
  EXPERIENCE_MAX_YEARS,
  EXPERTISE_MAX_ITEMS,
  EXPERTISE_MAX_LENGTH,
  PROFILE_BIO_MAX_LENGTH,
  toGithubProfileUrl,
} from "@/lib/validation";
import { SectionCard, SectionHeader } from "../common/section-card";

function toValues(profile: MentorProfile) {
  return {
    githubUrl: profile.githubUrl,
    yearsExperience: profile.yearsExperience?.toString() ?? "",
    expertise: profile.expertise,
    bio: profile.bio ?? "",
  };
}

type Values = ReturnType<typeof toValues>;
type Errors = Partial<Record<keyof Values, string>>;
const FIELDS = ["githubUrl", "yearsExperience", "expertise", "bio"] as const;
const GITHUB_HINT =
  "Changing your GitHub URL sends your mentor profile for approval again.";

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (!toGithubProfileUrl(values.githubUrl)) {
    errors.githubUrl =
      "Enter a GitHub profile URL, like https://github.com/yourusername";
  }
  const years = Number(values.yearsExperience);
  if (
    values.yearsExperience !== "" &&
    (!Number.isInteger(years) || years < 0 || years > EXPERIENCE_MAX_YEARS)
  ) {
    errors.yearsExperience = `Enter a whole number from 0 to ${EXPERIENCE_MAX_YEARS}`;
  }
  if (values.expertise.length > EXPERTISE_MAX_ITEMS) {
    errors.expertise = `Select up to ${EXPERTISE_MAX_ITEMS} technologies`;
  } else if (
    values.expertise.some((tech) => tech.length > EXPERTISE_MAX_LENGTH)
  ) {
    errors.expertise = `Technology names can be up to ${EXPERTISE_MAX_LENGTH} characters`;
  }
  if (values.bio.trim().length > PROFILE_BIO_MAX_LENGTH) {
    errors.bio = `Bio can be up to ${PROFILE_BIO_MAX_LENGTH} characters`;
  }
  return errors;
}

export function MentorProfileForm({ profile }: { profile: MentorProfile }) {
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(() => toValues(profile));
  const form = useForm(() => toValues(profile), validate, FIELDS);
  const { values, errors, formError } = form;
  const [success, setSuccess] = useState<string>();
  const isUnchanged = JSON.stringify(values) === JSON.stringify(saved);

  function setValue<K extends keyof Values>(key: K, value: Values[K]) {
    form.setValue(key, value);
    setSuccess(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const githubUrl = toGithubProfileUrl(values.githubUrl);
    if (!form.validateForm() || !githubUrl) return;

    form.clearErrors();
    setSuccess(undefined);
    startTransition(async () => {
      const result = await saveMentorProfile({
        githubUrl,
        yearsExperience:
          values.yearsExperience === "" ? null : Number(values.yearsExperience),
        expertise: values.expertise,
        bio: values.bio.trim() || null,
      }).catch(() => CONNECTION_FAILURE);

      if (!result.ok) {
        form.showFailure(result);
        return;
      }

      const updated = toValues(result.profile);
      setSaved(updated);
      form.resetForm(updated);
      setSuccess(
        updated.githubUrl !== saved.githubUrl
          ? "Mentor details saved. Your GitHub profile will be reviewed again."
          : "Your mentor details have been updated.",
      );
    });
  }

  return (
    <SectionCard aria-labelledby="mentor-title">
      <SectionHeader
        titleId="mentor-title"
        title="Mentor details"
        description="Keep your experience and mentoring background up to date."
      />
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 px-4 pb-6 sm:px-6"
      >
        <fieldset disabled={isPending} className="flex min-w-0 flex-col gap-5">
          <legend className="sr-only">Mentor details</legend>
          <Field
            id="githubUrl"
            label="GitHub profile URL"
            hint={GITHUB_HINT}
            error={errors.githubUrl}
          >
            <TextInput
              id="githubUrl"
              name="githubUrl"
              type="url"
              icon="/icons/link.svg"
              autoComplete="url"
              value={values.githubUrl}
              onChange={(event) => setValue("githubUrl", event.target.value)}
              aria-invalid={errors.githubUrl ? true : undefined}
              aria-describedby={describedBy("githubUrl", {
                hint: GITHUB_HINT,
                error: errors.githubUrl,
              })}
            />
          </Field>
          <Field
            id="yearsExperience"
            label="Years of experience (optional)"
            error={errors.yearsExperience}
          >
            <TextInput
              id="yearsExperience"
              name="yearsExperience"
              type="number"
              min={0}
              max={EXPERIENCE_MAX_YEARS}
              step={1}
              icon="/icons/calendar.svg"
              placeholder="Not specified"
              value={values.yearsExperience}
              onChange={(event) =>
                setValue("yearsExperience", event.target.value)
              }
              aria-invalid={errors.yearsExperience ? true : undefined}
              aria-describedby={describedBy("yearsExperience", {
                error: errors.yearsExperience,
              })}
            />
          </Field>
          <Field
            id="expertise"
            label="Expertise / tech stack (optional)"
            error={errors.expertise}
          >
            <TechStackSelect
              id="expertise"
              value={values.expertise}
              onChange={(expertise) => setValue("expertise", expertise)}
              describedBy={describedBy("expertise", {
                error: errors.expertise,
              })}
            />
          </Field>
          <Field id="bio" label="Bio (optional)" error={errors.bio}>
            <textarea
              id="bio"
              name="bio"
              rows={4}
              maxLength={PROFILE_BIO_MAX_LENGTH}
              value={values.bio}
              onChange={(event) => setValue("bio", event.target.value)}
              aria-invalid={errors.bio ? true : undefined}
              aria-describedby={describedBy("bio", { error: errors.bio })}
              className="w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm leading-5 text-slate-800 transition outline-hidden focus:border-brand focus:ring-3 focus:ring-brand/15"
            />
            <p
              aria-hidden
              className="mt-1.5 text-right text-xs text-slate-400 tabular-nums"
            >
              {values.bio.length} / {PROFILE_BIO_MAX_LENGTH}
            </p>
          </Field>
        </fieldset>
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
            "Save mentor details"
          )}
        </button>
      </form>
    </SectionCard>
  );
}

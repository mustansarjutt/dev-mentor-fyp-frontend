"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { describedBy, Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { Icon } from "@/components/ui/icon";
import { SelectInput } from "@/components/ui/select-input";
import { TextInput } from "@/components/ui/text-input";
import { CONNECTION_FAILURE } from "@/lib/action-result";
import {
  SIGNUP_COMPLETE_PATHS,
  useCompleteRegistration,
  useRegistrationGuard,
} from "@/lib/registration-flow";
import {
  BIO_MAX_LENGTH,
  EXPERTISE_MAX_ITEMS,
  toGithubProfileUrl,
} from "@/lib/validation";
import { submitMentorApplication } from "../actions";
import { RegistrationStepper } from "./registration-stepper";
import { TechStackSelect } from "./tech-stack-select";

const MAX_LISTED_YEARS = 30;
const EXPERIENCE_OPTIONS = Array.from(
  { length: MAX_LISTED_YEARS },
  (_, index) => {
    const years = index + 1;
    return {
      value: String(years),
      label:
        years === MAX_LISTED_YEARS
          ? `${years}+ years`
          : `${years} ${years === 1 ? "year" : "years"}`,
    };
  },
);

type MentorValues = {
  githubUrl: string;
  yearsExperience: string;
  expertise: string[];
  bio: string;
};

type MentorErrors = Partial<Record<keyof MentorValues, string>>;

const FIELDS = [
  "githubUrl",
  "yearsExperience",
  "expertise",
  "bio",
] as const satisfies ReadonlyArray<keyof MentorValues>;

function validate(values: MentorValues): MentorErrors {
  const errors: MentorErrors = {};

  if (!values.githubUrl.trim())
    errors.githubUrl = "Add your GitHub profile link";
  else if (!toGithubProfileUrl(values.githubUrl))
    errors.githubUrl =
      "Enter a valid GitHub profile URL, like https://github.com/yourusername";

  if (!values.yearsExperience)
    errors.yearsExperience = "Select your years of experience";

  if (values.expertise.length === 0)
    errors.expertise = "Select at least one technology";
  else if (values.expertise.length > EXPERTISE_MAX_ITEMS)
    errors.expertise = `Select up to ${EXPERTISE_MAX_ITEMS} technologies`;

  if (!values.bio.trim()) errors.bio = "Add a short bio";

  return errors;
}

function focusFirstInvalid(errors: MentorErrors) {
  const firstInvalid = FIELDS.find((field) => errors[field]);
  if (firstInvalid) document.getElementById(firstInvalid)?.focus();
  return Boolean(firstInvalid);
}

type Alert = { message: string; showLogin?: boolean };

const GITHUB_URL_HINT =
  "Add your GitHub profile link to help us verify your identity and background.";
const EXPERTISE_HINT = "Select the technologies you are expert in.";
const BIO_HINT = "Share a short introduction about yourself.";

export function MentorDetailsForm() {
  useRegistrationGuard("mentor-details");
  const router = useRouter();
  const completeRegistration = useCompleteRegistration();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState<MentorValues>({
    githubUrl: "",
    yearsExperience: "",
    expertise: [],
    bio: "",
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<MentorErrors>({});
  const [alert, setAlert] = useState<Alert>();
  const errors = { ...serverErrors, ...(hasSubmitted ? validate(values) : {}) };

  function setValue<K extends keyof MentorValues>(
    key: K,
    value: MentorValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setServerErrors((current) => ({ ...current, [key]: undefined }));
  }

  function finish() {
    completeRegistration();
    startTransition(() => router.push(SIGNUP_COMPLETE_PATHS.mentor));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    const githubUrl = toGithubProfileUrl(values.githubUrl);
    if (focusFirstInvalid(validate(values)) || !githubUrl) return;

    setServerErrors({});
    setAlert(undefined);

    startTransition(async () => {
      const result = await submitMentorApplication({
        githubUrl,
        yearsExperience: Number(values.yearsExperience),
        expertise: values.expertise,
        bio: values.bio.trim(),
      }).catch(() => CONNECTION_FAILURE);

      if (result.ok || result.reason === "conflict") {
        finish();
        return;
      }

      setServerErrors(result.fieldErrors ?? {});
      if (result.fieldErrors) {
        focusFirstInvalid(result.fieldErrors);
      } else {
        setAlert({
          message: result.message,
          showLogin: result.reason === "unauthorized",
        });
      }
    });
  }

  return (
    <div className="flex flex-col font-jakarta">
      <RegistrationStepper current="mentor-details" className="pb-10" />

      <FadeIn className="flex flex-col">
        <header className="flex flex-col gap-1.5 pb-7">
          <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-[#112d4e]">
            Mentor Details
          </h1>
          <p className="text-sm leading-5 text-slate-500">
            This information will help our admin verify your mentor application.
          </p>
        </header>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-5"
        >
          <Field
            id="githubUrl"
            label="GitHub Profile URL"
            labelSize="md"
            hint={GITHUB_URL_HINT}
            error={errors.githubUrl}
          >
            <TextInput
              id="githubUrl"
              name="githubUrl"
              type="url"
              icon="/icons/link.svg"
              placeholder="https://github.com/yourusername"
              autoComplete="url"
              value={values.githubUrl}
              onChange={(event) => setValue("githubUrl", event.target.value)}
              aria-invalid={errors.githubUrl ? true : undefined}
              aria-describedby={describedBy("githubUrl", {
                hint: GITHUB_URL_HINT,
                error: errors.githubUrl,
              })}
              className="text-ellipsis"
            />
          </Field>

          <Field
            id="yearsExperience"
            label="Years of Experience"
            labelSize="md"
            error={errors.yearsExperience}
          >
            <SelectInput
              id="yearsExperience"
              name="yearsExperience"
              icon="/icons/calendar.svg"
              placeholder="Select your years of experience"
              options={EXPERIENCE_OPTIONS}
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
            label="Expertise / Tech Stack"
            labelSize="md"
            hint={EXPERTISE_HINT}
            error={errors.expertise}
          >
            <TechStackSelect
              id="expertise"
              value={values.expertise}
              onChange={(expertise) => setValue("expertise", expertise)}
              describedBy={describedBy("expertise", {
                hint: EXPERTISE_HINT,
                error: errors.expertise,
              })}
            />
          </Field>

          <Field
            id="bio"
            label="Short Bio"
            labelSize="md"
            hint={BIO_HINT}
            error={errors.bio}
            className="pb-3"
          >
            <div className="rounded-lg border border-slate-200 bg-white p-3 transition focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/15">
              <div className="flex items-start gap-2.5">
                <Icon src="/icons/document.svg" className="mt-1" />
                <textarea
                  id="bio"
                  name="bio"
                  maxLength={BIO_MAX_LENGTH}
                  placeholder="Tell us about your experience, expertise and background..."
                  value={values.bio}
                  onChange={(event) => setValue("bio", event.target.value)}
                  aria-invalid={errors.bio ? true : undefined}
                  aria-describedby={describedBy("bio", {
                    hint: BIO_HINT,
                    error: errors.bio,
                  })}
                  className="h-15 min-w-0 flex-1 resize-none bg-transparent text-sm leading-5 text-slate-800 outline-hidden placeholder:text-slate-400"
                />
              </div>
              <p
                aria-hidden
                className="pt-2 text-right text-[11px] leading-[16.5px] font-medium text-slate-400 tabular-nums"
              >
                {values.bio.length} / {BIO_MAX_LENGTH}
              </p>
            </div>
          </Field>

          <FormAlert>
            {alert ? (
              <>
                {alert.message}
                {alert.showLogin ? (
                  <>
                    {" "}
                    <Link
                      href="/login"
                      className="font-semibold text-brand hover:underline"
                    >
                      Log in
                    </Link>
                  </>
                ) : null}
              </>
            ) : null}
          </FormAlert>

          <Button
            type="submit"
            variant="deep"
            loading={isPending}
            className="gap-2 rounded-lg px-6 text-base leading-6 font-semibold"
          >
            Submit Application
            <Icon src="/icons/arrow-right-long.svg" />
          </Button>
        </form>
      </FadeIn>
    </div>
  );
}

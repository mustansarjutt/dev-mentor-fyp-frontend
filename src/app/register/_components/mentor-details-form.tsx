"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { describedBy, Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { SelectInput } from "@/components/ui/select-input";
import { TextInput } from "@/components/ui/text-input";
import { SIGNUP_COMPLETE_PATH, useRegistrationGuard } from "@/lib/registration-flow";
import { RegistrationStepper } from "./registration-stepper";
import { TechStackSelect } from "./tech-stack-select";

const EXPERIENCE_OPTIONS = [
  { value: "1-2", label: "1–2 years" },
  { value: "3-5", label: "3–5 years" },
  { value: "6-9", label: "6–9 years" },
  { value: "10+", label: "10+ years" },
];

const BIO_MAX_LENGTH = 300;

type MentorValues = {
  profileUrl: string;
  experience: string;
  techStack: string[];
  bio: string;
};

type MentorErrors = Partial<Record<keyof MentorValues, string>>;

// Also the element ids, in tab order, so the first invalid one can be focused.
const FIELDS = ["profileUrl", "experience", "techStack", "bio"] as const satisfies ReadonlyArray<
  keyof MentorValues
>;

/** Accepts github.com / linkedin.com links, with or without the protocol. */
function isProfileUrl(value: string) {
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return /(^|\.)(github|linkedin)\.com$/i.test(url.hostname);
  } catch {
    return false;
  }
}

function validate(values: MentorValues): MentorErrors {
  const errors: MentorErrors = {};
  const profileUrl = values.profileUrl.trim();

  if (!profileUrl) errors.profileUrl = "Add your GitHub or LinkedIn profile link";
  else if (!isProfileUrl(profileUrl))
    errors.profileUrl = "Enter a valid GitHub or LinkedIn profile URL";

  if (!values.experience) errors.experience = "Select your experience range";
  if (values.techStack.length === 0) errors.techStack = "Select at least one technology";
  if (!values.bio.trim()) errors.bio = "Add a short bio";

  return errors;
}

const PROFILE_URL_HINT =
  "Add your GitHub or LinkedIn profile link to help us verify your identity and background.";
const TECH_STACK_HINT = "Select the technologies you are expert in.";
const BIO_HINT = "Share a short introduction about yourself.";

export function MentorDetailsForm() {
  useRegistrationGuard("mentor-details");
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [values, setValues] = useState<MentorValues>({
    profileUrl: "",
    experience: "",
    techStack: [],
    bio: "",
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const errors = hasSubmitted ? validate(values) : {};

  function setValue<K extends keyof MentorValues>(key: K, value: MentorValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    const submitErrors = validate(values);
    const firstInvalid = FIELDS.find((field) => submitErrors[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    // TODO: submit the application to the API once it exists.
    startTransition(() => router.push(SIGNUP_COMPLETE_PATH));
  }

  return (
    <div className="flex flex-col font-jakarta">
      <RegistrationStepper current="mentor-details" className="pb-10" />

      <FadeIn className="flex flex-col">
        <header className="flex flex-col gap-1.5 pb-7">
          <h1 className="text-3xl leading-9 font-extrabold tracking-[-0.025em] text-[#112d4e]">
            Mentor Details
          </h1>
          <p className="text-sm leading-5 text-slate-500">
            This information will help our admin verify your mentor application.
          </p>
        </header>

        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Field
            id="profileUrl"
            label="GitHub / LinkedIn URL"
            labelSize="md"
            hint={PROFILE_URL_HINT}
            error={errors.profileUrl}
          >
            <TextInput
              id="profileUrl"
              name="profileUrl"
              type="url"
              icon="/icons/link.svg"
              placeholder="https://github.com/yourusername or https://linkedin.com/in/yourname"
              autoComplete="url"
              value={values.profileUrl}
              onChange={(event) => setValue("profileUrl", event.target.value)}
              aria-invalid={errors.profileUrl ? true : undefined}
              aria-describedby={describedBy("profileUrl", {
                hint: PROFILE_URL_HINT,
                error: errors.profileUrl,
              })}
              className="text-ellipsis"
            />
          </Field>

          <Field
            id="experience"
            label="Years of Experience"
            labelSize="md"
            error={errors.experience}
          >
            <SelectInput
              id="experience"
              name="experience"
              icon="/icons/calendar.svg"
              placeholder="Select your experience range"
              options={EXPERIENCE_OPTIONS}
              value={values.experience}
              onChange={(event) => setValue("experience", event.target.value)}
              aria-invalid={errors.experience ? true : undefined}
              aria-describedby={describedBy("experience", { error: errors.experience })}
            />
          </Field>

          <Field
            id="techStack"
            label="Expertise / Tech Stack"
            labelSize="md"
            hint={TECH_STACK_HINT}
            error={errors.techStack}
          >
            <TechStackSelect
              id="techStack"
              value={values.techStack}
              onChange={(techStack) => setValue("techStack", techStack)}
              describedBy={describedBy("techStack", {
                hint: TECH_STACK_HINT,
                error: errors.techStack,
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
                  aria-describedby={describedBy("bio", { hint: BIO_HINT, error: errors.bio })}
                  className="h-[60px] min-w-0 flex-1 resize-none bg-transparent text-sm leading-5 text-slate-800 outline-hidden placeholder:text-slate-400"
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

          <Button
            type="submit"
            variant="deep"
            loading={isNavigating}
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

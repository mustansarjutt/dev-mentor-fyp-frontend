"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Flash } from "@/components/dashboard/dashboard-ui";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { GH_CONTROL, TextInput } from "@/components/ui/inputs";
import { DIALOG_CLASS, DIALOG_CLOSE_BUTTON } from "@/constants/dashboard";
import { submitMentorApplication, updateProfile } from "@/lib/api/users";
import { cn } from "@/lib/cn";
import { validate } from "@/lib/validation/update-profile";
import type { MentorApplicationPayload, UpdateProfilePayload } from "@/types/api";
import type {
  ProfileDialogProps,
  ProfileDraft,
  ProfileField,
} from "@/types/profile";
import type { User } from "@/types/user";

function createDraft(user: User, application: boolean): ProfileDraft {
  const mentor = application ? null : user.mentorProfile;

  return {
    firstName: user.firstName,
    lastName: user.lastName,
    githubUrl: mentor?.githubUrl ?? "",
    yearsExperience: mentor?.yearsExperience?.toString() ?? "",
    expertise: mentor?.expertise.join("\n") ?? "",
    bio: mentor?.bio ?? "",
  };
}

function normalizeDraft(draft: ProfileDraft) {
  const years = draft.yearsExperience.trim();

  return {
    firstName: draft.firstName.trim(),
    lastName: draft.lastName.trim(),
    githubUrl: draft.githubUrl.trim(),
    yearsExperience: years ? (/^\d+$/.test(years) ? Number(years) : NaN) : null,
    expertise: draft.expertise.split("\n").map((skill) => skill.trim()).filter(Boolean),
    bio: draft.bio.trim() || null,
  };
}

function getChanges(
  current: ReturnType<typeof normalizeDraft>,
  initial: ProfileDraft,
  showMentorFields: boolean,
) {
  const previous = normalizeDraft(initial);
  const changes: UpdateProfilePayload = {};

  if (current.firstName !== previous.firstName) changes.firstName = current.firstName;
  if (current.lastName !== previous.lastName) changes.lastName = current.lastName;

  if (showMentorFields) {
    if (current.githubUrl !== previous.githubUrl) changes.githubUrl = current.githubUrl;
    if (current.yearsExperience !== previous.yearsExperience) {
      changes.yearsExperience = current.yearsExperience;
    }
    if (current.expertise.join("\n") !== previous.expertise.join("\n")) {
      changes.expertise = current.expertise;
    }
    if (current.bio !== previous.bio) changes.bio = current.bio;
  }

  return changes;
}

const textareaClass = `${GH_CONTROL} min-h-20 resize-y px-3 py-2 leading-5`;

export function EditProfileDialog(props: ProfileDialogProps) {
  return <ProfileDialog {...props} application={false} />;
}

export function MentorApplicationDialog(props: ProfileDialogProps) {
  return <ProfileDialog {...props} application />;
}

function ProfileDialog({ onClose, onUpdated, application }: ProfileDialogProps & { application: boolean }) {
  const { user, onUnauthorized } = useDashboard();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);
  const [initial] = useState(() => createDraft(user, application));
  const [showMentorFields] = useState(
    application || (user.role === "SENIOR_MENTOR" && Boolean(user.mentorProfile)),
  );
  const [draft, setDraft] = useState(initial);
  const [showErrors, setShowErrors] = useState(false);
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, startTransition] = useTransition();
  const values = normalizeDraft(draft);
  const changes = getChanges(values, initial, showMentorFields);
  const hasChanges = Object.keys(changes).length > 0;
  const applicationPayload: MentorApplicationPayload = {
    githubUrl: values.githubUrl,
    yearsExperience: values.yearsExperience ?? undefined,
    expertise: values.expertise.length ? values.expertise : undefined,
    bio: values.bio ?? undefined,
  };
  const errors = validate(application ? applicationPayload : changes);
  const reviewHint = !application && changes.githubUrl !== undefined && !errors.githubUrl
    ? "Changing your GitHub URL sends your mentor profile back for review."
    : undefined;
  const expertiseHint = "Enter one skill per line.";

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function close() {
    if (submitting.current || isSubmitting) return;
    dialogRef.current?.close();
    onClose();
  }

  function fieldError(field: ProfileField) {
    return showErrors ? errors[field] : undefined;
  }

  function fieldProps(field: ProfileField, hint?: string) {
    const fieldId = `${id}-${field}`;
    const error = fieldError(field);
    const describedBy = [hint && `${fieldId}-hint`, error && `${fieldId}-error`].filter(Boolean).join(" ");

    return {
      id: fieldId,
      name: field,
      value: draft[field],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = event.target.value;
        setDraft((current) => ({ ...current, [field]: value }));
      },
      "aria-invalid": error ? true : undefined,
      "aria-describedby": describedBy || undefined,
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || isSubmitting || (!application && !hasChanges)) return;

    setFormError(undefined);
    setShowErrors(true);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      const field = event.currentTarget.elements.namedItem(firstInvalid);
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    submitting.current = true;
    startTransition(async () => {
      try {
        const result = application
          ? await submitMentorApplication(applicationPayload)
          : await updateProfile(changes);

        if (result.success) {
          dialogRef.current?.close();
          onUpdated(result.user);
          toast.success(result.message);
        } else if (result.status === 401) {
          dialogRef.current?.close();
          onUnauthorized();
        } else {
          setFormError(result.message);
        }
      } finally {
        submitting.current = false;
      }
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      className={cn("profile-dialog max-w-lg", DIALOG_CLASS)}
    >
      <div className="flex items-center justify-between gap-3 border-b border-gh-border pb-4">
        <h2 id={`${id}-title`} className="text-lg font-semibold text-gh-fg">
          {application ? "Apply as a mentor" : "Edit profile"}
        </h2>
        <button
          type="button"
          aria-label="Close dialog"
          onClick={close}
          disabled={isSubmitting}
          className={DIALOG_CLOSE_BUTTON}
        >
          <Icon src="/icons/close.svg" size={18} />
        </button>
      </div>

      <form noValidate onSubmit={handleSubmit} aria-busy={isSubmitting || undefined} className="mt-5 space-y-5">
        <fieldset disabled={isSubmitting} className="space-y-4">
          {application ? null : (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id={`${id}-firstName`} label="First name" error={fieldError("firstName")}>
                <TextInput icon="/icons/user.svg" autoComplete="given-name" maxLength={50} required {...fieldProps("firstName")} />
              </Field>
              <Field id={`${id}-lastName`} label="Last name" error={fieldError("lastName")}>
                <TextInput icon="/icons/user.svg" autoComplete="family-name" maxLength={50} required {...fieldProps("lastName")} />
              </Field>
            </div>
          )}

          {showMentorFields ? (
            <>
              <Field id={`${id}-githubUrl`} label="GitHub profile URL" hint={reviewHint} error={fieldError("githubUrl")}>
                <TextInput
                  icon="/icons/github.svg"
                  type="url"
                  placeholder="https://github.com/your-name"
                  required
                  {...fieldProps("githubUrl", reviewHint)}
                />
              </Field>
              <Field id={`${id}-yearsExperience`} label="Years of experience (optional)" error={fieldError("yearsExperience")}>
                <TextInput icon="/icons/clock.svg" inputMode="numeric" {...fieldProps("yearsExperience")} />
              </Field>
              <Field id={`${id}-expertise`} label="Expertise (optional)" hint={expertiseHint} error={fieldError("expertise")}>
                <textarea rows={3} className={textareaClass} {...fieldProps("expertise", expertiseHint)} />
              </Field>
              <Field id={`${id}-bio`} label="Bio (optional)" error={fieldError("bio")}>
                <textarea rows={3} maxLength={1000} className={textareaClass} {...fieldProps("bio")} />
              </Field>
            </>
          ) : null}
        </fieldset>

        {formError ? (
          <Flash tone="danger" icon="/icons/alert-circle.svg" role="alert">
            {formError}
          </Flash>
        ) : null}

        <div className="grid grid-cols-2 gap-2 border-t border-gh-border pt-4 sm:flex sm:justify-end">
          <Button variant="outline" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!application && !hasChanges}
            loading={isSubmitting}
            loadingContent={application ? "Submitting..." : "Saving..."}
          >
            {application ? "Submit application" : "Save changes"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

"use client";

import Image from "next/image";
import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { USER_ROLE_LABELS } from "@/constants/profile";
import { removeAvatar, updateAvatar } from "@/lib/api/users";
import type { ProfileDetail } from "@/types/profile";
import type { MentorProfile, User } from "@/types/user";
import { EditProfileDialog, MentorApplicationDialog } from "./profile-dialogs";

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

const REVIEW_STATUS = {
  PENDING: { label: "Pending review", className: "bg-sky-50 text-brand-strong" },
  APPROVED: { label: "Approved", className: "bg-emerald-50 text-emerald-800" },
  REJECTED: { label: "Rejected", className: "bg-rose-50 text-rose-800" },
};

export function ProfileCard() {
  const { user, onUserUpdated, onUnauthorized } = useDashboard();
  const fileInput = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [dialog, setDialog] = useState<"edit" | "application">();
  const [avatarAction, setAvatarAction] = useState<"upload" | "remove">();
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const uploadLabel = user.avatarUrl ? "Change photo" : "Add photo";
  const fullName = `${user.firstName} ${user.lastName}`.trim();
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  const memberSince = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(user.createdAt));

  const details = [
    { label: "First name", value: user.firstName, icon: "/icons/user.svg" },
    { label: "Last name", value: user.lastName, icon: "/icons/user.svg" },
    { label: "Email address", value: user.email, icon: "/icons/mail-outline.svg" },
    { label: "Member since", value: memberSince, icon: "/icons/calendar.svg" },
  ];

  async function saveAvatar(file?: File) {
    if (avatarAction || dialog) return;

    setAvatarAction(file ? "upload" : "remove");
    try {
      const result = await (file ? updateAvatar(file) : removeAvatar());
      if (result.success) {
        setFailedAvatar(undefined);
        onUserUpdated(result.user);
        toast.success(result.message);
      } else if (result.status === 401) {
        onUnauthorized();
      } else {
        toast.error(result.message);
      }
    } finally {
      setAvatarAction(undefined);
    }
  }

  function handleAvatarInput(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    if (!AVATAR_TYPES.includes(file.type) || file.size > AVATAR_MAX_BYTES) {
      toast.error("Choose a JPEG, PNG or WebP image up to 5 MiB.");
      return;
    }

    void saveAvatar(file);
  }

  function closeDialog() {
    setDialog(undefined);
  }

  function handleProfileUpdated(updatedUser: User) {
    if (dialog === "application") heading.current?.focus();
    closeDialog();
    onUserUpdated(updatedUser);
  }

  return (
    <section
      aria-labelledby="profile-heading"
      className="overflow-hidden rounded-3xl border border-slate-200 bg-card shadow-[0_8px_32px_-16px_rgb(17_45_78/0.15)]"
    >
      <div className="relative h-24 bg-[linear-gradient(110deg,#0c1446,#2b5c92,#82aad1)] sm:h-32 dark:bg-[linear-gradient(110deg,#050920,#12264f,#2a4f80)]">
        <button
          type="button"
          aria-label="Edit profile"
          aria-haspopup="dialog"
          title="Edit profile"
          disabled={Boolean(avatarAction)}
          onClick={() => setDialog("edit")}
          className="absolute top-4 right-4 inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/30 bg-white/90 text-brand-strong shadow-sm transition outline-hidden enabled:hover:bg-white focus-visible:ring-4 focus-visible:ring-white/60 disabled:opacity-60 sm:right-6 dark:border-white/15 dark:bg-white/10 dark:text-white dark:enabled:hover:bg-white/20"
        >
          <Icon src="/icons/pencil.svg" size={20} />
        </button>
      </div>
      <div className="px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="-mt-10 flex flex-col items-start gap-4 sm:-mt-12 sm:flex-row sm:items-end sm:gap-5">
          <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-sky-50 text-3xl font-bold text-brand-strong shadow-sm sm:size-28 sm:text-4xl">
            {user.avatarUrl && user.avatarUrl !== failedAvatar ? (
              <Image
                src={user.avatarUrl}
                alt={fullName}
                fill
                sizes="112px"
                unoptimized
                className="object-cover"
                onError={() => setFailedAvatar(user.avatarUrl ?? undefined)}
              />
            ) : (
              <span aria-label={fullName}>{initials}</span>
            )}
          </div>
          <div className="min-w-0 flex-1 sm:pb-1">
            <h2 ref={heading} id="profile-heading" tabIndex={-1} className="wrap-break-word font-jakarta text-2xl font-bold tracking-tight text-ink">
              {fullName}
            </h2>
            <p className="mt-1.5 break-all text-sm text-slate-500">{user.email}</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3.5 py-2 text-xs font-semibold text-brand-strong sm:mb-1">
            <Icon src={user.role === "SENIOR_MENTOR" ? "/icons/shield.svg" : "/icons/code.svg"} />
            {USER_ROLE_LABELS[user.role]}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            ref={fileInput}
            type="file"
            accept={AVATAR_TYPES.join(",")}
            hidden
            onChange={handleAvatarInput}
          />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={Boolean(avatarAction)}
            aria-busy={avatarAction === "upload" || undefined}
            className={buttonStyles()}
          >
            {avatarAction === "upload" ? "Uploading photo…" : uploadLabel}
          </button>
          {user.avatarUrl ? (
            <button
              type="button"
              onClick={() => void saveAvatar()}
              disabled={Boolean(avatarAction)}
              aria-busy={avatarAction === "remove" || undefined}
              className={buttonStyles()}
            >
              {avatarAction === "remove" ? "Removing photo…" : "Remove photo"}
            </button>
          ) : null}
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6">
          <h3 className="font-jakarta text-base font-bold text-ink">Personal information</h3>
          <ProfileDetails details={details} />
        </div>

        {user.role === "SENIOR_MENTOR" && user.mentorProfile ? (
          <MentorDetails profile={user.mentorProfile} />
        ) : null}
        {user.role === "SENIOR_MENTOR" && user.mentorProfile === null ? (
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h3 className="font-jakarta text-base font-bold text-ink">Mentor profile</h3>
            <p className="mt-2 text-sm text-slate-500">Submit your profile for review to get started as a mentor.</p>
            <Button
              aria-haspopup="dialog"
              disabled={Boolean(avatarAction)}
              onClick={() => setDialog("application")}
              className="mt-4 h-11 rounded-xl px-5 text-sm font-semibold sm:w-fit"
            >
              Apply as a mentor
            </Button>
          </div>
        ) : null}
      </div>

      {dialog === "edit" ? (
        <EditProfileDialog
          onClose={closeDialog}
          onUpdated={handleProfileUpdated}
        />
      ) : null}
      {dialog === "application" ? (
        <MentorApplicationDialog
          onClose={closeDialog}
          onUpdated={handleProfileUpdated}
        />
      ) : null}
    </section>
  );
}

function ProfileDetails({ details }: { details: ProfileDetail[] }) {
  return (
    <dl className="mt-5 grid gap-6 sm:grid-cols-2 sm:gap-x-10">
      {details.map((detail) => (
        <div key={detail.label} className="min-w-0">
          <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Icon src={detail.icon} />
            {detail.label}
          </dt>
          <dd className="mt-2 wrap-break-word whitespace-pre-wrap text-sm font-medium text-slate-800">{detail.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function MentorDetails({ profile }: { profile: MentorProfile }) {
  const status = REVIEW_STATUS[profile.approvalStatus];
  const details = [
    {
      label: "GitHub profile",
      value: (
        <a href={profile.githubUrl} className="text-brand-strong underline underline-offset-2">
          {profile.githubUrl}
        </a>
      ),
      icon: "/icons/github.svg",
    },
    { label: "Years of experience", value: profile.yearsExperience ?? "Not provided", icon: "/icons/clock.svg" },
    { label: "Expertise", value: profile.expertise.join(", ") || "Not provided", icon: "/icons/code.svg" },
    { label: "Bio", value: profile.bio || "Not provided", icon: "/icons/document.svg" },
  ];

  return (
    <div className="mt-8 border-t border-slate-100 pt-6">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-jakarta text-base font-bold text-ink">Mentor profile</h3>
        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}>{status.label}</span>
      </div>
      {profile.approvalStatus === "REJECTED" && profile.rejectionReason ? (
        <p className="mt-3 wrap-break-word text-sm text-rose-700">{profile.rejectionReason}</p>
      ) : null}
      <ProfileDetails details={details} />
    </div>
  );
}

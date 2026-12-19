"use client";

import Image from "next/image";
import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { useDashboard } from "@/components/dashboard/dashboard-shell";
import { Flash } from "@/components/dashboard/dashboard-ui";
import { Button, buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { GH_LABEL, GH_TONES } from "@/constants/common";
import { USER_ROLE_LABELS } from "@/constants/profile";
import { cn } from "@/lib/cn";
import { removeAvatar, updateAvatar } from "@/lib/api/users";
import type { ProfileDetail } from "@/types/profile";
import type { MentorProfile, User } from "@/types/user";
import { EditProfileDialog, MentorApplicationDialog } from "./profile-dialogs";

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

const REVIEW_STATUS = {
  PENDING: { label: "Pending review", className: GH_TONES.attention },
  APPROVED: { label: "Approved", className: GH_TONES.success },
  REJECTED: { label: "Rejected", className: GH_TONES.danger },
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
      className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[256px_minmax(0,1fr)] lg:gap-8"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-4 md:block">
          <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gh-border bg-gh-subtle text-2xl font-semibold text-gh-muted md:aspect-square md:size-auto md:w-full md:text-6xl">
            {user.avatarUrl && user.avatarUrl !== failedAvatar ? (
              <Image
                src={user.avatarUrl}
                alt={fullName}
                fill
                sizes="(min-width: 64rem) 256px, (min-width: 48rem) 220px, 80px"
                unoptimized
                className="object-cover"
                onError={() => setFailedAvatar(user.avatarUrl ?? undefined)}
              />
            ) : (
              <span aria-label={fullName}>{initials}</span>
            )}
          </div>
          <div className="min-w-0 md:mt-4">
            <h2
              ref={heading}
              id="profile-heading"
              tabIndex={-1}
              className="text-2xl leading-tight font-semibold wrap-break-word text-gh-fg"
            >
              {fullName}
            </h2>
            <p className="mt-0.5 text-base break-all text-gh-muted md:text-lg md:font-light">
              {user.email}
            </p>
          </div>
        </div>

        <span className={cn(GH_LABEL, GH_TONES.accent, "mt-4")}>
          <Icon
            src={user.role === "SENIOR_MENTOR" ? "/icons/shield.svg" : "/icons/code.svg"}
            size={14}
          />
          {USER_ROLE_LABELS[user.role]}
        </span>

        <Button
          variant="outline"
          aria-haspopup="dialog"
          disabled={Boolean(avatarAction)}
          onClick={() => setDialog("edit")}
          className="mt-4 w-full"
        >
          <Icon src="/icons/pencil.svg" />
          Edit profile
        </Button>

        <div className="mt-2 flex gap-2">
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
            className={buttonStyles({ size: "sm", className: "flex-1" })}
          >
            {avatarAction === "upload" ? "Uploading photo…" : uploadLabel}
          </button>
          {user.avatarUrl ? (
            <button
              type="button"
              onClick={() => void saveAvatar()}
              disabled={Boolean(avatarAction)}
              aria-busy={avatarAction === "remove" || undefined}
              className={buttonStyles({ size: "sm", className: "flex-1" })}
            >
              {avatarAction === "remove" ? "Removing photo…" : "Remove photo"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="min-w-0 space-y-6">
        <ProfileBox title="Personal information">
          <ProfileDetails details={details} />
        </ProfileBox>

        {user.role === "SENIOR_MENTOR" && user.mentorProfile ? (
          <MentorDetails profile={user.mentorProfile} />
        ) : null}
        {user.role === "SENIOR_MENTOR" && user.mentorProfile === null ? (
          <ProfileBox title="Mentor profile">
            <div className="p-4">
              <p className="text-sm text-gh-muted">
                Submit your profile for review to get started as a mentor.
              </p>
              <Button
                aria-haspopup="dialog"
                disabled={Boolean(avatarAction)}
                onClick={() => setDialog("application")}
                className="mt-4"
              >
                Apply as a mentor
              </Button>
            </div>
          </ProfileBox>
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

function ProfileBox({
  title,
  label,
  children,
}: {
  title: string;
  label?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-gh-border">
      <header className="flex flex-wrap items-center gap-2 border-b border-gh-border bg-gh-subtle px-4 py-3">
        <h3 className="text-sm font-semibold text-gh-fg">{title}</h3>
        {label}
      </header>
      {children}
    </section>
  );
}

function ProfileDetails({ details }: { details: ProfileDetail[] }) {
  return (
    <dl className="divide-y divide-gh-border">
      {details.map((detail) => (
        <div
          key={detail.label}
          className="grid gap-1 px-4 py-3 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4"
        >
          <dt className="flex items-center gap-2 text-sm text-gh-muted">
            <Icon src={detail.icon} />
            {detail.label}
          </dt>
          <dd className="text-sm wrap-break-word whitespace-pre-wrap text-gh-fg">
            {detail.value}
          </dd>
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
        <a href={profile.githubUrl} className="text-gh-accent hover:underline">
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
    <ProfileBox
      title="Mentor profile"
      label={<span className={cn(GH_LABEL, status.className)}>{status.label}</span>}
    >
      {profile.approvalStatus === "REJECTED" && profile.rejectionReason ? (
        <Flash tone="danger" icon="/icons/alert-circle.svg" className="m-4 mb-1">
          {profile.rejectionReason}
        </Flash>
      ) : null}
      <ProfileDetails details={details} />
    </ProfileBox>
  );
}

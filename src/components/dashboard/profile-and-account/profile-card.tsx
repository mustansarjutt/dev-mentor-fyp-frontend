import Link from "next/link";
import { buttonStyles } from "@/components/common/button";
import { Icon } from "@/components/common/icon";
import type { MentorApprovalStatus } from "@/lib/api-types";
import { cn } from "@/lib/cn";
import { toGithubProfileUrl } from "@/lib/validation";
import type { Viewer } from "@/lib/viewer";
import { Avatar } from "./avatar";

const MENTOR_STATES = {
  APPROVED: {
    icon: "/icons/shield.svg",
    badgeStyles: "border-emerald-200/30 bg-emerald-200/15 text-emerald-200",
    message:
      "Your mentor profile is verified. Thank you for sharing your experience with the community.",
  },
  PENDING: {
    icon: "/icons/clock.svg",
    badgeStyles: "border-amber-200/30 bg-amber-200/15 text-amber-100",
    message:
      "Your mentor application is under review. We’ll email you once an admin has reviewed your profile.",
  },
  REJECTED: {
    icon: "/icons/alert-circle.svg",
    badgeStyles: "border-rose-200/30 bg-rose-200/15 text-rose-100",
    message:
      "Your mentor application was not approved. You can review your mentor details in your account.",
  },
  INCOMPLETE: {
    icon: "/icons/document.svg",
    badgeStyles: "border-white/25 bg-white/10 text-white",
    message:
      "Your mentor application has not been submitted yet. Your mentor details need to be submitted and approved before you can mentor.",
  },
} satisfies Record<
  MentorApprovalStatus | "INCOMPLETE",
  { icon: string; badgeStyles: string; message: string }
>;

export function ProfileCard({ viewer }: { viewer: Viewer }) {
  const isMentor = viewer.role === "SENIOR_MENTOR";
  const profile = isMentor ? viewer.mentorProfile : null;
  const mentorState = isMentor
    ? MENTOR_STATES[profile?.approvalStatus ?? "INCOMPLETE"]
    : null;
  const bio = profile?.bio?.trim();
  const introduction = isMentor
    ? "Share your experience and help developers build their skills."
    : "Welcome to DevMentor. Build your skills and grow with guidance from experienced developers.";
  const yearsExperience = profile?.yearsExperience;
  const githubUrl = toGithubProfileUrl(profile?.githubUrl ?? "");
  const rejectionReason =
    profile?.approvalStatus === "REJECTED"
      ? profile.rejectionReason?.trim()
      : null;

  return (
    <section
      aria-labelledby="dashboard-profile-title"
      className="rounded-xl bg-brand-deep p-5 text-white shadow sm:p-6"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <Avatar
          initials={viewer.initials}
          photoUrl={viewer.avatarUrl}
          size="lg"
          className="ring-4 ring-white/15"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <h2
              id="dashboard-profile-title"
              className="font-jakarta text-2xl font-bold wrap-anywhere sm:text-3xl"
            >
              {viewer.fullName}
            </h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-sm font-medium text-white/85">
                {viewer.roleLabel}
              </p>
              {mentorState && viewer.badge ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
                    mentorState.badgeStyles,
                  )}
                >
                  <Icon src={mentorState.icon} size={14} />
                  {viewer.badge}
                </span>
              ) : null}
            </div>
          </div>
          <p className="text-sm leading-6 whitespace-pre-line text-white/85 wrap-anywhere">
            {bio || introduction}
          </p>
          {yearsExperience != null || githubUrl ? (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
              {yearsExperience != null ? (
                <p className="flex items-center gap-2">
                  <Icon src="/icons/calendar.svg" />
                  {yearsExperience} {yearsExperience === 1 ? "year" : "years"}{" "}
                  of experience
                </p>
              ) : null}
              {githubUrl ? (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm underline-offset-4 outline-hidden hover:underline focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <Icon src="/icons/github.svg" />
                  GitHub profile
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </div>
          ) : null}
          {profile && profile.expertise.length > 0 ? (
            <ul aria-label="Expertise" className="flex flex-wrap gap-2">
              {profile.expertise.map((technology) => (
                <li
                  key={technology}
                  className="max-w-full rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium wrap-anywhere"
                >
                  {technology}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <Link
          href="/dashboard/account"
          className={buttonStyles({
            className:
              "self-start hover:bg-slate-50 focus-visible:ring-white/40",
          })}
        >
          Edit profile
          <Icon src="/icons/arrow-right.svg" />
        </Link>
      </div>
      {mentorState ? (
        <div className="mt-5 flex items-start gap-2.5 border-t border-white/20 pt-4 text-sm leading-6 text-white/90">
          <Icon src={mentorState.icon} className="mt-1" />
          <div className="min-w-0 space-y-2 wrap-anywhere">
            <p>{mentorState.message}</p>
            {rejectionReason ? (
              <p className="whitespace-pre-line">
                <span className="font-semibold">Review feedback: </span>
                {rejectionReason}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}

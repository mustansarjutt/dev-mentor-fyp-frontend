import { MaskIcon } from "@/components/ui/mask-icon";
import type { ApplicationStatus as Status } from "../../_lib/viewer";
import { ProgressSteps, type Step } from "../ui/progress-steps";
import { StatusPill, type StatusTone } from "../ui/status-pill";

type StatusCopy = {
  chip: string;
  tone: StatusTone;
  title: string;
  steps: Step[] | null;
};

const COPY: Record<Status, StatusCopy> = {
  pending: {
    chip: "Under review",
    tone: "notice",
    title: "Your mentor application is being reviewed",
    steps: [
      { label: "Account Details", status: "complete" },
      { label: "Verify Email", status: "complete" },
      { label: "Mentor Details", status: "complete" },
      { label: "Admin Review", status: "current" },
    ],
  },
  "not-submitted": {
    chip: "Action needed",
    tone: "waiting",
    title: "Finish your mentor application",
    steps: [
      { label: "Account Details", status: "complete" },
      { label: "Verify Email", status: "complete" },
      { label: "Mentor Details", status: "current" },
      { label: "Admin Review", status: "upcoming" },
    ],
  },
  rejected: {
    chip: "Not approved",
    tone: "alert",
    title: "Your mentor application wasn't approved",
    steps: null,
  },
};

type ApplicationStatusProps = {
  status: Status;
  email: string;
  rejectionReason: string | null;
};

export function ApplicationStatus({
  status,
  email,
  rejectionReason,
}: ApplicationStatusProps) {
  const copy = COPY[status];

  return (
    <section
      aria-labelledby="application-status-title"
      className="flex flex-col gap-7 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-start gap-4.5">
        <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <MaskIcon src="/icons/shield.svg" className="size-6.5" />
        </span>
        <div className="flex min-w-0 flex-[1_1_18.75rem] flex-col items-start gap-2">
          <StatusPill tone={copy.tone}>{copy.chip}</StatusPill>
          <h2
            id="application-status-title"
            className="font-jakarta text-xl leading-tight font-extrabold tracking-tight text-navy sm:text-2xl"
          >
            {copy.title}
          </h2>
          <p className="max-w-160 text-[14.5px] leading-5.75 text-slate-500 text-pretty">
            {status === "pending" ? (
              <>
                Our admin team checks every mentor&apos;s GitHub and experience
                before they can review code. This usually takes 1–2 business
                days. We&apos;ll email{" "}
                <span className="font-semibold text-slate-700">{email}</span> when
                it&apos;s done.
              </>
            ) : status === "rejected" ? (
              (rejectionReason ??
              "An admin reviewed your application and couldn't verify it this time. You can still learn and ask questions in the community.")
            ) : (
              "Add your GitHub profile and experience so our admin team can verify you and open the review queue."
            )}
          </p>
        </div>
      </div>
      {copy.steps ? (
        <ProgressSteps label="Application progress" steps={copy.steps} className="w-full" />
      ) : null}
    </section>
  );
}

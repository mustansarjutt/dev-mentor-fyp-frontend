import type { ReactNode } from "react";
import { MaskIcon } from "@/components/ui/mask-icon";
import { plural } from "../../_lib/format";
import type { MentorDetails } from "../../_lib/viewer";
import { actionButtonStyles } from "../ui/action-button";
import { SectionCard, SectionHeader } from "../ui/section-card";
import { Tag } from "../ui/tag";

const NOT_PROVIDED = <span className="text-slate-400">Not provided</span>;

/** What the applicant submitted, straight from their mentor profile. */
export function ApplicationDetails({ mentor }: { mentor: MentorDetails | null }) {
  return (
    <SectionCard id="application" aria-labelledby="application-title">
      <SectionHeader
        titleId="application-title"
        title="Your application"
        description="What our admin team is reviewing."
        action={
          mentor ? (
            <button type="button" className={actionButtonStyles()}>
              Edit application
            </button>
          ) : null
        }
      />
      {mentor ? (
        <dl className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-x-5 gap-y-4 px-4 pb-6 text-sm leading-5.25 sm:px-6">
          <Row label="GitHub">
            <a
              href={mentor.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center gap-2 rounded-sm font-semibold break-all text-brand outline-hidden hover:text-brand-deep focus-visible:ring-2 focus-visible:ring-brand/30"
            >
              <MaskIcon src="/icons/github.svg" className="size-4" />
              {mentor.githubLabel}
            </a>
          </Row>
          <Row label="Experience">
            {mentor.yearsExperience
              ? plural(mentor.yearsExperience, "year")
              : NOT_PROVIDED}
          </Row>
          <Row label="Expertise">
            {mentor.expertise.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5">
                {mentor.expertise.map((tech) => (
                  <li key={tech}>
                    <Tag size="md">{tech}</Tag>
                  </li>
                ))}
              </ul>
            ) : (
              NOT_PROVIDED
            )}
          </Row>
          <Row label="Bio">
            {mentor.bio ? (
              <span className="text-slate-700 text-pretty">{mentor.bio}</span>
            ) : (
              NOT_PROVIDED
            )}
          </Row>
        </dl>
      ) : (
        <p className="px-4 pb-6 text-sm text-slate-500 sm:px-6">
          You haven&apos;t sent your mentor details yet.
        </p>
      )}
    </SectionCard>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="pt-0.5 text-xs font-semibold text-slate-500">{label}</dt>
      <dd className="min-w-0 text-slate-800">{children}</dd>
    </>
  );
}

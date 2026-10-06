import { MaskIcon } from "@/components/ui/mask-icon";
import { plural } from "../../_lib/format";
import { ROLE_LABELS, type Viewer } from "../../_lib/viewer";
import { actionButtonStyles } from "../ui/action-button";
import { Avatar } from "../ui/avatar";
import { SectionCard } from "../ui/section-card";
import { Tag } from "../ui/tag";

export function ProfileCard({ viewer }: { viewer: Viewer }) {
  const { mentor } = viewer;
  const isMentor = viewer.role === "mentor";
  const detail =
    isMentor && mentor?.yearsExperience
      ? `${plural(mentor.yearsExperience, "year")} experience`
      : `Joined ${viewer.joinedLabel}`;

  return (
    <SectionCard
      id="profile"
      aria-label="Your profile"
      className="gap-4.5 px-4 pt-5 pb-6 sm:px-6"
    >
      <div className="flex items-center gap-3.5">
        <Avatar initials={viewer.initials} size="xl" />
        <div className="flex min-w-0 flex-col items-start gap-1">
          <p className="font-jakarta text-[17px] leading-5.5 font-extrabold text-navy">
            {viewer.fullName}
          </p>
          <p className="text-[13px] text-slate-500">
            {ROLE_LABELS[viewer.role]} · {detail}
          </p>
          {isMentor ? (
            <Tag>
              <MaskIcon src="/icons/shield.svg" className="size-3" />
              Admin verified
            </Tag>
          ) : null}
        </div>
      </div>

      {mentor && mentor.expertise.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-slate-500">Expertise</p>
          <ul className="flex flex-wrap gap-1.5">
            {mentor.expertise.map((tech) => (
              <li key={tech}>
                <Tag size="md">{tech}</Tag>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {mentor ? (
        <a
          href={mentor.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 self-start rounded-sm text-[13.5px] font-semibold text-brand outline-hidden hover:text-brand-deep focus-visible:ring-2 focus-visible:ring-brand/30"
        >
          <MaskIcon src="/icons/github.svg" className="size-4" />
          {mentor.githubLabel}
        </a>
      ) : null}

      <button type="button" className={actionButtonStyles({ size: "lg" })}>
        Edit profile
      </button>
    </SectionCard>
  );
}

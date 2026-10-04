import { BlueprintGrid } from "@/components/brand/blueprint-grid";
import { Reveal } from "@/components/motion/reveal";
import { Icon } from "@/components/ui/icon";
import { MaskIcon } from "@/components/ui/mask-icon";
import { cn } from "@/lib/cn";
import type { Role } from "@/lib/registration-flow";
import { RolePathLink } from "./role-path-link";
import { SectionHeading } from "./section-heading";

type Path = {
  role: Role;
  icon: string;
  title: string;
  description: string;
  points: string[];
  cta: string;
};

const PATHS: Path[] = [
  {
    role: "junior",
    icon: "/icons/code.svg",
    title: "Junior Developer",
    description: "Get your code reviewed by AI and experienced developers.",
    points: [
      "Instant AI reviews that explain every suggestion",
      "Feedback from mentors who know your stack",
      "A clear next step after every review",
    ],
    cta: "Join as a developer",
  },
  {
    role: "mentor",
    icon: "/icons/shield.svg",
    title: "Senior Mentor",
    description: "Guide junior developers. Requires admin verification.",
    points: [
      "Review code in the technologies you know best",
      "Share your experience where it makes a difference",
      "Build a verified mentor profile",
    ],
    cta: "Apply as a mentor",
  },
];

export function PathsSection() {
  return (
    <section
      id="paths"
      className="scroll-mt-20 bg-white px-4 py-24 sm:px-6 lg:px-8 lg:py-28"
    >
      <SectionHeading
        eyebrow="Who it's for"
        title="Two paths, one community"
        description="Whether you're shipping your first project or you've been writing code for years, there's a place for you on DevMentor."
      />

      <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
        {PATHS.map((path, index) => (
          <Reveal key={path.role} delay={index * 0.12} className="h-full">
            <PathCard path={path} featured={path.role === "mentor"} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** The mentor card uses the dark brand treatment so the two paths read as distinct. */
function PathCard({ path, featured }: { path: Path; featured: boolean }) {
  return (
    <article
      className={cn(
        "relative isolate flex h-full flex-col overflow-hidden rounded-3xl p-8 transition duration-300 hover:-translate-y-1 sm:p-10",
        featured
          ? "bg-[linear-gradient(160deg,#0c1446,#2b5c92)] text-white shadow-[0_30px_60px_-30px_rgb(12_20_70/0.7)]"
          : "border-2 border-slate-200 bg-surface hover:border-brand/40 hover:shadow-[0_24px_48px_-28px_rgb(18_34_84/0.45)]",
      )}
    >
      {featured ? (
        <BlueprintGrid className="-top-56 -right-80 -z-10 rotate-90" />
      ) : null}

      <div className="flex items-center justify-between gap-4">
        <span
          className={cn(
            "flex size-13 items-center justify-center rounded-2xl",
            featured ? "bg-white/10" : "bg-brand/10",
          )}
        >
          <MaskIcon
            src={path.icon}
            className={cn("size-6", featured ? "text-white" : "text-brand")}
          />
        </span>
        {featured ? (
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-ice">
            Admin verified
          </span>
        ) : null}
      </div>

      <h3
        className={cn(
          "mt-6 text-2xl font-extrabold tracking-[-0.02em]",
          featured ? "text-white" : "text-navy",
        )}
      >
        {path.title}
      </h3>
      <p
        className={cn(
          "mt-2 text-base leading-7",
          featured ? "text-white/75" : "text-slate-500",
        )}
      >
        {path.description}
      </p>

      <ul className="mt-6 flex flex-1 flex-col gap-3.5">
        {path.points.map((point) => (
          <li
            key={point}
            className={cn(
              "flex items-start gap-3 text-sm leading-6",
              featured ? "text-white/90" : "text-slate-600",
            )}
          >
            <span
              className={cn(
                "mt-0.75 flex size-4.5 shrink-0 items-center justify-center rounded-full",
                featured ? "bg-white/20" : "bg-brand",
              )}
            >
              <Icon src="/icons/check-sm.svg" size={10} />
            </span>
            {point}
          </li>
        ))}
      </ul>

      <RolePathLink
        role={path.role}
        className={cn(
          "group mt-8 inline-flex h-13.5 items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold transition outline-hidden focus-visible:ring-4",
          featured
            ? "bg-white text-navy hover:bg-sky-50 focus-visible:ring-white/40"
            : "bg-brand text-white hover:brightness-110 focus-visible:ring-brand/25",
        )}
      >
        {path.cta}
        <MaskIcon
          src="/icons/arrow-right.svg"
          className="size-4 transition-transform group-hover:translate-x-1"
        />
      </RolePathLink>
    </article>
  );
}

import { Reveal } from "@/components/ui/motion";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { SectionHeading } from "./section-heading";
import { GH_BUTTON_STYLES } from "@/constants/common";
import { PATHS } from "@/constants/landing";
import type { Path } from "@/types/landing";

export function PathsSection() {
  return (
    <section
      id="paths"
      className="scroll-mt-20 border-y border-gh-border bg-gh-subtle px-4 py-24 sm:px-6 lg:px-8 lg:py-32"
    >
      <SectionHeading
        eyebrow="Who it's for"
        title="Two paths,"
        highlight="one community"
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

function PathCard({ path, featured }: { path: Path; featured: boolean }) {
  return (
    <div
      className={cn(
        "h-full rounded-2xl p-px transition duration-300 hover:-translate-y-1",
        featured
          ? "bg-linear-to-b from-gh-done via-gh-accent to-gh-border shadow-[0_30px_60px_-30px_rgb(130_80_223/0.5)]"
          : "bg-gh-border hover:shadow-[0_24px_48px_-28px_rgb(31_35_40/0.35)]",
      )}
    >
      <article className="flex h-full flex-col rounded-[15px] bg-gh-canvas p-8 sm:p-10">
        <div className="flex items-center justify-between gap-4">
          <span className="flex size-12 items-center justify-center rounded-xl border border-gh-border bg-gh-subtle">
            <Icon
              src={path.icon}
              size={22}
              className={featured ? "text-gh-done" : "text-gh-accent"}
            />
          </span>
          {featured ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gh-done/40 px-2.5 py-0.5 text-xs font-medium text-gh-done">
              <Icon src="/icons/shield.svg" size={12} />
              Admin verified
            </span>
          ) : null}
        </div>

        <h3 className="mt-6 text-2xl font-extrabold tracking-[-0.02em] text-gh-fg">
          {path.title}
        </h3>
        <p className="mt-2 text-base leading-7 text-gh-muted">
          {path.description}
        </p>

        <Link
          href={`/register?role=${path.role}`}
          className={cn(
            GH_BUTTON_STYLES[featured ? "primary" : "secondary"],
            "mt-8 w-full",
          )}
        >
          {path.cta}
          <Icon
            src="/icons/arrow-right.svg"
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>

        <ul className="mt-8 flex flex-1 flex-col gap-3.5 border-t border-gh-border pt-8">
          {path.points.map((point) => (
            <li
              key={point}
              className="flex items-start gap-3 text-sm leading-6 text-gh-fg"
            >
              <Icon
                src="/icons/check.svg"
                size={16}
                className="mt-1 text-gh-success"
              />
              {point}
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}

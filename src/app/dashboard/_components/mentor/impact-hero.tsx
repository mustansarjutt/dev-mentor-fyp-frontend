import { BlueprintGrid } from "@/components/brand/blueprint-grid";
import { MaskIcon } from "@/components/ui/mask-icon";
import { ACTIVITY_WEEK, MENTOR_IMPACT } from "../../_lib/sample-data";
import { StreakWeek } from "../ui/streak-week";

const tileStyles = "rounded-2xl border border-white/14 bg-white/8";

/** The mentor's reputation at a glance, on the brand gradient. */
export function ImpactHero() {
  return (
    <section
      aria-labelledby="impact-title"
      className="relative isolate flex flex-wrap items-center justify-between gap-x-8 gap-y-6 overflow-hidden rounded-3xl bg-[linear-gradient(160deg,#0c1446,#2b5c92)] p-5.5 text-white shadow-[0_30px_60px_-30px_rgb(12_20_70/0.7)] sm:p-8"
    >
      <BlueprintGrid className="-top-56 -right-80 -z-10 rotate-90" />

      <div className="flex min-w-0 flex-[1_1_18.75rem] flex-col items-start gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 py-1 pr-3 pl-2 text-xs font-semibold text-ice">
          <MaskIcon src="/icons/shield.svg" className="size-3.5" />
          Admin verified
        </span>
        <h2
          id="impact-title"
          className="font-jakarta text-[22px] leading-tight font-extrabold tracking-tight text-balance sm:text-[28px]"
        >
          {MENTOR_IMPACT.headline}
        </h2>
        <p className="max-w-110 text-[15px] leading-6 text-white/80 text-pretty">
          {MENTOR_IMPACT.detail}
        </p>
      </div>

      <div className="flex min-w-0 flex-[1_1_22.5rem] flex-col gap-3">
        <dl className="grid grid-cols-2 gap-3">
          {MENTOR_IMPACT.stats.map((stat) => (
            <div
              key={stat.label}
              className={`${tileStyles} flex flex-col gap-1 px-4 py-3.5`}
            >
              <dt className="order-2 text-[12.5px] text-white/75">{stat.label}</dt>
              <dd className="order-1 font-jakarta text-2xl leading-7.5 font-extrabold">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
        <div
          className={`${tileStyles} flex flex-wrap items-center gap-4 px-4 py-3`}
        >
          <p className="flex flex-col gap-0.5">
            <span className="font-jakarta text-lg font-extrabold">
              {MENTOR_IMPACT.streakDays}-day streak
            </span>
            <span className="text-[12.5px] text-white/75">
              Reviewed or answered every day
            </span>
          </p>
          <StreakWeek days={ACTIVITY_WEEK.mentor} tone="dark" className="min-w-40 flex-1" />
        </div>
      </div>
    </section>
  );
}

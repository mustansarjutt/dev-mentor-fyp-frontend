import { cn } from "@/lib/cn";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

const tones = {
  light: { on: "bg-brand", off: "bg-slate-200", day: "text-slate-400" },
  dark: { on: "bg-ice", off: "bg-white/20", day: "text-white/60" },
};

type StreakWeekProps = {
  /** One entry per weekday, Monday first. */
  days: boolean[];
  tone?: keyof typeof tones;
  className?: string;
};

/** This week's active days. The streak count beside it carries the meaning. */
export function StreakWeek({ days, tone = "light", className }: StreakWeekProps) {
  const colors = tones[tone];

  return (
    <span aria-hidden className={cn("flex gap-1.5", className)}>
      {days.map((isActive, index) => (
        <span key={index} className="flex flex-1 flex-col items-center gap-1">
          <span
            className={cn(
              "h-1.5 w-full rounded-[3px]",
              isActive ? colors.on : colors.off,
            )}
          />
          <span className={cn("text-[10px] font-semibold", colors.day)}>
            {WEEKDAYS[index]}
          </span>
        </span>
      ))}
    </span>
  );
}

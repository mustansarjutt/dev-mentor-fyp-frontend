import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

export type StepStatus = "complete" | "current" | "upcoming";

export type Step = {
  label: string;
  status: StepStatus;
};

const labelStyles: Record<StepStatus, string> = {
  complete: "font-semibold text-brand",
  current: "font-bold text-slate-500",
  upcoming: "font-medium text-slate-400",
};

// Matches the registration stepper: the line leading into the current step
// stops a little short of it.
const connectorFill: Record<StepStatus, string> = {
  complete: "w-full",
  current: "w-4/5",
  upcoming: "w-0",
};

type ProgressStepsProps = {
  label: string;
  steps: ReadonlyArray<Step>;
  className?: string;
};

export function ProgressSteps({ label, steps, className }: ProgressStepsProps) {
  return (
    <ol aria-label={label} className={cn("flex items-start", className)}>
      {steps.map((step, index) => (
        <li
          key={step.label}
          aria-current={step.status === "current" ? "step" : undefined}
          className={cn("flex items-start", index > 0 && "flex-1")}
        >
          {index > 0 ? (
            <div aria-hidden className="relative h-8 min-w-2 flex-1">
              <div className="absolute -inset-x-9 top-3.75 h-0.5 bg-slate-200">
                <div className={cn("h-full bg-brand", connectorFill[step.status])} />
              </div>
            </div>
          ) : null}
          <div className="flex flex-col items-center gap-2">
            <StepMarker status={step.status} number={index + 1} />
            <span
              className={cn(
                "text-center text-xs leading-4 tracking-tight max-sm:max-w-18 sm:whitespace-nowrap",
                labelStyles[step.status],
              )}
            >
              {step.status === "complete" ? (
                <span className="sr-only">Completed: </span>
              ) : null}
              {step.label}
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}

function StepMarker({ status, number }: { status: StepStatus; number: number }) {
  if (status === "complete") {
    return (
      <span className="relative z-10 flex size-8 items-center justify-center rounded-full bg-brand">
        <Icon src="/icons/check.svg" className="text-white" />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "relative z-10 flex size-8 items-center justify-center rounded-full text-sm leading-5",
        status === "current"
          ? "bg-brand-light font-bold text-white"
          : "border border-slate-300 bg-white font-medium text-slate-400",
      )}
    >
      {number}
    </span>
  );
}

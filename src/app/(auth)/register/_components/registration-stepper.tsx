"use client";

import { motion } from "framer-motion";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import {
  useIsHydrated,
  useRegistration,
  type RegistrationStep,
} from "@/lib/registration-flow";

const STEPS: ReadonlyArray<{ id: RegistrationStep; label: string }> = [
  { id: "role", label: "Choose Role" },
  { id: "account", label: "Account Details" },
  { id: "verify-email", label: "Verify Email" },
  { id: "mentor-details", label: "Mentor Details" },
];

type StepStatus = "complete" | "current" | "upcoming";

const labelStyles: Record<StepStatus, string> = {
  complete: "font-semibold text-brand",
  current: "font-bold text-slate-500",
  upcoming: "font-medium text-slate-400",
};

// As in the design, the line leading into the active step stops a little
// short of it instead of filling all the way.
const ACTIVE_CONNECTOR_FILL = 0.8;

function connectorFill(index: number, activeIndex: number) {
  if (index < activeIndex) return 1;
  if (index === activeIndex) return ACTIVE_CONNECTOR_FILL;
  return 0;
}

type RegistrationStepperProps = {
  current: RegistrationStep;
  className?: string;
};

export function RegistrationStepper({
  current,
  className,
}: RegistrationStepperProps) {
  const { role } = useRegistration();
  const isHydrated = useIsHydrated();
  const steps =
    role === "mentor"
      ? STEPS
      : STEPS.filter((step) => step.id !== "mentor-details");
  const activeIndex = steps.findIndex((step) => step.id === current);

  return (
    <nav
      aria-label="Registration progress"
      className={cn(!isHydrated && "invisible", className)}
    >
      <ol className="flex items-start">
        {steps.map((step, index) => {
          const status: StepStatus =
            index < activeIndex
              ? "complete"
              : index === activeIndex
                ? "current"
                : "upcoming";

          return (
            <li
              key={step.id}
              aria-current={status === "current" ? "step" : undefined}
              className={cn("flex items-start", index > 0 && "flex-1")}
            >
              {index > 0 ? (
                <Connector
                  from={connectorFill(index, activeIndex - 1)}
                  to={connectorFill(index, activeIndex)}
                  delay={index === activeIndex ? 0.3 : 0}
                />
              ) : null}
              <div className="flex flex-col items-center gap-2">
                <StepMarker
                  status={status}
                  number={index + 1}
                  animateCheck={index === activeIndex - 1}
                />
                <span
                  className={cn(
                    "text-center text-xs leading-4 tracking-tight max-sm:max-w-18 sm:whitespace-nowrap",
                    labelStyles[status],
                  )}
                >
                  {status === "complete" ? (
                    <span className="sr-only">Completed: </span>
                  ) : null}
                  {step.label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Connector({
  from,
  to,
  delay,
}: {
  from: number;
  to: number;
  delay: number;
}) {
  return (
    <div aria-hidden className="relative h-8 flex-1">
      <div className="absolute -inset-x-9 top-3.75 h-0.5 bg-slate-200">
        <motion.div
          className="h-full origin-left bg-brand"
          initial={{ scaleX: from }}
          animate={{ scaleX: to }}
          transition={{ duration: 0.5, ease: "easeInOut", delay }}
        />
      </div>
    </div>
  );
}

type StepMarkerProps = {
  status: StepStatus;
  number: number;
  animateCheck: boolean;
};

function StepMarker({ status, number, animateCheck }: StepMarkerProps) {
  if (status === "complete") {
    return (
      <span className="relative z-10 flex size-8 items-center justify-center rounded-full bg-brand">
        <motion.span
          className="flex"
          initial={animateCheck ? { scale: 0, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 420,
            damping: 22,
            delay: 0.15,
          }}
        >
          <Icon src="/icons/check.svg" className="text-white" />
        </motion.span>
      </span>
    );
  }

  if (status === "current") {
    return (
      <motion.span
        initial={{ scale: 0.8, opacity: 0.6 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut", delay: 0.55 }}
        className="relative z-10 flex size-8 items-center justify-center rounded-full bg-brand-light text-sm leading-5 font-bold text-white"
      >
        {number}
      </motion.span>
    );
  }

  return (
    <span className="relative z-10 flex size-8 items-center justify-center rounded-full border border-slate-300 bg-surface text-sm leading-5 font-medium text-slate-400">
      {number}
    </span>
  );
}

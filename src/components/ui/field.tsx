import { cn } from "@/lib/cn";
import type { FieldLabelSize, FieldProps } from "@/types/common";
import { Icon } from "./icon";

const labelStyles: Record<FieldLabelSize, string> = {
  sm: "text-xs leading-4 font-semibold text-navy",
  md: "text-sm leading-5 font-bold text-slate-800",
};

export function Field({
  id,
  label,
  labelSize = "sm",
  appearance = "default",
  hint,
  error,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label
        htmlFor={id}
        className={
          appearance === "auth"
            ? cn(
                "mb-2 text-sm leading-5 text-ink",
                labelSize === "md"
                  ? "font-bold tracking-tight"
                  : "font-semibold",
              )
            : cn("mb-1.5", labelStyles[labelSize])
        }
      >
        {label}
      </label>
      {appearance === "auth" ? (
        <div className="flex flex-col gap-2">{children}</div>
      ) : (
        children
      )}
      {hint ? (
        <p
          id={`${id}-hint`}
          className="mt-1.5 text-xs leading-4 text-slate-400"
        >
          {hint}
        </p>
      ) : null}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 pt-2 text-xs leading-4 font-medium text-rose-500"
    >
      <Icon src="/icons/alert-circle.svg" size={14} className="mt-px" />
      {message}
    </p>
  );
}

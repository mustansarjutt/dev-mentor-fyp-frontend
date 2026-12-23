import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import type { BlankslateProps, FlashProps } from "@/types/dashboard";

const BLANKSLATE_ICON_TONES = {
  neutral: "text-gh-muted",
  accent: "text-gh-accent",
  attention: "text-gh-attention",
  danger: "text-gh-danger",
};

const FLASH_TONES = {
  accent: { box: "border-gh-accent/40 bg-gh-accent/10", icon: "text-gh-accent" },
  success: {
    box: "border-gh-success/40 bg-gh-success/10",
    icon: "text-gh-success",
  },
  attention: {
    box: "border-gh-attention/40 bg-gh-attention/10",
    icon: "text-gh-attention",
  },
  danger: { box: "border-gh-danger/40 bg-gh-danger/10", icon: "text-gh-danger" },
};

export function Blankslate({
  icon,
  tone = "neutral",
  title,
  titleId,
  description,
  role,
  inset = false,
  children,
}: BlankslateProps) {
  return (
    <section
      role={role}
      aria-labelledby={titleId}
      className={cn(
        "flex flex-col items-center bg-gh-canvas px-6 py-12 text-center sm:py-16",
        !inset && "rounded-lg border border-gh-border",
      )}
    >
      <Icon src={icon} size={32} className={BLANKSLATE_ICON_TONES[tone]} />
      <h2 id={titleId} className="mt-4 text-xl font-semibold text-gh-fg">
        {title}
      </h2>
      <div className="mt-2 max-w-md text-sm leading-6 text-gh-muted">
        {description}
      </div>
      {children ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {children}
        </div>
      ) : null}
    </section>
  );
}

export function Flash({
  tone,
  icon,
  iconClassName,
  role,
  action,
  className,
  children,
}: FlashProps) {
  const styles = FLASH_TONES[tone];

  return (
    <div
      role={role}
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm leading-6 text-gh-fg",
        styles.box,
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <Icon
          src={icon}
          className={cn("mt-1 shrink-0", styles.icon, iconClassName)}
        />
        <div className="min-w-0 flex-1 wrap-break-word">{children}</div>
      </div>
      {action}
    </div>
  );
}

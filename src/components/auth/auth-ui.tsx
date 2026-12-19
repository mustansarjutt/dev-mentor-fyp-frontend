import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { FadeIn } from "@/components/ui/motion";
import { GH_BUTTON_STYLES } from "@/constants/common";
import { cn } from "@/lib/cn";
import type {
  AuthHeadingProps,
  AuthNoteProps,
  AuthNoticeProps,
  SuccessStateProps,
} from "@/types/auth";

export function AuthHeading({
  title,
  description,
  icon,
  centered = false,
}: AuthHeadingProps) {
  return (
    <header
      className={cn("flex flex-col gap-2", centered && "items-center text-center")}
    >
      {icon ? (
        <span className="mb-4 flex size-12 items-center justify-center rounded-xl border border-gh-border bg-gh-subtle text-gh-accent">
          <Icon src={icon} size={24} />
        </span>
      ) : null}
      <h1 className="text-[clamp(1.875rem,4vw,2.25rem)] leading-tight font-extrabold tracking-[-0.03em] text-gh-fg">
        {title}
      </h1>
      <p className="text-base leading-6 text-gh-muted">{description}</p>
    </header>
  );
}

export function AuthDivider() {
  return (
    <div className="flex items-center gap-3 text-xs font-medium tracking-wider text-gh-muted uppercase">
      <span aria-hidden className="h-px flex-1 bg-gh-border" />
      Or
      <span aria-hidden className="h-px flex-1 bg-gh-border" />
    </div>
  );
}

export function AuthNote({ text, href, label }: AuthNoteProps) {
  return (
    <p className="rounded-lg border border-gh-border p-4 text-center text-sm text-gh-muted">
      {text}{" "}
      <Link
        href={href}
        className="font-semibold text-gh-accent hover:underline"
      >
        {label}
      </Link>
    </p>
  );
}

const NOTICE_TONES = {
  accent: { box: "border-gh-accent/30 bg-gh-accent/10", icon: "text-gh-accent" },
  attention: {
    box: "border-gh-attention/40 bg-gh-attention/10",
    icon: "text-gh-attention",
  },
};

export function AuthNotice({
  icon,
  tone = "accent",
  role,
  children,
}: AuthNoticeProps) {
  const styles = NOTICE_TONES[tone];

  return (
    <div
      role={role}
      className={cn(
        "flex items-start gap-3 rounded-lg border p-4 text-sm leading-5 text-gh-fg",
        styles.box,
      )}
    >
      <Icon src={icon} size={18} className={cn("mt-px", styles.icon)} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function SuccessState({
  title,
  description,
  href,
  cta,
}: SuccessStateProps) {
  return (
    <FadeIn className="mx-auto my-auto flex w-full flex-col items-center">
      <div aria-hidden className="relative mb-8">
        <div className="flex size-36 items-center justify-center rounded-full border border-gh-success/25 bg-gh-success/10">
          <div className="flex size-24 items-center justify-center rounded-full bg-gh-success-emphasis shadow-[0_12px_32px_-12px_rgb(31_136_61/0.7)]">
            <Icon src="/icons/check-bold.svg" size={44} className="text-white" />
          </div>
        </div>
        <span className="absolute -top-2 -left-3.5 h-3.5 w-2 -rotate-45 rounded-full bg-gh-success" />
        <span className="absolute -top-1 left-30.5 size-3.5 rounded-full bg-gh-accent opacity-80" />
        <span className="absolute top-18 -left-7 h-1.5 w-4 -rotate-12 rounded-full bg-gh-done" />
        <span className="absolute top-4 left-40 h-2 w-4 rounded-full bg-gh-attention" />
        <span className="absolute top-27.75 left-39.5 h-2 w-3.5 -rotate-12 rounded-full bg-gh-success" />
        <span className="absolute top-36 left-1 size-3 rounded-full bg-gh-accent opacity-60" />
        <span className="absolute top-34.5 left-28.5 size-3.5 rounded-full bg-gh-done opacity-80" />
      </div>

      <AuthHeading title={title} description={description} centered />

      <Link href={href} className={cn(GH_BUTTON_STYLES.primary, "mt-10")}>
        {cta}
        <Icon
          src="/icons/arrow-right.svg"
          className="transition-transform group-hover:translate-x-1"
        />
      </Link>
    </FadeIn>
  );
}

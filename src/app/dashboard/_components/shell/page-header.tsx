import type { ReactNode } from "react";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  subtitle: ReactNode;
  /** Desktop-only controls. On mobile they move to the top and tab bars. */
  actions?: ReactNode;
};

export function PageHeader({ eyebrow, title, subtitle, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-1.5">
        <p className="text-xs font-semibold tracking-[0.12em] text-brand uppercase">
          {eyebrow}
        </p>
        <h1 className="font-jakarta text-2xl leading-tight font-extrabold tracking-tight text-navy text-balance sm:text-[30px]">
          {title}
        </h1>
        <p className="text-[14.5px] leading-5.5 text-slate-500 text-pretty">
          {subtitle}
        </p>
      </div>
      {actions ? (
        <div className="hidden items-center gap-2.5 lg:flex">{actions}</div>
      ) : null}
    </header>
  );
}

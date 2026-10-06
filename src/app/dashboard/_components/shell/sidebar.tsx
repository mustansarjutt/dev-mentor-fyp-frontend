import { BlueprintGrid } from "@/components/brand/blueprint-grid";
import { Logo } from "@/components/brand/logo";
import { MaskIcon } from "@/components/ui/mask-icon";
import { cn } from "@/lib/cn";
import { AccountMenu, type AccountSummary } from "./account-menu";
import type { NavItem } from "./nav";

type SidebarProps = {
  nav: NavItem[];
  account: AccountSummary;
};

export function Sidebar({ nav, account }: SidebarProps) {
  return (
    <aside className="sticky top-0 isolate hidden h-dvh w-66 shrink-0 flex-col gap-8 overflow-hidden rounded-r-3xl bg-[linear-gradient(170deg,#0c1446,#2b5c92)] px-4 pt-7 pb-5 text-white lg:flex">
      <BlueprintGrid className="-top-50 -left-66.75 -z-10" />
      <Logo eager className="ml-2 h-10 self-start" />

      <nav aria-label="Dashboard" className="flex flex-col gap-1">
        <p className="mb-2 ml-3 text-[11px] font-semibold tracking-[0.12em] text-ice uppercase">
          Menu
        </p>
        <ul className="flex flex-col gap-1">
          {nav.map((item) => (
            <li key={item.href}>
              <SidebarLink item={item} />
            </li>
          ))}
        </ul>
      </nav>

      <AccountMenu account={account} variant="sidebar" className="mt-auto" />
    </aside>
  );
}

const linkStyles =
  "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors";

function SidebarLink({ item }: { item: NavItem }) {
  if (item.locked) {
    return (
      <span aria-disabled className={cn(linkStyles, "cursor-not-allowed text-white/45")}>
        <MaskIcon src={item.icon} className="size-4.5" />
        <span className="flex-1">{item.label}</span>
        <MaskIcon src="/icons/lock.svg" className="size-3.5" />
        <span className="sr-only">(available once you&apos;re verified)</span>
      </span>
    );
  }

  return (
    <a
      href={item.href}
      aria-current={item.current ? "page" : undefined}
      className={cn(
        linkStyles,
        "outline-hidden focus-visible:ring-2 focus-visible:ring-white/40",
        item.current
          ? "bg-white/12 text-white"
          : "text-white/75 hover:bg-white/6 hover:text-white",
      )}
    >
      <MaskIcon src={item.icon} className="size-4.5" />
      <span className="flex-1">{item.label}</span>
      {item.badge ? (
        <span className="flex h-5 min-w-5.5 items-center justify-center rounded-full bg-ice px-1.5 text-[11px] font-bold text-navy">
          {item.badge.count}
          <span className="sr-only"> {item.badge.label}</span>
        </span>
      ) : null}
    </a>
  );
}

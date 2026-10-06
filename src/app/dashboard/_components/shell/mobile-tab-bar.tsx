import type { ReactNode } from "react";
import { MaskIcon } from "@/components/ui/mask-icon";
import { cn } from "@/lib/cn";
import type { NavItem } from "./nav";

type MobileTabBarProps = {
  nav: NavItem[];
  /** A raised button in the middle of the bar, such as "Post a snippet". */
  action?: ReactNode;
};

export function MobileTabBar({ nav, action }: MobileTabBarProps) {
  const middle = Math.ceil(nav.length / 2);

  return (
    <nav
      aria-label="Dashboard"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-1.5 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm lg:hidden"
    >
      <ul className="mx-auto flex max-w-xl items-start">
        {nav.slice(0, middle).map((item) => (
          <TabItem key={item.href} item={item} />
        ))}
        {action ? <li className="flex flex-1 justify-center">{action}</li> : null}
        {nav.slice(middle).map((item) => (
          <TabItem key={item.href} item={item} />
        ))}
      </ul>
    </nav>
  );
}

const tabStyles =
  "flex h-12 flex-col items-center justify-center gap-1 text-[11px] font-semibold";

function TabItem({ item }: { item: NavItem }) {
  return (
    <li className="flex-1">
      {item.locked ? (
        <span aria-disabled className={cn(tabStyles, "text-slate-300")}>
          <MaskIcon src={item.icon} className="size-5" />
          {item.shortLabel}
          <span className="sr-only">(available once you&apos;re verified)</span>
        </span>
      ) : (
        <a
          href={item.href}
          aria-current={item.current ? "page" : undefined}
          className={cn(
            tabStyles,
            "relative rounded-xl outline-hidden focus-visible:ring-2 focus-visible:ring-brand/30",
            item.current ? "text-brand" : "text-slate-400 hover:text-slate-600",
          )}
        >
          <MaskIcon src={item.icon} className="size-5" />
          {item.shortLabel}
          {item.badge ? (
            <span className="absolute top-0 left-1/2 ml-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] leading-none font-bold text-white">
              {item.badge.count}
              <span className="sr-only"> {item.badge.label}</span>
            </span>
          ) : null}
        </a>
      )}
    </li>
  );
}

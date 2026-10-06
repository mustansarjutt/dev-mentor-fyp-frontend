import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { NAV } from "./nav";

export function MobileTabBar({ current }: { current: string }) {
  return (
    <nav
      aria-label="Dashboard"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-1.5 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm lg:hidden"
    >
      <ul className="mx-auto flex max-w-xl items-start">
        {NAV.map((item) => {
          const isCurrent = item.href === current;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-brand/30",
                  isCurrent
                    ? "text-brand"
                    : "text-slate-400 hover:text-slate-600",
                )}
              >
                <Icon src={item.icon} size={20} />
                {item.shortLabel}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

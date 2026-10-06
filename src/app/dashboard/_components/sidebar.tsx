import Link from "next/link";
import { BlueprintGrid } from "@/components/brand/blueprint-grid";
import { Logo } from "@/components/brand/logo";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import type { Viewer } from "../_lib/viewer";
import { AccountMenu } from "./account-menu";
import { NAV } from "./nav";

type SidebarProps = {
  viewer: Viewer;
  current: string;
};

export function Sidebar({ viewer, current }: SidebarProps) {
  return (
    <aside className="sticky top-0 isolate hidden h-dvh w-66 shrink-0 flex-col gap-8 overflow-hidden rounded-r-3xl bg-[linear-gradient(170deg,#0c1446,#2b5c92)] px-4 pt-7 pb-5 text-white lg:flex">
      <BlueprintGrid className="-top-50 -left-66.75 -z-10" />
      <Logo eager className="ml-2 h-10 self-start" />

      <nav aria-label="Dashboard" className="flex flex-col gap-1">
        <p className="mb-2 ml-3 text-[11px] font-semibold tracking-[0.12em] text-ice uppercase">
          Menu
        </p>
        <ul className="flex flex-col gap-1">
          {NAV.map((item) => {
            const isCurrent = item.href === current;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-white/40",
                    isCurrent
                      ? "bg-white/12 text-white"
                      : "text-white/75 hover:bg-white/6 hover:text-white",
                  )}
                >
                  <Icon src={item.icon} size={18} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <AccountMenu viewer={viewer} variant="sidebar" className="mt-auto" />
    </aside>
  );
}

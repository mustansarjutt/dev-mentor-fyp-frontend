import type { ReactNode } from "react";
import { controlStyles } from "@/components/ui/control-styles";
import { cn } from "@/lib/cn";
import { formatToday } from "../../_lib/format";
import type { Notification } from "../../_lib/sample-data";
import { accountBadge, ROLE_LABELS, type Viewer } from "../../_lib/viewer";
import type { AccountSummary } from "./account-menu";
import { MobileTabBar } from "./mobile-tab-bar";
import { MobileTopBar } from "./mobile-top-bar";
import type { NavItem } from "./nav";
import { NotificationsMenu } from "./notifications-menu";
import { PageHeader } from "./page-header";
import { Sidebar } from "./sidebar";

type DashboardShellProps = {
  viewer: Viewer;
  nav: NavItem[];
  notifications: Notification[];
  title: string;
  subtitle: ReactNode;
  /** The main call to action in the desktop header. */
  primaryAction?: ReactNode;
  /** The same action as a raised button in the mobile tab bar. */
  mobileAction?: ReactNode;
  children: ReactNode;
};

export function DashboardShell({
  viewer,
  nav,
  notifications,
  title,
  subtitle,
  primaryAction,
  mobileAction,
  children,
}: DashboardShellProps) {
  const account: AccountSummary = {
    name: viewer.fullName,
    email: viewer.email,
    initials: viewer.initials,
    roleLabel: ROLE_LABELS[viewer.role],
    badge: accountBadge(viewer),
    profileHref: viewer.role === "applicant" ? "#application" : "#profile",
  };

  return (
    <div className="flex flex-1">
      <Sidebar nav={nav} account={account} />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar notifications={notifications} account={account} />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pt-5 pb-28 sm:gap-6 sm:px-6 sm:pt-8 lg:px-10 lg:pt-9 lg:pb-10">
          <PageHeader
            eyebrow={formatToday()}
            title={title}
            subtitle={subtitle}
            actions={
              <>
                <input
                  type="search"
                  aria-label="Search"
                  placeholder="Search snippets, people, threads"
                  className={cn(
                    controlStyles("md"),
                    "hidden w-65 px-3.5 text-slate-800 xl:block",
                  )}
                />
                <NotificationsMenu notifications={notifications} variant="toolbar" />
                {primaryAction}
              </>
            }
          />
          {children}
        </main>
      </div>

      <MobileTabBar nav={nav} action={mobileAction} />
    </div>
  );
}

type DashboardColumnsProps = {
  main: ReactNode;
  aside: ReactNode;
};

/** A wide main column and a narrow side column that stack on smaller screens. */
export function DashboardColumns({ main, aside }: DashboardColumnsProps) {
  return (
    <div className="flex flex-wrap items-start gap-4 sm:gap-6">
      <div className="flex min-w-0 flex-[2_1_32rem] flex-col gap-4 sm:gap-6">
        {main}
      </div>
      <div className="flex min-w-0 flex-[1_1_18rem] flex-col gap-4 sm:gap-6">
        {aside}
      </div>
    </div>
  );
}

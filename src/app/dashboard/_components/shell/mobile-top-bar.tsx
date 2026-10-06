import { Logo } from "@/components/brand/logo";
import type { Notification } from "../../_lib/sample-data";
import { AccountMenu, type AccountSummary } from "./account-menu";
import { NotificationsMenu } from "./notifications-menu";

type MobileTopBarProps = {
  notifications: Notification[];
  account: AccountSummary;
};

export function MobileTopBar({ notifications, account }: MobileTopBarProps) {
  return (
    <header className="relative flex items-center justify-between gap-3 rounded-b-3xl bg-[linear-gradient(135deg,#0c1446,#2b5c92)] px-4 py-3 sm:px-6 lg:hidden">
      <Logo eager className="h-9" />
      <div className="flex items-center gap-2">
        <NotificationsMenu notifications={notifications} variant="compact" />
        <AccountMenu account={account} variant="compact" />
      </div>
    </header>
  );
}

import { Logo } from "@/components/brand/logo";
import type { Viewer } from "../_lib/viewer";
import { AccountMenu } from "./account-menu";

export function MobileTopBar({ viewer }: { viewer: Viewer }) {
  return (
    <header className="relative flex items-center justify-between gap-3 rounded-b-3xl bg-[linear-gradient(135deg,#0c1446,#2b5c92)] px-4 py-3 sm:px-6 lg:hidden">
      <Logo eager className="h-9" />
      <AccountMenu viewer={viewer} variant="compact" />
    </header>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BlueprintGrid } from "@/components/brand/blueprint-grid";
import { Logo } from "@/components/brand/logo";

type AuthShellProps = {
  panel: ReactNode;
  children: ReactNode;
};

export function AuthShell({ panel, children }: AuthShellProps) {
  return (
    <div className="relative flex min-h-dvh flex-1 flex-col overflow-x-clip bg-surface text-slate-800 lg:flex-row">
      <BrandPanel>{panel}</BrandPanel>
      <MobileBrandBar />
      <main className="flex flex-1 flex-col items-center px-4 py-8 sm:px-10 lg:px-12 lg:py-[clamp(2.5rem,6.8vh,70px)] xl:px-20">
        <div className="flex w-full max-w-164 flex-1 flex-col">{children}</div>
      </main>
      <div className="pointer-events-none fixed -top-0.5 -right-5 hidden h-[calc(100dvh+4px)] w-9.25 lg:block">
        <Image src="/images/auth-edge-ellipse.svg" alt="" fill />
      </div>
    </div>
  );
}

function BrandPanel({ children }: { children: ReactNode }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-[43.34%] max-w-156 shrink-0 flex-col overflow-hidden rounded-r-3xl bg-brand-gradient px-12 py-[clamp(2rem,4.7vh,3rem)] lg:flex">
      <Link
        href="/"
        aria-label="DevMentor home"
        className="relative z-10 w-fit rounded-lg outline-hidden focus-visible:ring-4 focus-visible:ring-white/30"
      >
        <Logo eager className="h-[clamp(3.5rem,7.8vh,5rem)]" />
      </Link>
      <div className="mt-[clamp(1.5rem,4vh,3rem)] flex min-h-0 flex-1 flex-col justify-center gap-[clamp(1.5rem,12.1vh,124px)]">
        <div className="max-w-126.5">{children}</div>
        <div className="relative min-h-0 flex-[0_1_349px]">
          <Image
            src="/images/auth-illustration.png"
            alt=""
            fill
            sizes="(min-width: 1440px) 528px, 37vw"
            loading="eager"
            className="object-contain"
          />
        </div>
      </div>
      <BlueprintGrid className="-top-50 -left-66.75" />
    </aside>
  );
}

function MobileBrandBar() {
  return (
    <header className="flex items-center rounded-b-3xl bg-[linear-gradient(135deg,#0c1446,#2b5c92)] px-4 py-3 sm:px-10 lg:hidden">
      <Link href="/" aria-label="DevMentor home">
        <Logo className="h-10" />
      </Link>
    </header>
  );
}

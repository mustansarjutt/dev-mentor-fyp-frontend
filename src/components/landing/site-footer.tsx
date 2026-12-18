import Link from "next/link";
import { Logo } from "@/components/ui/brand";
import { NAV_LINKS } from "@/constants/nav";

const CURRENT_YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="bg-navy dark:border-t dark:border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:flex-row md:items-start md:justify-between lg:px-8">
        <div>
          <Logo eager className="h-10" />
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/60">
            Build better code. Grow together.
          </p>
        </div>

        <nav aria-label="Footer" className="flex gap-16 text-sm">
          <ul className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-white/70 transition-colors hover:text-white"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex flex-col gap-3">
            <li>
              <Link
                href="/login"
                className="text-white/70 transition-colors hover:text-white"
              >
                Log in
              </Link>
            </li>
            <li>
              <Link
                href="/register"
                className="text-white/70 transition-colors hover:text-white"
              >
                Register
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-white/50 sm:px-6 lg:px-8">
          © {CURRENT_YEAR} DevMentor. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { Logo } from "@/components/ui/brand";
import { NAV_LINKS } from "@/constants/nav";

const CURRENT_YEAR = new Date().getFullYear();

const ACCOUNT_LINKS = [
  { href: "/login", label: "Log in" },
  { href: "/register", label: "Sign up" },
  { href: "/register?role=mentor", label: "Apply as a mentor" },
];

const LINK_CLASS =
  "text-gh-muted transition-colors hover:text-gh-accent hover:underline";

export function SiteFooter() {
  return (
    <footer className="border-t border-gh-border bg-gh-subtle">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:flex-row md:items-start md:justify-between lg:px-8">
        <div>
          <Logo eager className="h-9 not-dark:brightness-0" />
          <p className="mt-4 max-w-xs text-sm leading-6 text-gh-muted">
            Build better code. Grow together.
          </p>
        </div>

        <nav aria-label="Footer" className="flex gap-16 text-sm">
          <div>
            <p className="font-semibold text-gh-fg">Explore</p>
            <ul className="mt-4 flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={LINK_CLASS}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-gh-fg">Account</p>
            <ul className="mt-4 flex flex-col gap-3">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={LINK_CLASS}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className="border-t border-gh-border">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-gh-muted sm:px-6 lg:px-8">
          © {CURRENT_YEAR} DevMentor. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

import type { DashboardRole } from "../../_lib/viewer";

export type NavItem = {
  label: string;
  shortLabel: string;
  /** Every section lives on /dashboard, so the nav jumps between them. */
  href: string;
  icon: string;
  current?: boolean;
  badge?: { count: number; label: string };
  /** Shown but unusable until an admin approves the mentor. */
  locked?: boolean;
};

const HOME: NavItem = {
  label: "Dashboard",
  shortLabel: "Home",
  href: "#top",
  icon: "/icons/dashboard.svg",
  current: true,
};

const COMMUNITY: NavItem = {
  label: "Community",
  shortLabel: "Community",
  href: "#community",
  icon: "/icons/user.svg",
};

function messages(unread: number): NavItem {
  return {
    label: "Messages",
    shortLabel: "Chats",
    href: "#messages",
    icon: "/icons/mail.svg",
    badge: unread > 0 ? { count: unread, label: "unread" } : undefined,
  };
}

function reviewQueue(waiting: number): NavItem {
  return {
    label: "Review queue",
    shortLabel: "Queue",
    href: "#queue",
    icon: "/icons/document.svg",
    badge: waiting > 0 ? { count: waiting, label: "waiting" } : undefined,
  };
}

type NavCounts = {
  unreadMessages?: number;
  queueMatches?: number;
};

export function navFor(
  role: DashboardRole,
  { unreadMessages = 0, queueMatches = 0 }: NavCounts = {},
): NavItem[] {
  switch (role) {
    case "junior":
      return [
        HOME,
        {
          label: "My snippets",
          shortLabel: "Snippets",
          href: "#snippets",
          icon: "/icons/code.svg",
        },
        COMMUNITY,
        messages(unreadMessages),
      ];
    case "mentor":
      return [HOME, reviewQueue(queueMatches), COMMUNITY, messages(unreadMessages)];
    case "applicant":
      return [
        HOME,
        { ...reviewQueue(0), locked: true },
        COMMUNITY,
        { ...messages(0), locked: true },
      ];
  }
}

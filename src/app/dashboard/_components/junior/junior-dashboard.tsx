import {
  CONVERSATIONS,
  notificationsFor,
  TRENDING_THREADS,
  unreadCount,
} from "../../_lib/sample-data";
import type { Viewer } from "../../_lib/viewer";
import { CommunityThreads } from "../cards/community-threads";
import { MessagesCard } from "../cards/messages-card";
import { ProfileCard } from "../cards/profile-card";
import { DashboardColumns, DashboardShell } from "../shell/dashboard-shell";
import { navFor } from "../shell/nav";
import { JuniorStats, JuniorSummary } from "./junior-stats";
import { PostSnippetButton, PostSnippetFab } from "./post-snippet-button";
import { SnippetComposer } from "./snippet-composer";
import { SnippetList } from "./snippet-list";
import { SnippetReview } from "./snippet-review";
import { SnippetsProvider } from "./snippets-provider";

/** Juniors land on their snippets and where each review stands. */
export function JuniorDashboard({ viewer }: { viewer: Viewer }) {
  const conversations = CONVERSATIONS.junior;
  const unreadMessages = unreadCount(conversations);

  return (
    <SnippetsProvider>
      <DashboardShell
        viewer={viewer}
        nav={navFor("junior", { unreadMessages })}
        notifications={notificationsFor("junior")}
        title={`Welcome back, ${viewer.firstName}`}
        subtitle={<JuniorSummary unreadMessages={unreadMessages} />}
        primaryAction={<PostSnippetButton />}
        mobileAction={<PostSnippetFab />}
      >
        <JuniorStats joinedLabel={viewer.joinedLabel} />
        <DashboardColumns
          main={
            <>
              <SnippetList />
              <SnippetReview />
            </>
          }
          aside={
            <>
              <MessagesCard conversations={conversations} />
              <CommunityThreads
                threads={TRENDING_THREADS}
                description="Trending this week"
              />
              <ProfileCard viewer={viewer} />
            </>
          }
        />
      </DashboardShell>
      <SnippetComposer />
    </SnippetsProvider>
  );
}

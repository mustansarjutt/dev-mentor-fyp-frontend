import { plural } from "../../_lib/format";
import {
  CONVERSATIONS,
  matchQueue,
  notificationsFor,
  OPEN_QUESTIONS,
  RECENT_THANKS,
  unreadCount,
} from "../../_lib/sample-data";
import type { Viewer } from "../../_lib/viewer";
import { MessagesCard } from "../cards/messages-card";
import { ProfileCard } from "../cards/profile-card";
import { DashboardColumns, DashboardShell } from "../shell/dashboard-shell";
import { navFor } from "../shell/nav";
import { CommunityQuestions } from "./community-questions";
import { ImpactHero } from "./impact-hero";
import { RecentThanks } from "./recent-thanks";
import { ReviewQueue } from "./review-queue";

function summary(matches: number) {
  const queue =
    matches > 0
      ? `${plural(matches, "snippet")} in the queue ${matches === 1 ? "matches" : "match"} your stack`
      : "Nothing in the queue matches your stack right now";
  const mention = OPEN_QUESTIONS.find((question) => question.mentionsYou);
  return mention
    ? `${queue}, and ${mention.author.name} mentioned you in Community.`
    : `${queue}.`;
}

/** Mentors land on their reputation and community, with the review queue below. */
export function MentorDashboard({ viewer }: { viewer: Viewer }) {
  const expertise = viewer.mentor?.expertise ?? [];
  const matches = matchQueue(expertise).length;
  const conversations = CONVERSATIONS.mentor;

  return (
    <DashboardShell
      viewer={viewer}
      nav={navFor("mentor", {
        unreadMessages: unreadCount(conversations),
        queueMatches: matches,
      })}
      notifications={notificationsFor("mentor")}
      title={`Welcome back, ${viewer.firstName}`}
      subtitle={summary(matches)}
    >
      <ImpactHero />
      <DashboardColumns
        main={
          <>
            <CommunityQuestions expertise={expertise} />
            <ReviewQueue expertise={expertise} />
          </>
        }
        aside={
          <>
            <RecentThanks thanks={RECENT_THANKS} />
            <MessagesCard conversations={conversations} />
            <ProfileCard viewer={viewer} />
          </>
        }
      />
    </DashboardShell>
  );
}

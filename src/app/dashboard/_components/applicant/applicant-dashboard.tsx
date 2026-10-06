import { notificationsFor, TRENDING_THREADS } from "../../_lib/sample-data";
import type { ApplicationStatus as Status, Viewer } from "../../_lib/viewer";
import { CommunityThreads } from "../cards/community-threads";
import { DashboardColumns, DashboardShell } from "../shell/dashboard-shell";
import { navFor } from "../shell/nav";
import { ApplicationDetails } from "./application-details";
import { ApplicationStatus } from "./application-status";
import { LockedQueue } from "./locked-queue";

const SUMMARIES: Record<Status, string> = {
  pending:
    "Your mentor application is with our admin team. The community is open while you wait.",
  "not-submitted":
    "Finish your mentor application to start reviewing code. The community is open in the meantime.",
  rejected:
    "Your mentor application wasn't approved this time. You can still take part in the community.",
};

/** Mentors who aren't approved yet: where their application stands. */
export function ApplicantDashboard({ viewer }: { viewer: Viewer }) {
  const status = viewer.application?.status ?? "pending";

  return (
    <DashboardShell
      viewer={viewer}
      nav={navFor("applicant")}
      notifications={notificationsFor("applicant", status)}
      title={`Welcome, ${viewer.firstName}`}
      subtitle={SUMMARIES[status]}
    >
      <ApplicationStatus
        status={status}
        email={viewer.email}
        rejectionReason={viewer.application?.rejectionReason ?? null}
      />
      <DashboardColumns
        main={
          <>
            <ApplicationDetails mentor={viewer.mentor} />
            <LockedQueue expertise={viewer.mentor?.expertise ?? []} />
          </>
        }
        aside={
          <CommunityThreads
            threads={TRENDING_THREADS}
            description="Browse while you wait"
          />
        }
      />
    </DashboardShell>
  );
}

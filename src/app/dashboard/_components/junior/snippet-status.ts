import { findingsLabel } from "../../_lib/format";
import type { Snippet } from "../../_lib/sample-data";
import type { StatusTone } from "../ui/status-pill";

/** Still waiting on the AI pass or on a mentor. */
export const isInReview = (snippet: Snippet) =>
  !snippet.aiReviewed ||
  snippet.review.status === "waiting" ||
  snippet.review.status === "in-progress";

export function reviewPills(snippet: Snippet) {
  const pills: Array<{ tone: StatusTone; label: string }> = [
    snippet.aiReviewed
      ? { tone: "complete", label: "AI reviewed" }
      : { tone: "progress", label: "AI reviewing" },
  ];
  const { review } = snippet;

  if (review.status === "done") {
    pills.push({ tone: "complete", label: "Mentor reviewed" });
  } else if (review.status === "in-progress") {
    const [firstName] = review.mentor.name.split(" ");
    pills.push({ tone: "progress", label: `${firstName} reviewing` });
  } else if (review.status === "waiting") {
    pills.push({ tone: "waiting", label: "Waiting for mentor" });
  }
  return pills;
}

export function aiFindings(snippet: Snippet) {
  const aiNotes = snippet.notes.filter((note) => note.author === "ai");
  const bugs = aiNotes.filter((note) => note.kind === "Bug").length;
  return findingsLabel(bugs, aiNotes.length - bugs);
}

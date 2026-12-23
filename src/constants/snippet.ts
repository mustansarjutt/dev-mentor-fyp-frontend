import { GH_TONES } from "@/constants/common";
import type {
  CommentSeverity,
  MentorClaimedSnippetStatus,
  ReviewVerdict,
  SnippetLanguage,
  SnippetStatus,
} from "@/types/snippet";

export const SNIPPET_LANGUAGES: ReadonlyArray<{
  value: SnippetLanguage;
  label: string;
}> = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C / C++" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "php", label: "PHP" },
  { value: "sql", label: "SQL" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "json", label: "JSON" },
];

export const SNIPPET_LANGUAGE_LABELS: Record<SnippetLanguage, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  java: "Java",
  cpp: "C / C++",
  go: "Go",
  rust: "Rust",
  php: "PHP",
  sql: "SQL",
  html: "HTML",
  css: "CSS",
  json: "JSON",
};

/* Language dot colours, as GitHub shows them in repository lists. */
export const SNIPPET_LANGUAGE_COLORS: Record<SnippetLanguage, string> = {
  javascript: "#f1e05a",
  typescript: "#3178c6",
  python: "#3572a5",
  java: "#b07219",
  cpp: "#f34b7d",
  go: "#00add8",
  rust: "#dea584",
  php: "#4f5d95",
  sql: "#e38c00",
  html: "#e34c26",
  css: "#663399",
  json: "#292929",
};

export const SNIPPET_STATUS_LABELS: Record<SnippetStatus, string> = {
  DRAFT: "Draft",
  PENDING_AI: "Pending AI review",
  AWAITING_MENTOR: "Awaiting mentor",
  UNDER_REVIEW: "Under review",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
};

export const SNIPPET_STATUS_STYLES: Record<SnippetStatus, string> = {
  DRAFT: GH_TONES.neutral,
  PENDING_AI: GH_TONES.accent,
  AWAITING_MENTOR: GH_TONES.attention,
  UNDER_REVIEW: GH_TONES.success,
  COMPLETED: GH_TONES.done,
  REJECTED: GH_TONES.danger,
};

/* GitHub pull-request style state icons: open, merged, closed and draft. */
export const SNIPPET_STATUS_ICONS: Record<
  SnippetStatus,
  { icon: string; className: string }
> = {
  DRAFT: { icon: "/icons/git-pull-request.svg", className: "text-gh-muted" },
  PENDING_AI: { icon: "/icons/git-pull-request.svg", className: "text-gh-accent" },
  AWAITING_MENTOR: {
    icon: "/icons/git-pull-request.svg",
    className: "text-gh-attention",
  },
  UNDER_REVIEW: {
    icon: "/icons/git-pull-request.svg",
    className: "text-gh-success",
  },
  COMPLETED: { icon: "/icons/git-merge.svg", className: "text-gh-done" },
  REJECTED: { icon: "/icons/git-pull-request.svg", className: "text-gh-danger" },
};

export const SNIPPET_STATUS_OPTIONS = (
  Object.keys(SNIPPET_STATUS_LABELS) as SnippetStatus[]
).map((value) => ({ value, label: SNIPPET_STATUS_LABELS[value] }));

export const EDITABLE_SNIPPET_STATUSES: ReadonlyArray<SnippetStatus> = [
  "DRAFT",
  "PENDING_AI",
  "AWAITING_MENTOR",
  "REJECTED",
];

export const MENTOR_CLAIMED_STATUS_FILTERS: ReadonlyArray<{
  value: MentorClaimedSnippetStatus | "ALL";
  label: string;
}> = [
  { value: "ALL", label: "All claimed" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "COMPLETED", label: "Completed" },
];

export const MAX_ACTIVE_MENTOR_CLAIMS = 3;

export const CLAIM_EXPIRY_HOURS = 48;

export const TAG_SEARCH_MAX_LENGTH = 40;

export const TAG_SEARCH_DEBOUNCE_MS = 250;

export const TAG_FILTER_LIMIT = 500;

export const AI_REVIEW_POLL_INTERVAL_MS = 4000;

export const SNIPPET_LIMITS = {
  titleMax: 150,
  codeMax: 2000,
  descriptionMax: 500,
  maxTags: 5,
} as const;

export const REVIEW_LIMITS = {
  summaryMax: 2000,
  strengthsMax: 2000,
  improvementsMax: 2000,
  refactoredCodeMax: 4000,
  maxInlineComments: 50,
  inlineCommentBodyMax: 1000,
  inlineCommentSuggestedCodeMax: 2000,
} as const;

export const REVIEW_VERDICTS: ReadonlyArray<{
  value: ReviewVerdict;
  label: string;
  description: string;
}> = [
  {
    value: "GOOD",
    label: "Good",
    description: "Clean, well-structured code with no blocking issues.",
  },
  {
    value: "NEEDS_IMPROVEMENT",
    label: "Needs improvement",
    description: "Functional overall, with room for better clarity or efficiency.",
  },
  {
    value: "CRITICAL_ISSUES",
    label: "Critical issues",
    description: "Contains bugs, edge-case failures, or major security/design flaws.",
  },
];

export const REVIEW_VERDICT_LABELS: Record<ReviewVerdict, string> = {
  GOOD: "Good",
  NEEDS_IMPROVEMENT: "Needs improvement",
  CRITICAL_ISSUES: "Critical issues",
};

export const REVIEW_VERDICT_STYLES: Record<ReviewVerdict, string> = {
  GOOD: GH_TONES.success,
  NEEDS_IMPROVEMENT: GH_TONES.attention,
  CRITICAL_ISSUES: GH_TONES.danger,
};

/* How a review reads in GitHub terms, in lists and on the review timeline. */
export const REVIEW_VERDICT_DECISIONS: Record<
  ReviewVerdict,
  { label: string; action: string; icon: string; text: string; badge: string }
> = {
  GOOD: {
    label: "Approved",
    action: "approved this snippet",
    icon: "/icons/check.svg",
    text: "text-gh-success",
    badge: "bg-gh-success-emphasis",
  },
  NEEDS_IMPROVEMENT: {
    label: "Improvements suggested",
    action: "suggested improvements",
    icon: "/icons/pencil.svg",
    text: "text-gh-attention",
    badge: "bg-gh-attention",
  },
  CRITICAL_ISSUES: {
    label: "Changes requested",
    action: "requested changes",
    icon: "/icons/alert-circle.svg",
    text: "text-gh-danger",
    badge: "bg-gh-danger-emphasis",
  },
};

export const COMMENT_SEVERITIES: ReadonlyArray<{
  value: CommentSeverity;
  label: string;
}> = [
  { value: "PRAISE", label: "Praise" },
  { value: "SUGGESTION", label: "Suggestion" },
  { value: "WARNING", label: "Warning" },
  { value: "ISSUE", label: "Issue" },
];

export const COMMENT_SEVERITY_LABELS: Record<CommentSeverity, string> = {
  PRAISE: "Praise",
  SUGGESTION: "Suggestion",
  WARNING: "Warning",
  ISSUE: "Issue",
};

export const COMMENT_SEVERITY_STYLES: Record<CommentSeverity, string> = {
  PRAISE: GH_TONES.success,
  SUGGESTION: GH_TONES.accent,
  WARNING: GH_TONES.attention,
  ISSUE: GH_TONES.danger,
};

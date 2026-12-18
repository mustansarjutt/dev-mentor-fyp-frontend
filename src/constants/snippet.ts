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

export const SNIPPET_STATUS_LABELS: Record<SnippetStatus, string> = {
  DRAFT: "Draft",
  PENDING_AI: "Pending AI review",
  AWAITING_MENTOR: "Awaiting mentor",
  UNDER_REVIEW: "Under review",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
};

export const SNIPPET_STATUS_STYLES: Record<SnippetStatus, string> = {
  DRAFT: "border-slate-200 bg-slate-100 text-slate-700",
  PENDING_AI: "border-sky-200/80 bg-sky-50 text-brand-strong",
  AWAITING_MENTOR: "border-amber-200/80 bg-amber-50 text-amber-800",
  UNDER_REVIEW: "border-indigo-200/80 bg-indigo-50 text-indigo-800",
  COMPLETED: "border-emerald-200/80 bg-emerald-50 text-emerald-800",
  REJECTED: "border-rose-200/80 bg-rose-50 text-rose-800",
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
  GOOD: "border-emerald-200 bg-emerald-50 text-emerald-800",
  NEEDS_IMPROVEMENT: "border-amber-200 bg-amber-50 text-amber-800",
  CRITICAL_ISSUES: "border-rose-200 bg-rose-50 text-rose-800",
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
  PRAISE: "border-emerald-200/80 bg-emerald-50 text-emerald-800",
  SUGGESTION: "border-sky-200/80 bg-sky-50 text-brand-strong",
  WARNING: "border-amber-200/80 bg-amber-50 text-amber-800",
  ISSUE: "border-rose-200/80 bg-rose-50 text-rose-800",
};

import type {
  MentorClaimedSnippetStatus,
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

export const MENTOR_CLAIMED_STATUS_FILTERS: ReadonlyArray<{
  value: MentorClaimedSnippetStatus | "ALL";
  label: string;
}> = [
  { value: "ALL", label: "All claimed" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "COMPLETED", label: "Completed" },
];

export const MAX_ACTIVE_MENTOR_CLAIMS = 3;

export const SNIPPET_LIMITS = {
  titleMax: 150,
  codeMax: 2000,
  descriptionMax: 500,
  maxTags: 5,
} as const;

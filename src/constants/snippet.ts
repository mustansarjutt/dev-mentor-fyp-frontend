import type { SnippetLanguage, SnippetStatus } from "@/types/snippet";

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

export const SNIPPET_LIMITS = {
  titleMax: 150,
  codeMax: 2000,
  descriptionMax: 500,
  maxTags: 5,
} as const;

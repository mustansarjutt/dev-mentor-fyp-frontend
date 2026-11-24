import type { SnippetLanguage } from "@/types/snippet";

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

export const SNIPPET_LIMITS = {
  titleMax: 150,
  codeMax: 50000,
  descriptionMax: 2000,
  maxTags: 10,
} as const;

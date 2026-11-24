export interface Tag {
  id: string;
  name: string;
}

export type SnippetLanguage =
  | "javascript"
  | "typescript"
  | "python"
  | "java"
  | "cpp"
  | "go"
  | "rust"
  | "php"
  | "sql"
  | "html"
  | "css"
  | "json";

export interface Snippet {
  id: string;
  title: string;
  language: string;
  code: string;
  description?: string | null;
  tags?: Tag[];
  tagIds?: string[];
  createdAt?: string;
}

export interface CreateSnippetPayload {
  title: string;
  language: SnippetLanguage;
  code: string;
  description?: string;
  tagIds: string[];
}

export interface SnippetDraft {
  title: string;
  language: SnippetLanguage | "";
  code: string;
  description: string;
  tagIds: string[];
}

export type SnippetField = keyof SnippetDraft;

export type SnippetErrors = Partial<Record<SnippetField, string>>;

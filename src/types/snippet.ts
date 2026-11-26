export interface Tag {
  id: string;
  name: string;
}

export type TagSource = "USER" | "AI";

export interface SnippetTag extends Tag {
  slug?: string;
  source?: TagSource;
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

export type SnippetStatus =
  | "DRAFT"
  | "PENDING_AI"
  | "AWAITING_MENTOR"
  | "UNDER_REVIEW"
  | "COMPLETED"
  | "REJECTED";

export interface Snippet {
  id: string;
  title: string;
  language: SnippetLanguage;
  code: string;
  description: string;
  status: SnippetStatus;
  authorId: string;
  assignedMentorId: string | null;
  submittedAt: string | null;
  claimedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  tags: SnippetTag[];
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateSnippetPayload {
  title: string;
  language: SnippetLanguage;
  code: string;
  description: string;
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

export interface SnippetCardProps {
  snippet: Snippet;
  onDelete: (snippet: Snippet) => void;
  disableDelete?: boolean;
}

export interface DeleteSnippetDialogProps {
  snippet: Snippet;
  onClose: () => void;
  onDeleted: (snippetId: string) => void;
}

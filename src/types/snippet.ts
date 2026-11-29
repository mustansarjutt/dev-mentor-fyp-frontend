export interface Tag {
  id: string;
  name: string;
}

export type TagSource = "USER" | "AI";

export interface SnippetTag extends Tag {
  slug?: string;
  source?: TagSource;
}

export interface SnippetTagItem extends Tag {
  slug: string;
  source: TagSource;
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

export type SnippetApiLanguage = Uppercase<SnippetLanguage>;

export type SnippetStatus =
  | "DRAFT"
  | "PENDING_AI"
  | "AWAITING_MENTOR"
  | "UNDER_REVIEW"
  | "COMPLETED"
  | "REJECTED";

export type MentorClaimedSnippetStatus = "UNDER_REVIEW" | "COMPLETED";

export interface SnippetParticipant {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
}

export interface Snippet {
  id: string;
  title: string;
  language: SnippetLanguage | SnippetApiLanguage;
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

export interface MentorSnippet extends Snippet {
  language: SnippetApiLanguage;
  tags: SnippetTagItem[];
  author: SnippetParticipant;
}

export interface SnippetDetail extends MentorSnippet {
  assignedMentor: SnippetParticipant | null;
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

export interface MentorSnippetCardProps {
  snippet: MentorSnippet;
  mode: "queue" | "claimed";
  onClaim?: (snippet: MentorSnippet) => void;
  onUnclaim?: (snippet: MentorSnippet) => void;
  isClaiming?: boolean;
  disableActions?: boolean;
}

export interface UnclaimSnippetDialogProps {
  snippet: Pick<MentorSnippet, "id" | "title">;
  onClose: () => void;
  onUnclaimed: (snippet: MentorSnippet) => void;
}

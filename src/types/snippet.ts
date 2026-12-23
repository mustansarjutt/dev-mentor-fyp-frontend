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

export type AiReviewStatus = "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED";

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
  revision: number;
  authorId: string;
  assignedMentorId: string | null;
  submittedAt: string | null;
  claimedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  tags: SnippetTag[];
}

export interface ReviewSummary {
  id: string;
  verdict: ReviewVerdict;
  createdAt: string;
}

export interface AiReviewSummary {
  status: AiReviewStatus;
  verdict: ReviewVerdict | null;
  score: number | null;
  rejectionReason: string | null;
}

export interface AiReviewComment {
  id: string;
  startLine: number;
  endLine: number;
  severity: CommentSeverity;
  body: string;
  suggestedCode: string | null;
}

export interface AiReview extends AiReviewSummary {
  id: string;
  summary: string | null;
  strengths: string | null;
  improvements: string | null;
  refactoredCode: string | null;
  model: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  inlineComments: AiReviewComment[];
}

export interface AiReviewEvent {
  snippetId: string;
  revision: number;
  aiStatus: AiReviewStatus | null;
  snippetStatus: SnippetStatus;
}

export interface AuthorSnippet extends Snippet {
  review: ReviewSummary | null;
  aiReview: AiReviewSummary | null;
}

export interface MentorSnippet extends Snippet {
  language: SnippetApiLanguage;
  tags: SnippetTagItem[];
  author: SnippetParticipant;
  aiReview: AiReviewSummary | null;
}

export interface ClaimedSnippet extends MentorSnippet {
  review: ReviewSummary | null;
  claimExpiresAt: string | null;
}

export interface SnippetDetail extends Omit<MentorSnippet, "aiReview"> {
  assignedMentor: SnippetParticipant | null;
  review: SnippetReview | null;
  aiReview: AiReview | null;
}

export interface ClaimStats {
  activeClaims: number;
  maxActiveClaims: number;
  remainingClaims: number;
  completedReviews: number;
}

export type ReviewVerdict =
  | "GOOD"
  | "NEEDS_IMPROVEMENT"
  | "CRITICAL_ISSUES";

export type CommentSeverity =
  | "PRAISE"
  | "SUGGESTION"
  | "WARNING"
  | "ISSUE";

export interface ReviewInlineComment {
  id: string;
  reviewId: string;
  startLine: number;
  endLine: number;
  severity: CommentSeverity;
  body: string;
  suggestedCode: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SnippetReview {
  id: string;
  snippetId: string;
  mentorId: string | null;
  verdict: ReviewVerdict;
  summary: string;
  strengths: string | null;
  improvements: string | null;
  refactoredCode: string | null;
  createdAt: string;
  updatedAt: string;
  mentor: SnippetParticipant | null;
  inlineComments: ReviewInlineComment[];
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
  saveAsDraft?: boolean;
}

export type UpdateSnippetPayload = Partial<
  Omit<CreateSnippetPayload, "saveAsDraft">
>;

export interface ReviewInlineCommentPayload {
  startLine: number;
  endLine: number;
  severity?: CommentSeverity;
  body: string;
  suggestedCode?: string;
}

export interface SubmitSnippetReviewPayload {
  verdict: ReviewVerdict;
  summary: string;
  strengths?: string;
  improvements?: string;
  refactoredCode?: string;
  inlineComments?: ReviewInlineCommentPayload[];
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

export interface TagSelectorProps {
  id: string;
  tags: Tag[];
  selectedTags: Tag[];
  search: string;
  isLoading: boolean;
  loadError?: string;
  disabled?: boolean;
  describedBy?: string;
  onSearchChange: (search: string) => void;
  onToggleTag: (tagId: string) => void;
  onClearTags: () => void;
  onRetry: () => void;
}

export interface FilterSelectProps {
  id: string;
  label: string;
  icon: string;
  value: string;
  allLabel: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  disabled?: boolean;
  onChange: (value: string) => void;
}

export interface SnippetCardProps {
  snippet: AuthorSnippet;
  onDelete: (snippet: AuthorSnippet) => void;
  onSubmit: (snippet: AuthorSnippet) => void;
  isSubmitting?: boolean;
  disableActions?: boolean;
}

export interface DeleteSnippetDialogProps {
  snippet: Pick<Snippet, "id" | "title">;
  onClose: () => void;
  onDeleted: (snippetId: string) => void;
  onStale: () => void;
}

export interface MentorSnippetCardProps {
  snippet: MentorSnippet & Partial<Pick<ClaimedSnippet, "review" | "claimExpiresAt">>;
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

export interface InlineCommentDraft {
  clientId: string;
  startLine: string;
  endLine: string;
  severity: CommentSeverity;
  body: string;
  suggestedCode: string;
}

export interface ReviewFormDraft {
  verdict: ReviewVerdict | "";
  summary: string;
  strengths: string;
  improvements: string;
  refactoredCode: string;
  inlineComments: InlineCommentDraft[];
}

export interface InlineCommentErrors {
  lines?: string;
  severity?: string;
  body?: string;
  suggestedCode?: string;
}

export interface ReviewFormErrors {
  verdict?: string;
  summary?: string;
  strengths?: string;
  improvements?: string;
  refactoredCode?: string;
  inlineComments?: string;
  commentErrors: Record<string, InlineCommentErrors>;
}

export interface CodeLineSelection {
  startLine: number;
  endLine: number;
}

export interface CodeLineMarker {
  startLine: number;
  endLine: number;
  severity: CommentSeverity;
}

export interface ClaimExpiryNoticeProps {
  expiresAt: string;
  canRenew: boolean;
  isRenewing: boolean;
  onRenew: () => void;
}

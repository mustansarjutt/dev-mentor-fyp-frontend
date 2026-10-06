"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SNIPPETS, type Snippet } from "../../_lib/sample-data";

export type SnippetDraft = {
  title: string;
  tags: string[];
  code: string;
  askMentor: boolean;
};

type SnippetsContextValue = {
  snippets: Snippet[];
  selected: Snippet;
  select: (id: string) => void;
  isComposerOpen: boolean;
  openComposer: () => void;
  closeComposer: () => void;
  postSnippet: (draft: SnippetDraft) => void;
};

const SnippetsContext = createContext<SnippetsContextValue | null>(null);

export function useSnippets() {
  const value = useContext(SnippetsContext);
  if (!value) {
    throw new Error("useSnippets must be used inside <SnippetsProvider>.");
  }
  return value;
}

// There is no snippets API yet, so a new snippet lives in memory and gets a
// pretend AI review after this long.
const AI_REVIEW_MS = 2600;

/** Holds the junior's snippets and whether the "Post a snippet" dialog is open. */
export function SnippetsProvider({ children }: { children: ReactNode }) {
  const [snippets, setSnippets] = useState(SNIPPETS);
  const [selectedId, setSelectedId] = useState(SNIPPETS[0].id);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const reviewTimers = useRef(new Set<number>());

  useEffect(() => {
    const timers = reviewTimers.current;
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  function finishAiReview(id: string) {
    setSnippets((current) =>
      current.map((snippet) =>
        snippet.id === id
          ? {
              ...snippet,
              aiReviewed: true,
              notes: [
                {
                  line: 1,
                  author: "ai",
                  kind: "Suggestion",
                  text: "No bugs found. Consider a short comment explaining the edge case this handles.",
                },
              ],
            }
          : snippet,
      ),
    );
  }

  function postSnippet(draft: SnippetDraft) {
    const id = `new-${Date.now()}`;
    const snippet: Snippet = {
      id,
      title: draft.title.trim(),
      tags: draft.tags,
      postedLabel: "Just now",
      aiReviewed: false,
      review: draft.askMentor ? { status: "waiting" } : { status: "none" },
      code: draft.code.trimEnd(),
      notes: [],
    };

    setSnippets((current) => [snippet, ...current]);
    setSelectedId(id);
    setIsComposerOpen(false);

    const timer = window.setTimeout(() => {
      reviewTimers.current.delete(timer);
      finishAiReview(id);
    }, AI_REVIEW_MS);
    reviewTimers.current.add(timer);
  }

  const value: SnippetsContextValue = {
    snippets,
    selected: snippets.find((snippet) => snippet.id === selectedId) ?? snippets[0],
    select: setSelectedId,
    isComposerOpen,
    openComposer: () => setIsComposerOpen(true),
    closeComposer: () => setIsComposerOpen(false),
    postSnippet,
  };

  return <SnippetsContext value={value}>{children}</SnippetsContext>;
}

"use client";

import { actionButtonStyles } from "../ui/action-button";
import { useSnippets } from "./snippets-provider";

export function PostSnippetButton() {
  const { openComposer } = useSnippets();

  return (
    <button
      type="button"
      onClick={openComposer}
      className={actionButtonStyles({ variant: "primary", size: "lg" })}
    >
      <span aria-hidden className="text-lg leading-none font-medium">
        +
      </span>
      Post a snippet
    </button>
  );
}

/** The raised round button in the middle of the mobile tab bar. */
export function PostSnippetFab() {
  const { openComposer } = useSnippets();

  return (
    <button
      type="button"
      aria-label="Post a snippet"
      onClick={openComposer}
      className="-mt-6.5 flex size-14 cursor-pointer items-center justify-center rounded-full border-4 border-white bg-brand shadow-[0_12px_24px_-10px_rgb(18_34_84/0.6)] transition outline-hidden hover:brightness-110 focus-visible:ring-4 focus-visible:ring-brand/25"
    >
      <span aria-hidden className="relative flex size-4.5 items-center justify-center">
        <span className="absolute h-0.75 w-full rounded-xs bg-white" />
        <span className="absolute h-full w-0.75 rounded-xs bg-white" />
      </span>
    </button>
  );
}

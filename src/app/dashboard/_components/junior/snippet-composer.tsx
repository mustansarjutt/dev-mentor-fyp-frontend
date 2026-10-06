"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { controlStyles } from "@/components/ui/control-styles";
import { MaskIcon } from "@/components/ui/mask-icon";
import { cn } from "@/lib/cn";
import { SNIPPET_TAGS } from "../../_lib/sample-data";
import { actionButtonStyles } from "../ui/action-button";
import { useSnippets, type SnippetDraft } from "./snippets-provider";

const EMPTY_DRAFT: SnippetDraft = {
  title: "",
  tags: ["React"],
  code: "",
  askMentor: true,
};

const labelStyles = "text-[13px] font-semibold text-navy";

export function SnippetComposer() {
  const { isComposerOpen, closeComposer, postSnippet } = useSnippets();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const canPost =
    draft.title.trim() !== "" && draft.code.trim() !== "" && draft.tags.length > 0;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isComposerOpen && !dialog.open) {
      dialog.showModal();
      titleRef.current?.focus();
    } else if (!isComposerOpen && dialog.open) {
      dialog.close();
    }
  }, [isComposerOpen]);

  function update(patch: Partial<SnippetDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function toggleTag(tag: string) {
    update({
      tags: draft.tags.includes(tag)
        ? draft.tags.filter((item) => item !== tag)
        : [...draft.tags, tag],
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPost) return;
    postSnippet(draft);
    setDraft(EMPTY_DRAFT);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="composer-title"
      onClose={closeComposer}
      // A click on the dialog element itself is a click on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) closeComposer();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-full max-w-155 overflow-y-auto rounded-[20px] bg-white text-slate-800 shadow-[0_30px_60px_-30px_rgb(12_20_70/0.6)] transition-[opacity,translate] duration-200 backdrop:bg-slate-900/45 starting:open:translate-y-4 starting:open:opacity-0 max-sm:mb-0 max-sm:max-h-[calc(100dvh-1.5rem)] max-sm:max-w-none max-sm:rounded-b-none"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4.5 p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="composer-title"
              className="font-jakarta text-[22px] leading-7 font-extrabold tracking-tight text-navy"
            >
              Post a snippet
            </h2>
            <p className="text-sm leading-5.25 text-slate-500 text-pretty">
              Get an instant AI review, then feedback from a mentor who knows
              your stack.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={closeComposer}
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors outline-hidden hover:bg-slate-200 focus-visible:ring-2 focus-visible:ring-brand/30"
          >
            <MaskIcon src="/icons/close.svg" className="size-3.5" />
          </button>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className={labelStyles}>Title</span>
          <input
            ref={titleRef}
            value={draft.title}
            onChange={(event) => update({ title: event.target.value })}
            placeholder="What does this code do, or where are you stuck?"
            maxLength={120}
            className={cn(controlStyles("md"), "px-3.5 text-slate-800")}
          />
        </label>

        <fieldset className="flex flex-col gap-2">
          <legend className={cn(labelStyles, "mb-2")}>Language and stack</legend>
          <div className="flex flex-wrap gap-2">
            {SNIPPET_TAGS.map((tag) => {
              const isSelected = draft.tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "cursor-pointer rounded-md border px-3 py-1 text-xs leading-4 font-semibold transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-brand/30",
                    isSelected
                      ? "border-sky-100 bg-sky-50 text-sky-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50",
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </fieldset>

        <label className="flex flex-col gap-1.5">
          <span className={labelStyles}>Code</span>
          <textarea
            value={draft.code}
            onChange={(event) => update({ code: event.target.value })}
            placeholder="// Paste your code here"
            spellCheck={false}
            className="min-h-37.5 resize-y rounded-lg border border-navy bg-navy px-3.5 py-3 font-mono text-[12.5px] leading-5 text-slate-200 outline-hidden transition placeholder:text-slate-400 focus:ring-3 focus:ring-brand/25"
          />
        </label>

        <div className="flex flex-col gap-2">
          <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-surface px-4 py-3.5">
            <span className="mt-0.75 flex">
              <Checkbox checked disabled readOnly className="disabled:cursor-default disabled:opacity-60" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-bold text-navy">AI review</span>
              <span className="text-[13px] leading-4.75 text-slate-500">
                Always included. Results in a few seconds.
              </span>
            </span>
          </label>
          <label
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors",
              draft.askMentor
                ? "border-brand bg-brand/4"
                : "border-slate-200 bg-white hover:border-slate-300",
            )}
          >
            <span className="mt-0.75 flex">
              <Checkbox
                checked={draft.askMentor}
                onChange={(event) => update({ askMentor: event.target.checked })}
              />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-bold text-navy">
                Ask a mentor to review
              </span>
              <span className="text-[13px] leading-4.75 text-slate-500">
                Matched to the stack you picked. Usually picked up within a day.
              </span>
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {canPost ? null : (
            <p id="composer-hint" className="mr-auto text-xs text-slate-400">
              Add a title, a language and your code to post.
            </p>
          )}
          <button
            type="button"
            onClick={closeComposer}
            className={actionButtonStyles({ size: "xl" })}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canPost}
            aria-describedby={canPost ? undefined : "composer-hint"}
            className={actionButtonStyles({ variant: "primary", size: "xl" })}
          >
            Post for review
          </button>
        </div>
      </form>
    </dialog>
  );
}

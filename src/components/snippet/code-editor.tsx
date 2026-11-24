"use client";

import { cpp } from "@codemirror/lang-cpp";
import { css } from "@codemirror/lang-css";
import { go } from "@codemirror/lang-go";
import { html } from "@codemirror/lang-html";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { php } from "@codemirror/lang-php";
import { python } from "@codemirror/lang-python";
import { rust } from "@codemirror/lang-rust";
import { sql } from "@codemirror/lang-sql";
import CodeMirror, { type Extension } from "@uiw/react-codemirror";
import { useMemo } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/icon";
import { SNIPPET_LANGUAGE_LABELS } from "@/constants/snippet";
import { cn } from "@/lib/cn";
import type { SnippetLanguage } from "@/types/snippet";

interface CodeEditorProps {
  id: string;
  value: string;
  language: SnippetLanguage | "";
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

function getLanguageExtension(language: SnippetLanguage | ""): Extension[] {
  switch (language) {
    case "javascript":
      return [javascript({ jsx: true })];
    case "typescript":
      return [javascript({ jsx: true, typescript: true })];
    case "python":
      return [python()];
    case "java":
      return [java()];
    case "cpp":
      return [cpp()];
    case "go":
      return [go()];
    case "rust":
      return [rust()];
    case "php":
      return [php()];
    case "sql":
      return [sql()];
    case "html":
      return [html()];
    case "css":
      return [css()];
    case "json":
      return [json()];
    default:
      return [];
  }
}

export function CodeEditor({
  id,
  value,
  language,
  disabled = false,
  invalid = false,
  describedBy,
  placeholder = "Paste or type your code snippet here...",
  onChange,
  onBlur,
}: CodeEditorProps) {
  const extensions = useMemo(() => getLanguageExtension(language), [language]);
  const lineCount = value ? value.split(/\r\n|\r|\n/).length : 0;
  const languageLabel = language
    ? SNIPPET_LANGUAGE_LABELS[language]
    : "Plain text";

  async function handlePasteFromClipboard() {
    if (disabled) return;
    try {
      const text = await navigator.clipboard.readText();
      if (!text) {
        toast.error("Your clipboard is empty.");
        return;
      }
      onChange(value ? `${value}\n${text}` : text);
    } catch {
      toast.error("Press Ctrl+V (or Cmd+V) inside the editor to paste your code.");
    }
  }

  return (
    <div
      data-invalid={invalid || undefined}
      className={cn(
        "overflow-hidden rounded-xl border border-slate-200 bg-white transition focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/15",
        invalid &&
          "border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-500/15",
        disabled && "opacity-60",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/70 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-brand-strong shadow-2xs">
            <Icon src="/icons/code.svg" size={14} />
            {languageLabel}
          </span>
          <span className="text-xs text-slate-500">
            {lineCount} {lineCount === 1 ? "line" : "lines"} ·{" "}
            {value.length.toLocaleString()} chars
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => void handlePasteFromClipboard()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition outline-hidden enabled:hover:border-brand-light enabled:hover:text-brand-strong focus-visible:ring-3 focus-visible:ring-brand/20 disabled:cursor-not-allowed"
          >
            <Icon src="/icons/document.svg" size={13} />
            Paste
          </button>
          {value ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange("")}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition outline-hidden enabled:hover:border-rose-200 enabled:hover:bg-rose-50 enabled:hover:text-rose-700 focus-visible:ring-3 focus-visible:ring-brand/20 disabled:cursor-not-allowed"
            >
              <Icon src="/icons/close.svg" size={13} />
              Clear
            </button>
          ) : null}
        </div>
      </div>

      <CodeMirror
        id={id}
        value={value}
        height="320px"
        editable={!disabled}
        placeholder={placeholder}
        extensions={extensions}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: true,
          bracketMatching: true,
          autocompletion: true,
          indentOnInput: true,
        }}
        className="text-sm [&_.cm-editor]:outline-hidden [&_.cm-gutters]:border-r [&_.cm-gutters]:border-slate-200/80 [&_.cm-gutters]:bg-slate-50/80 [&_.cm-gutters]:text-slate-400 [&_.cm-scroller]:font-mono"
      />
    </div>
  );
}

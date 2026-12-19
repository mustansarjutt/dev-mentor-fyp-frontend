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
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import CodeMirror, { EditorView, type Extension } from "@uiw/react-codemirror";
import { useMemo } from "react";
import { toast } from "sonner";
import { buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useTheme } from "@/components/ui/theme";
import { SNIPPET_LANGUAGE_LABELS } from "@/constants/snippet";
import { cn } from "@/lib/cn";
import type { SnippetLanguage } from "@/types/snippet";

interface CodeEditorProps {
  id: string;
  value: string;
  language: SnippetLanguage | "";
  height?: string;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

/* GitHub's Primer colours for the editor chrome and syntax tokens. */
const GITHUB_EDITOR_COLORS = {
  light: {
    fg: "#1f2328",
    muted: "#59636e",
    subtle: "#f6f8fa",
    border: "#d1d9e0",
    activeLine: "#818b9814",
    selection: "#0969da33",
    bracket: "#4ac26b40",
    keyword: "#cf222e",
    string: "#0a3069",
    constant: "#0550ae",
    entity: "#8250df",
    variable: "#953800",
    tag: "#116329",
  },
  dark: {
    fg: "#f0f6fc",
    muted: "#9198a1",
    subtle: "#151b23",
    border: "#3d444d",
    activeLine: "#656c761a",
    selection: "#388bfd40",
    bracket: "#3fb95040",
    keyword: "#ff7b72",
    string: "#a5d6ff",
    constant: "#79c0ff",
    entity: "#d2a8ff",
    variable: "#ffa657",
    tag: "#7ee787",
  },
};

function githubEditorTheme(mode: keyof typeof GITHUB_EDITOR_COLORS): Extension {
  const c = GITHUB_EDITOR_COLORS[mode];

  return [
    EditorView.theme(
      {
        "&": { color: c.fg, backgroundColor: "transparent" },
        ".cm-content": { caretColor: c.fg },
        ".cm-cursor, .cm-dropCursor": { borderLeftColor: c.fg },
        ".cm-gutters": {
          backgroundColor: c.subtle,
          color: c.muted,
          borderRight: `1px solid ${c.border}`,
        },
        ".cm-activeLine": { backgroundColor: c.activeLine },
        ".cm-activeLineGutter": { backgroundColor: c.activeLine, color: c.fg },
        "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
          { backgroundColor: c.selection },
        ".cm-selectionMatch": { backgroundColor: c.selection },
        "&.cm-focused .cm-matchingBracket": {
          backgroundColor: c.bracket,
          outline: "none",
        },
        ".cm-placeholder": { color: c.muted },
        ".cm-foldPlaceholder": {
          backgroundColor: c.subtle,
          border: `1px solid ${c.border}`,
          color: c.muted,
        },
        ".cm-tooltip": {
          backgroundColor: c.subtle,
          border: `1px solid ${c.border}`,
          color: c.fg,
        },
        ".cm-tooltip-autocomplete > ul > li[aria-selected]": {
          backgroundColor: c.selection,
          color: c.fg,
        },
      },
      { dark: mode === "dark" },
    ),
    syntaxHighlighting(
      HighlightStyle.define([
        { tag: t.comment, color: c.muted },
        { tag: [t.keyword, t.operator, t.modifier], color: c.keyword },
        { tag: [t.string, t.special(t.string), t.regexp], color: c.string },
        {
          tag: [t.number, t.bool, t.null, t.atom, t.attributeName],
          color: c.constant,
        },
        {
          tag: [t.function(t.variableName), t.function(t.propertyName)],
          color: c.entity,
        },
        { tag: [t.typeName, t.className, t.namespace], color: c.variable },
        { tag: t.tagName, color: c.tag },
        { tag: t.heading, color: c.constant, fontWeight: "bold" },
        { tag: t.link, color: c.string, textDecoration: "underline" },
        { tag: t.invalid, color: c.keyword },
      ]),
    ),
  ];
}

const githubLight = githubEditorTheme("light");
const githubDark = githubEditorTheme("dark");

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
  height = "320px",
  disabled = false,
  invalid = false,
  describedBy,
  placeholder = "Paste or type your code snippet here...",
  onChange,
  onBlur,
}: CodeEditorProps) {
  const extensions = useMemo(() => getLanguageExtension(language), [language]);
  const isDark = useTheme() === "dark";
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
        "overflow-hidden rounded-md border bg-gh-canvas transition focus-within:ring-3",
        invalid
          ? "border-gh-danger focus-within:ring-gh-danger/30"
          : "border-gh-border focus-within:border-gh-accent focus-within:ring-gh-accent/30",
        disabled && "opacity-60",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gh-border bg-gh-subtle px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-gh-border bg-gh-canvas px-2 py-0.5 text-xs font-semibold text-gh-fg">
            <Icon src="/icons/code.svg" size={14} className="text-gh-muted" />
            {languageLabel}
          </span>
          <span className="text-xs text-gh-muted">
            {lineCount} {lineCount === 1 ? "line" : "lines"} ·{" "}
            {value.length.toLocaleString()} chars
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => void handlePasteFromClipboard()}
            className={buttonStyles({ size: "sm" })}
          >
            <Icon src="/icons/document.svg" size={13} />
            Paste
          </button>
          {value ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange("")}
              className={buttonStyles({ variant: "danger", size: "sm" })}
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
        height={height}
        theme={isDark ? githubDark : githubLight}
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
        className="text-sm [&_.cm-editor]:outline-hidden [&_.cm-scroller]:font-mono"
      />
    </div>
  );
}

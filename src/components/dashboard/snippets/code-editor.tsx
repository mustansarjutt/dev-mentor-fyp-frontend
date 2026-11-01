"use client";

import { useEffect, useRef, useState } from "react";
import { Compartment, EditorState } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import {
  bracketMatching,
  HighlightStyle,
  indentOnInput,
  syntaxHighlighting,
  type LanguageSupport,
} from "@codemirror/language";
import { tags } from "@lezer/highlight";
import type { SnippetLanguage } from "@/lib/api-types";

const loadLanguage: Record<SnippetLanguage, () => Promise<LanguageSupport>> = {
  JAVASCRIPT: () =>
    import("@codemirror/lang-javascript").then((module) => module.javascript()),
  TYPESCRIPT: () =>
    import("@codemirror/lang-javascript").then((module) =>
      module.javascript({ typescript: true }),
    ),
  PYTHON: () =>
    import("@codemirror/lang-python").then((module) => module.python()),
  JAVA: () => import("@codemirror/lang-java").then((module) => module.java()),
  CPP: () => import("@codemirror/lang-cpp").then((module) => module.cpp()),
};

const theme = EditorView.theme(
  {
    "&": {
      height: "360px",
      backgroundColor: "#24292e",
      color: "#e1e4e8",
      fontSize: "14px",
    },
    "&.cm-focused": { outline: "2px solid #93c5fd", outlineOffset: "-2px" },
    ".cm-scroller": {
      overflow: "auto",
      fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
      lineHeight: "1.7",
    },
    ".cm-content": { padding: "12px 0", caretColor: "#ffffff" },
    ".cm-gutters": {
      backgroundColor: "#24292e",
      color: "#9da5b4",
      border: "none",
    },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 12px" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#ffffff0a" },
    ".cm-cursor": { borderLeftColor: "#ffffff" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection":
      { backgroundColor: "#385570" },
  },
  { dark: true },
);

const highlight = HighlightStyle.define([
  { tag: tags.keyword, color: "#f97583" },
  {
    tag: [
      tags.name,
      tags.deleted,
      tags.character,
      tags.propertyName,
      tags.macroName,
    ],
    color: "#e1e4e8",
  },
  { tag: [tags.function(tags.variableName), tags.labelName], color: "#b392f0" },
  {
    tag: [tags.color, tags.constant(tags.name), tags.standard(tags.name)],
    color: "#79b8ff",
  },
  { tag: [tags.definition(tags.name), tags.separator], color: "#e1e4e8" },
  {
    tag: [
      tags.typeName,
      tags.className,
      tags.number,
      tags.bool,
      tags.null,
      tags.atom,
    ],
    color: "#79b8ff",
  },
  {
    tag: [
      tags.operator,
      tags.operatorKeyword,
      tags.url,
      tags.escape,
      tags.regexp,
      tags.link,
    ],
    color: "#79b8ff",
  },
  { tag: [tags.string, tags.special(tags.string)], color: "#9ecbff" },
  { tag: tags.comment, color: "#9da5b4", fontStyle: "italic" },
  { tag: tags.invalid, color: "#fdaeb7" },
]);

type CodeEditorProps = {
  value: string;
  language: SnippetLanguage;
  onChange: (code: string) => void;
  disabled: boolean;
  error?: string;
  describedBy?: string;
};

export function CodeEditor({
  value,
  language,
  onChange,
  disabled,
  error,
  describedBy,
}: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const [initialValue] = useState(value);
  const [languageCompartment] = useState(() => new Compartment());
  const [editableCompartment] = useState(() => new Compartment());
  const [attributesCompartment] = useState(() => new Compartment());
  const [languageError, setLanguageError] = useState<string>();

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!host.current) return;
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initialValue,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightSpecialChars(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          highlightActiveLine(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          theme,
          syntaxHighlighting(highlight),
          languageCompartment.of([]),
          editableCompartment.of([]),
          attributesCompartment.of([]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged)
              onChangeRef.current(update.state.doc.toString());
          }),
        ],
      }),
    });
    editor.current = view;
    return () => {
      editor.current = null;
      view.destroy();
    };
  }, [
    initialValue,
    languageCompartment,
    editableCompartment,
    attributesCompartment,
  ]);

  useEffect(() => {
    let cancelled = false;
    const view = editor.current;
    view?.dispatch({ effects: languageCompartment.reconfigure([]) });
    loadLanguage[language]()
      .then((support) => {
        if (cancelled) return;
        view?.dispatch({ effects: languageCompartment.reconfigure(support) });
        setLanguageError(undefined);
      })
      .catch(() => {
        if (!cancelled)
          setLanguageError(
            "Syntax highlighting couldn't load. You can still write and submit your code.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [language, languageCompartment]);

  useEffect(() => {
    editor.current?.dispatch({
      effects: editableCompartment.reconfigure([
        EditorState.readOnly.of(disabled),
        EditorView.editable.of(!disabled),
      ]),
    });
  }, [disabled, editableCompartment]);

  useEffect(() => {
    editor.current?.dispatch({
      effects: attributesCompartment.reconfigure(
        EditorView.contentAttributes.of({
          id: "code",
          "aria-label": "Code",
          "aria-required": "true",
          "aria-invalid": error ? "true" : "false",
          ...(describedBy ? { "aria-describedby": describedBy } : {}),
          spellcheck: "false",
          autocapitalize: "off",
          autocorrect: "off",
        }),
      ),
    });
  }, [error, describedBy, attributesCompartment]);

  useEffect(() => {
    const view = editor.current;
    if (view && value !== view.state.doc.toString()) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: value },
      });
    }
  }, [value]);

  return (
    <>
      <div ref={host} className="min-w-0" />
      {languageError ? (
        <p role="status" className="px-4 pb-3 text-xs text-amber-200">
          {languageError}
        </p>
      ) : null}
    </>
  );
}

import "server-only";
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import type { SnippetLanguage } from "./api-types";

const SHIKI_LANGUAGES: Record<SnippetLanguage, string> = {
  JAVASCRIPT: "javascript",
  TYPESCRIPT: "typescript",
  PYTHON: "python",
  JAVA: "java",
  CPP: "cpp",
};

function createHighlighter() {
  return createHighlighterCore({
    engine: createJavaScriptRegexEngine(),
    themes: [import("@shikijs/themes/github-dark")],
    langs: [
      import("@shikijs/langs/javascript"),
      import("@shikijs/langs/typescript"),
      import("@shikijs/langs/python"),
      import("@shikijs/langs/java"),
      import("@shikijs/langs/cpp"),
    ],
  });
}

let highlighterPromise: ReturnType<typeof createHighlighter> | undefined;

export async function highlightCode(code: string, language: SnippetLanguage) {
  if (!Object.hasOwn(SHIKI_LANGUAGES, language)) return null;
  try {
    highlighterPromise ??= createHighlighter().catch((error) => {
      highlighterPromise = undefined;
      throw error;
    });
    const highlighter = await highlighterPromise;
    return highlighter.codeToHtml(code, {
      lang: SHIKI_LANGUAGES[language],
      theme: "github-dark",
    });
  } catch {
    return null;
  }
}

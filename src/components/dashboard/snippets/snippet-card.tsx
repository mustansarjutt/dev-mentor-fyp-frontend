import type { CodeSnippet } from "@/lib/api-types";
import { highlightCode } from "@/lib/highlight-code";
import { snippetLanguageLabel, SNIPPET_STATUS_LABELS } from "@/lib/snippets";
import { CopyCodeButton } from "./copy-code-button";

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export async function SnippetCard({ snippet }: { snippet: CodeSnippet }) {
  const html = await highlightCode(snippet.code, snippet.language);
  const date = snippet.submittedAt ?? snippet.createdAt;
  const statusColor =
    snippet.status === "COMPLETED"
      ? "bg-emerald-50 text-emerald-700"
      : snippet.status === "REJECTED"
        ? "bg-rose-50 text-rose-700"
        : "bg-sky-50 text-sky-700";

  return (
    <article className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-md bg-brand-deep/10 px-2.5 py-1 text-brand-deep">
            {snippetLanguageLabel(snippet.language)}
          </span>
          <span className={`rounded-md px-2.5 py-1 ${statusColor}`}>
            {SNIPPET_STATUS_LABELS[snippet.status] ?? snippet.status}
          </span>
          <time dateTime={date} className="font-normal text-slate-500">
            {dateFormat.format(new Date(date))}
          </time>
        </div>
        <h2 className="font-jakarta text-lg font-bold text-navy wrap-anywhere">
          {snippet.title}
        </h2>
        <p className="text-sm leading-6 whitespace-pre-wrap text-slate-600 wrap-anywhere">
          {snippet.description}
        </p>
      </div>
      <details className="border-t border-slate-200">
        <summary className="cursor-pointer px-5 py-3 text-sm font-semibold text-brand outline-hidden hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand sm:px-6">
          View code <span className="sr-only">for {snippet.title}</span>
        </summary>
        <div className="min-w-0 bg-[#24292e]">
          <div className="flex min-h-13 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
            <span className="text-xs text-slate-300">
              {snippetLanguageLabel(snippet.language)}
            </span>
            <CopyCodeButton code={snippet.code} />
          </div>
          <div
            role="region"
            aria-label={`Code for ${snippet.title}`}
            tabIndex={0}
            className="max-h-90 overflow-auto text-sm leading-6 text-[#e1e4e8] outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-300 [&_pre]:min-w-max [&_pre]:p-4 [&_code]:font-mono"
          >
            {html ? (
              <div dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <pre>
                <code>{snippet.code}</code>
              </pre>
            )}
          </div>
        </div>
      </details>
    </article>
  );
}

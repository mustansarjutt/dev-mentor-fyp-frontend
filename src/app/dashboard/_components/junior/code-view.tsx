import { MaskIcon } from "@/components/ui/mask-icon";
import { cn } from "@/lib/cn";
import type { Mentor, ReviewNote } from "../../_lib/sample-data";
import { Avatar } from "../ui/avatar";

type TokenKind = "keyword" | "string" | "comment" | "function" | "number" | "text";

const TOKEN_STYLES: Record<TokenKind, string> = {
  keyword: "text-ice",
  string: "text-brand-light",
  comment: "text-slate-400",
  function: "text-white",
  number: "text-ice",
  text: "text-slate-300",
};

const KEYWORDS = new Set(
  "export function const let var return if else try catch while for in of new async await import from def class SELECT FROM WHERE GROUP BY ORDER AS DISTINCT AND null true false None".split(
    " ",
  ),
);

// Comments, strings, numbers, words, then any single character, so every
// character of the line lands in some token.
const TOKEN_PATTERN =
  /(\/\/.*$|#\s.*$)|("[^"]*"|'[^']*'|`[^`]*`)|(\d+)|([A-Za-z_$][\w$]*)|(\s+|.)/g;

/** A rough highlighter that is good enough for short review snippets. */
function tokenize(line: string) {
  const tokens: Array<{ text: string; kind: TokenKind }> = [];

  for (const match of line.matchAll(TOKEN_PATTERN)) {
    const [text, comment, string, number, word] = match;
    let kind: TokenKind = "text";
    if (comment) kind = "comment";
    else if (string) kind = "string";
    else if (number) kind = "number";
    else if (word && KEYWORDS.has(word)) kind = "keyword";
    else if (word && line[match.index + text.length] === "(") kind = "function";

    const last = tokens.at(-1);
    if (last?.kind === kind) last.text += text;
    else tokens.push({ text, kind });
  }
  return tokens;
}

function noteDot(note: ReviewNote) {
  if (note.kind === "Bug") return "bg-rose-500";
  return note.author === "mentor" ? "bg-brand" : "bg-brand-light";
}

type CodeViewProps = {
  code: string;
  /** The notes to show inline, below the line each one is about. */
  notes: ReviewNote[];
  mentor: Mentor | null;
};

export function CodeView({ code, notes, mentor }: CodeViewProps) {
  return (
    <div
      role="region"
      aria-label="Code with review notes"
      tabIndex={0}
      className="overflow-x-auto rounded-xl bg-navy py-3 font-mono text-[12.5px] leading-5.25 outline-hidden focus-visible:ring-4 focus-visible:ring-brand/25"
    >
      {code.split("\n").map((line, index) => {
        const lineNumber = index + 1;
        const lineNotes = notes.filter((note) => note.line === lineNumber);
        const hasBug = lineNotes.some((note) => note.kind === "Bug");

        return (
          <div key={index}>
            <div
              className={cn(
                "flex w-max min-w-full",
                hasBug
                  ? "bg-rose-500/16"
                  : lineNotes.length > 0 && "bg-ice/10",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "w-11 shrink-0 pr-3.5 text-right select-none",
                  lineNotes.length > 0 ? "text-ice" : "text-ice/40",
                )}
              >
                {lineNumber}
              </span>
              <code className="pr-4 whitespace-pre text-slate-300">
                {tokenize(line).map((token, tokenIndex) => (
                  <span key={tokenIndex} className={TOKEN_STYLES[token.kind]}>
                    {token.text}
                  </span>
                ))}
              </code>
            </div>
            {lineNotes.map((note) => (
              <NoteCard key={`${note.author}-${note.kind}-${note.text}`} note={note} mentor={mentor} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function NoteCard({ note, mentor }: { note: ReviewNote; mentor: Mentor | null }) {
  const byMentor = note.author === "mentor" && mentor;

  return (
    <div className="mt-1.5 mr-4 mb-2.5 ml-11 flex max-w-140 flex-col gap-1.5 rounded-[10px] bg-white px-3 py-2.5 font-sans">
      <div className="flex flex-wrap items-center gap-2">
        {byMentor ? (
          <>
            <Avatar initials={mentor.initials} tone={mentor.tone} size="xs" />
            <span className="text-[12.5px] font-bold text-navy">{mentor.name}</span>
          </>
        ) : (
          <>
            <span className="flex size-5.5 items-center justify-center rounded-md bg-brand/10 text-brand">
              <MaskIcon src="/icons/code.svg" className="size-3.25" />
            </span>
            <span className="text-[12.5px] font-bold text-navy">AI review</span>
          </>
        )}
        <span className="inline-flex items-center gap-1.25 text-xs font-semibold text-slate-600">
          <span aria-hidden className={cn("size-1.5 rounded-full", noteDot(note))} />
          {note.kind}
        </span>
        <span className="text-xs text-slate-400">Line {note.line}</span>
      </div>
      <p className="text-[13px] leading-4.75 text-slate-700 text-pretty">{note.text}</p>
    </div>
  );
}

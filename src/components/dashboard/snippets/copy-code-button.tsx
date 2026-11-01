"use client";

import { useEffect, useRef, useState } from "react";

export function CopyCodeButton({ code }: { code: string }) {
  const [feedback, setFeedback] = useState<{ code: string; message: string }>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const attempt = useRef({ revision: 0 });

  useEffect(() => {
    const state = attempt.current;
    return () => {
      clearTimeout(timer.current);
      state.revision++;
    };
  }, [code]);

  async function copy() {
    const currentAttempt = ++attempt.current.revision;
    clearTimeout(timer.current);
    let message: string;
    try {
      await navigator.clipboard.writeText(code);
      message = "Copied!";
    } catch {
      message = "Couldn't copy. Select the code and copy it manually.";
    }
    if (currentAttempt !== attempt.current.revision) return;
    setFeedback({ code, message });
    timer.current = setTimeout(() => setFeedback(undefined), 4000);
  }

  return (
    <div className="flex items-center gap-3">
      <span role="status" className="max-w-52 text-xs text-slate-300">
        {feedback?.code === code ? feedback.message : undefined}
      </span>
      <button
        type="button"
        onClick={copy}
        disabled={!code}
        className="shrink-0 cursor-pointer rounded-md border border-white/20 px-3 py-1.5 text-xs font-semibold text-slate-100 outline-hidden hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Copy code
      </button>
    </div>
  );
}

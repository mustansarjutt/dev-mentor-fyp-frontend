"use client";

import {
  useRef,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/cn";

type OtpInputProps = {
  value: string[];
  onChange: (value: string[]) => void;
  invalid?: boolean;
  describedBy?: string;
  autoFocus?: boolean;
};

export function OtpInput({
  value,
  onChange,
  invalid,
  describedBy,
  autoFocus,
}: OtpInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  function focusBox(index: number) {
    const input =
      inputs.current[Math.min(Math.max(index, 0), value.length - 1)];
    input?.focus();
    input?.select();
  }

  function fillFrom(start: number, digits: string) {
    const next = [...value];
    let index = start;
    for (const digit of digits) {
      if (index >= next.length) break;
      next[index] = digit;
      index += 1;
    }
    onChange(next);
    focusBox(index);
  }

  function handleChange(index: number, event: ChangeEvent<HTMLInputElement>) {
    const digits = event.target.value.replace(/\D/g, "");
    if (!digits) {
      onChange(value.map((digit, i) => (i === index ? "" : digit)));
      return;
    }
    const previous = value[index];
    const incoming =
      digits.length === 2 && previous
        ? digits.replace(previous, "") || previous
        : digits;
    fillFrom(index, incoming);
  }

  function handleKeyDown(
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace" && !value[index] && index > 0) {
      event.preventDefault();
      onChange(value.map((digit, i) => (i === index - 1 ? "" : digit)));
      focusBox(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + 1);
    }
  }

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const digits = event.clipboardData.getData("text").replace(/\D/g, "");
    if (digits) fillFrom(index, digits);
  }

  return (
    <div className="flex justify-between gap-2">
      {value.map((digit, index) => (
        <div key={index} className="aspect-square max-w-16 min-w-0 flex-1">
          <input
            ref={(element) => {
              inputs.current[index] = element;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            autoFocus={autoFocus && index === 0}
            aria-label={`Digit ${index + 1} of ${value.length}`}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            value={digit}
            onChange={(event) => handleChange(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
            onFocus={(event) => event.target.select()}
            className={cn(
              "size-full rounded-xl border-2 bg-white text-center text-xl font-semibold text-slate-700 caret-slate-700 transition outline-hidden focus:border-brand focus:ring-4 focus:ring-brand/10 sm:text-2xl",
              digit ? "border-brand" : "border-brand-light",
            )}
          />
        </div>
      ))}
    </div>
  );
}

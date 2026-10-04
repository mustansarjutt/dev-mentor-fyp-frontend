"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

const TECH_OPTIONS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Vue.js",
  "Angular",
  "Node.js",
  "Express",
  "Python",
  "Django",
  "Java",
  "Spring Boot",
  "C#",
  ".NET",
  "Go",
  "PHP",
  "Flutter",
  "React Native",
  "SQL",
  "MongoDB",
  "AWS",
  "Docker",
];

type TechStackSelectProps = {
  id: string;
  value: string[];
  onChange: (value: string[]) => void;
  describedBy?: string;
};

export function TechStackSelect({
  id,
  value,
  onChange,
  describedBy,
}: TechStackSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelId = `${id}-options`;

  useEffect(() => {
    if (!isOpen) return;
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node))
        setIsOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  function toggleTech(tech: string) {
    onChange(
      value.includes(tech)
        ? value.filter((item) => item !== tech)
        : [...value, tech],
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
      toggleRef.current?.focus();
    }
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <div
        className={cn(
          "flex min-h-11 items-center gap-2 rounded-lg border bg-white px-3 py-2 transition",
          isOpen
            ? "border-brand ring-3 ring-brand/15"
            : "border-slate-200 focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/15",
        )}
      >
        <ul
          aria-label="Selected technologies"
          className="flex flex-wrap gap-2 empty:hidden"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {value.map((tech) => (
              <motion.li
                key={tech}
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-1.5 rounded-md border border-sky-100 bg-sky-50 px-3 py-1 text-xs leading-4 font-semibold text-sky-700"
              >
                {tech}
                <button
                  type="button"
                  aria-label={`Remove ${tech}`}
                  onClick={() => toggleTech(tech)}
                  className="-m-0.5 flex cursor-pointer rounded-sm p-0.5 outline-hidden hover:bg-sky-100 focus-visible:ring-2 focus-visible:ring-sky-700/40"
                >
                  <Icon src="/icons/close.svg" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <button
          ref={toggleRef}
          id={id}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-describedby={describedBy}
          onClick={() => setIsOpen((open) => !open)}
          className="flex min-h-6 flex-1 cursor-pointer items-center justify-between gap-2 self-stretch text-left text-sm leading-5 text-slate-400 outline-hidden"
        >
          <span>{value.length === 0 ? "Select your tech stack" : null}</span>
          <motion.span
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="flex pr-1"
          >
            <Icon src="/icons/chevron-down-sm.svg" />
          </motion.span>
        </button>
      </div>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-x-0 top-full z-20 mt-2 rounded-lg border border-slate-200 bg-white p-3 shadow-[0_12px_32px_-8px_rgb(18_34_84/0.18)]"
          >
            <p className="pb-2.5 text-xs leading-4 font-semibold text-slate-500">
              Pick the technologies you can mentor in
            </p>
            <div className="flex flex-wrap gap-2">
              {TECH_OPTIONS.map((tech) => {
                const isSelected = value.includes(tech);
                return (
                  <button
                    key={tech}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleTech(tech)}
                    className={cn(
                      "cursor-pointer rounded-md border px-3 py-1 text-xs leading-4 font-semibold transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-brand/30",
                      isSelected
                        ? "border-sky-100 bg-sky-50 text-sky-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50",
                    )}
                  >
                    {tech}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

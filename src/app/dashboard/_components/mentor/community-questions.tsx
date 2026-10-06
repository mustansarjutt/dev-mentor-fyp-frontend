"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { formatList, plural } from "../../_lib/format";
import {
  OPEN_QUESTIONS,
  YOUR_ANSWERS,
  type Answer,
  type Question,
} from "../../_lib/sample-data";
import { actionButtonStyles } from "../ui/action-button";
import { Avatar } from "../ui/avatar";
import { SectionCard, SectionHeader } from "../ui/section-card";
import { SegmentedTabs } from "../ui/segmented-tabs";
import { Tag } from "../ui/tag";

type Tab = "open" | "mine";

const rowStyles = "flex flex-col gap-2 border-t border-slate-100 py-4";

export function CommunityQuestions({ expertise }: { expertise: string[] }) {
  const [tab, setTab] = useState<Tab>("open");
  const [answers, setAnswers] = useState(YOUR_ANSWERS);
  const [answeredIds, setAnsweredIds] = useState<string[]>([]);
  const [answeringId, setAnsweringId] = useState<string | null>(null);

  function postAnswer(question: Question, text: string) {
    const answer: Answer = {
      id: `answer-${question.id}`,
      title: question.title,
      excerpt: text,
      tags: question.tags,
      helpfulCount: 0,
      answeredLabel: "just now",
    };
    setAnswers((current) => [answer, ...current]);
    setAnsweredIds((ids) => [...ids, question.id]);
    setAnsweringId(null);
  }

  return (
    <SectionCard id="community" aria-labelledby="community-title">
      <SectionHeader
        titleId="community-title"
        title="Community"
        description={
          expertise.length > 0
            ? `Questions from developers in ${formatList(expertise.slice(0, 3))}.`
            : "Questions from developers across DevMentor."
        }
        action={
          <SegmentedTabs
            label="Community view"
            value={tab}
            onChange={setTab}
            options={[
              { value: "open", label: "Open questions", count: OPEN_QUESTIONS.length },
              { value: "mine", label: "Your answers", count: answers.length },
            ]}
          />
        }
      />

      <ul className="flex flex-col px-4 pb-2 sm:px-6">
        {tab === "open"
          ? OPEN_QUESTIONS.map((question) => (
              <QuestionRow
                key={question.id}
                question={question}
                isAnswered={answeredIds.includes(question.id)}
                isAnswering={answeringId === question.id}
                onAnswer={() => setAnsweringId(question.id)}
                onCancel={() => setAnsweringId(null)}
                onPost={(text) => postAnswer(question, text)}
              />
            ))
          : answers.map((answer) => <AnswerRow key={answer.id} answer={answer} />)}
      </ul>
    </SectionCard>
  );
}

type QuestionRowProps = {
  question: Question;
  isAnswered: boolean;
  isAnswering: boolean;
  onAnswer: () => void;
  onCancel: () => void;
  onPost: (text: string) => void;
};

function QuestionRow({
  question,
  isAnswered,
  isAnswering,
  onAnswer,
  onCancel,
  onPost,
}: QuestionRowProps) {
  const replies = question.replies + (isAnswered ? 1 : 0);

  return (
    <li className={rowStyles}>
      <p className="flex flex-wrap items-center gap-2">
        <Avatar initials={question.author.initials} tone={question.author.tone} size="sm" />
        <span className="text-[13px] font-semibold text-navy">{question.author.name}</span>
        <span className="text-[12.5px] text-slate-400">
          Junior developer · {question.timeLabel}
        </span>
        {question.mentionsYou ? (
          <span className="rounded-full bg-brand px-2.25 py-0.5 text-[11px] font-semibold text-white">
            Mentioned you
          </span>
        ) : null}
      </p>
      <h3 className="text-[15px] leading-5.5 font-bold text-navy text-pretty">
        {question.title}
      </h3>
      <p className="text-[13.5px] leading-5.25 text-slate-600 text-pretty">
        {question.excerpt}
      </p>
      <div className="mt-0.5 flex flex-wrap items-center gap-2">
        {question.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
        <span className="text-[12.5px] text-slate-500">{plural(replies, "reply", "replies")}</span>
        <span className="flex-1" />
        {isAnswered ? (
          <span className="inline-flex h-6.5 items-center gap-1.5 rounded-full border border-sky-100 bg-sky-50 pr-2.5 pl-1.25 text-xs font-semibold text-sky-700">
            <span className="flex size-4 items-center justify-center rounded-full bg-brand">
              <Icon src="/icons/check.svg" size={10} className="text-white" />
            </span>
            You answered
          </span>
        ) : isAnswering ? null : (
          <button type="button" onClick={onAnswer} className={actionButtonStyles({ size: "sm" })}>
            Answer
          </button>
        )}
      </div>
      {isAnswering ? (
        <AnswerForm questionTitle={question.title} onCancel={onCancel} onPost={onPost} />
      ) : null}
    </li>
  );
}

type AnswerFormProps = {
  questionTitle: string;
  onCancel: () => void;
  onPost: (text: string) => void;
};

function AnswerForm({ questionTitle, onCancel, onPost }: AnswerFormProps) {
  const [text, setText] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (text.trim()) onPost(text.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="mt-1.5 flex flex-col gap-2.5">
      <textarea
        autoFocus
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-label={`Your answer to “${questionTitle}”`}
        placeholder="Share what you'd do and why…"
        className="min-h-22 resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-5 text-slate-800 outline-hidden transition placeholder:text-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/15"
      />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={actionButtonStyles()}>
          Cancel
        </button>
        <button
          type="submit"
          disabled={!text.trim()}
          className={actionButtonStyles({ variant: "primary" })}
        >
          Post answer
        </button>
      </div>
    </form>
  );
}

function AnswerRow({ answer }: { answer: Answer }) {
  return (
    <li className={rowStyles}>
      <h3 className="text-[15px] leading-5.5 font-bold text-navy text-pretty">
        {answer.title}
      </h3>
      <p className="text-[13.5px] leading-5.25 text-slate-600 text-pretty">
        {answer.excerpt}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {answer.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
        <span className="text-[12.5px] text-slate-500">
          Answered {answer.answeredLabel}
        </span>
        <span className="flex-1" />
        {answer.helpfulCount > 0 ? (
          <span className="text-[13px] font-semibold text-brand">
            {answer.helpfulCount} found this helpful
          </span>
        ) : null}
      </div>
    </li>
  );
}

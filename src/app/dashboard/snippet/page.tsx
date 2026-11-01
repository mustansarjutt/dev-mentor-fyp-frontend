import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonStyles } from "@/components/common/button";
import { DashboardCover} from "@/components/dashboard/dashboard-cover";
import { SnippetCard } from "@/components/dashboard/snippets/snippet-card";
import { Icon } from "@/components/common/icon";
import { getMyCodeSnippets } from "@/lib/api";
import { ApiError } from "@/lib/api-errors";
import { parseSnippetPage } from "@/lib/snippets";
import { loadViewer } from "@/lib/viewer";

export const metadata: Metadata = {
  title: "Snippets",
};

export default async function SnippetPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const viewer = await loadViewer();
  const page = parseSnippetPage((await searchParams).page);
  const { data: snippets, meta } = await getMyCodeSnippets(page).catch(
    (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) redirect("/login");
      throw error;
    },
  );
  if (page > Math.max(1, meta.totalPages)) {
    redirect(`/dashboard/snippet?page=${Math.max(1, meta.totalPages)}`);
  }

  return (
    <DashboardCover
      viewer={viewer}
      current="/dashboard/snippet"
      eyebrow="Workspace"
      title="Your snippets"
      subtitle="Keep your code snippets and review feedback in one place."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {meta.total} {meta.total === 1 ? "snippet" : "snippets"}
        </p>
        <Link
          href="/dashboard/snippet/new"
          prefetch={false}
          className={buttonStyles({ variant: "primary" })}
        >
          <Icon src="/icons/code.svg" /> Post a snippet
        </Link>
      </div>
      {snippets.length ? (
        <section
          aria-label="Your saved snippets"
          className="flex min-w-0 flex-col gap-4"
        >
          {snippets.map((snippet) => (
            <SnippetCard key={snippet.id} snippet={snippet} />
          ))}
        </section>
      ) : (
        <section
          aria-labelledby="snippets-title"
          className="flex flex-col items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm sm:px-6 sm:py-16"
        >
          <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-deep/10 text-brand-deep">
            <Icon src="/icons/code.svg" size={28} />
          </span>
          <div className="flex max-w-sm flex-col gap-2">
            <h2
              id="snippets-title"
              className="font-jakarta text-lg font-bold text-navy sm:text-xl"
            >
              Your first snippet starts here
            </h2>
            <p className="text-sm leading-6 text-slate-500">
              Post some code to keep your snippets and their review status in
              one place.
            </p>
          </div>
        </section>
      )}
      {meta.totalPages > 1 ? (
        <nav
          aria-label="Snippet pagination"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          {page > 1 ? (
            <Link
              href={`/dashboard/snippet?page=${page - 1}`}
              className={buttonStyles()}
            >
              Previous
            </Link>
          ) : (
            <span aria-disabled="true" className="px-4 text-sm text-slate-400">
              Previous
            </span>
          )}
          <p className="text-sm text-slate-500">
            Page {page} of {meta.totalPages}
          </p>
          {page < meta.totalPages ? (
            <Link
              href={`/dashboard/snippet?page=${page + 1}`}
              className={buttonStyles()}
            >
              Next
            </Link>
          ) : (
            <span aria-disabled="true" className="px-4 text-sm text-slate-400">
              Next
            </span>
          )}
        </nav>
      ) : null}
    </DashboardCover>
  );
}

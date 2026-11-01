import type { Metadata } from "next";
import { DashboardCover } from "@/components/dashboard/dashboard-cover";
import { SnippetForm } from "@/components/dashboard/snippets/snippet-form";
import { loadViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Post a snippet" };

export default async function NewSnippetPage() {
  const viewer = await loadViewer();
  return (
    <DashboardCover
      viewer={viewer}
      current="/dashboard/snippet"
      eyebrow="Workspace"
      title="Post a snippet"
      subtitle="Share your code and tell us what you would like reviewed."
    >
      <SnippetForm />
    </DashboardCover>
  );
}

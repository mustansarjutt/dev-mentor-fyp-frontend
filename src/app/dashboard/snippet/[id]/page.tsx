import type { Metadata } from "next";
import { SnippetDetailView } from "@/components/snippet/snippet-detail-view";

export const metadata: Metadata = {
  title: "Snippet Details | DevMentor",
};

export default async function SnippetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SnippetDetailView key={id} snippetId={id} />;
}

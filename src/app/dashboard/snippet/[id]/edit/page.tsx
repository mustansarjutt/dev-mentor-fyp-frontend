import type { Metadata } from "next";
import { EditSnippet } from "@/components/snippet/edit-snippet";

export const metadata: Metadata = {
  title: "Edit Snippet | DevMentor",
};

export default async function EditSnippetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditSnippet key={id} snippetId={id} />;
}

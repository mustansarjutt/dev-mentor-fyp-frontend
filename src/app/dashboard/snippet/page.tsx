import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { CreateSnippetForm } from "@/components/snippet/create-snippet-form";
import { FadeIn } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Snippet | DevMentor",
};

export default function SnippetPage() {
  return (
    <FadeIn className="mx-auto w-full max-w-5xl">
      <DashboardHeader
        title="Snippets"
        description="Manage and share your code snippets."
      />
      <CreateSnippetForm />
    </FadeIn>
  );
}

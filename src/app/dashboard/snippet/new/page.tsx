import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { CreateSnippetForm } from "@/components/snippet/create-snippet-form";
import { FadeIn } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Post a Snippet | DevMentor",
};

export default function NewSnippetPage() {
  return (
    <FadeIn className="mx-auto w-full max-w-5xl">
      <DashboardHeader
        title="Post a snippet"
        description="Share your code and describe what you would like reviewed."
      />
      <CreateSnippetForm />
    </FadeIn>
  );
}

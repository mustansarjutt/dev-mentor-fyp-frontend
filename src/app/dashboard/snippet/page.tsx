import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { MySnippets } from "@/components/snippet/my-snippets";
import { FadeIn } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Snippets | DevMentor",
};

export default function SnippetPage() {
  return (
    <FadeIn className="mx-auto w-full max-w-5xl">
      <DashboardHeader
        title="Snippets"
        description="View your past posted code snippets and their review status."
      />
      <MySnippets />
    </FadeIn>
  );
}

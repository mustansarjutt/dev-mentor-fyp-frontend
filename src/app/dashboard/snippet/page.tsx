import type { Metadata } from "next";
import { Snippets } from "@/components/snippet/snippets";

export const metadata: Metadata = {
  title: "Snippets | DevMentor",
};

export default function SnippetPage() {
  return <Snippets />;
}

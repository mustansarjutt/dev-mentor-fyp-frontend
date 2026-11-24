import { redirect } from "next/navigation";

export default function RedirectNewSnippetPage() {
  redirect("/dashboard/snippet/new");
}

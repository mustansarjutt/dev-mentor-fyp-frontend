"use client";

import {
  DashboardHeader,
  useDashboard,
} from "@/components/dashboard/dashboard-shell";
import { FadeIn } from "@/components/ui/motion";
import { MentorSnippets } from "./mentor-snippets";
import { MySnippets } from "./my-snippets";

export function Snippets() {
  const { user } = useDashboard();
  const isMentor = user.role === "SENIOR_MENTOR";

  return (
    <FadeIn className="mx-auto w-full max-w-5xl">
      {isMentor ? (
        <>
          <DashboardHeader
            title="Pick snippets"
            description="Pick snippets as per your expertise and help juniors"
          />
          <MentorSnippets />
        </>
      ) : (
        <>
          <DashboardHeader
            title="Snippets"
            description="View your past posted code snippets and their review status."
          />
          <MySnippets />
        </>
      )}
    </FadeIn>
  );
}

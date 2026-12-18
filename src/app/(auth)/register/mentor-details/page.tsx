import type { Metadata } from "next";
import { MentorDetailsForm } from "@/components/auth/mentor-details-form";

export const metadata: Metadata = {
  title: "Mentor details",
};

export default function MentorDetailsPage() {
  return <MentorDetailsForm />;
}

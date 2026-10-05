import type { Metadata } from "next";
import { MentorDetailsForm } from "../_components/mentor-details-form";

export const metadata: Metadata = {
  title: "Mentor details",
};

export default function MentorDetailsPage() {
  return <MentorDetailsForm />;
}

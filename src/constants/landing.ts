import type { Path } from "@/types/landing";

export const STEPS = [
  {
    icon: "/icons/document.svg",
    title: "Share your code",
    description:
      "Submit a snippet, a file or a link to the repository you're working on. Any project, any stage.",
  },
  {
    icon: "/icons/code.svg",
    title: "Get an instant AI review",
    description:
      "AI flags bugs, code smells and risky patterns in seconds, and explains why each one matters.",
  },
  {
    icon: "/icons/user.svg",
    title: "Grow with a mentor",
    description:
      "Experienced developers look deeper into your work and help you decide what to learn next.",
  },
];

export const PATHS: Path[] = [
  {
    role: "junior",
    icon: "/icons/code.svg",
    title: "Junior Developer",
    description: "Get your code reviewed by AI and experienced developers.",
    points: [
      "Instant AI reviews that explain every suggestion",
      "Feedback from mentors who know your stack",
      "A clear next step after every review",
    ],
    cta: "Join as a developer",
  },
  {
    role: "mentor",
    icon: "/icons/shield.svg",
    title: "Senior Mentor",
    description: "Guide junior developers. Requires admin verification.",
    points: [
      "Review code in the technologies you know best",
      "Share your experience where it makes a difference",
      "Build a verified mentor profile",
    ],
    cta: "Apply as a mentor",
  },
];

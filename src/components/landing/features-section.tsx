import { Reveal } from "@/components/ui/motion";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "./section-heading";

const FEATURES = [
  {
    icon: "/icons/code.svg",
    color: "text-gh-accent",
    title: "AI code review",
    description:
      "Catch bugs, code smells and risky patterns early, with a plain-English explanation for every suggestion.",
  },
  {
    icon: "/icons/shield.svg",
    color: "text-gh-success",
    title: "Verified mentors",
    description:
      "Every mentor's experience and profile is checked by our admin team before they can review your code.",
  },
  {
    icon: "/icons/clock.svg",
    color: "text-gh-attention",
    title: "Fast turnaround",
    description:
      "AI feedback arrives in seconds, so you keep your momentum while a mentor takes a deeper look.",
  },
  {
    icon: "/icons/user.svg",
    color: "text-gh-done",
    title: "Matched to your stack",
    description:
      "Mentors list the technologies they know best, so your code is reviewed by someone who uses the same tools.",
  },
  {
    icon: "/icons/document.svg",
    color: "text-gh-accent",
    title: "Actionable reports",
    description:
      "Clear, structured feedback you can come back to any time and turn into your next commit.",
  },
  {
    icon: "/icons/github.svg",
    color: "text-gh-fg",
    title: "GitHub friendly",
    description:
      "Sign up with GitHub and share code straight from the repositories you already work in.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8 lg:py-32"
    >
      <SectionHeading
        eyebrow="Why DevMentor"
        title="Built for learning, feedback and"
        highlight="better code"
        description="Everything you need to turn code reviews into real progress, in one place."
      />

      <Reveal className="mx-auto mt-14 max-w-6xl">
        <ul className="grid gap-px overflow-hidden rounded-2xl border border-gh-border bg-gh-border sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <li
              key={feature.title}
              className="group bg-gh-canvas p-8 transition-colors duration-300 hover:bg-gh-subtle"
            >
              <span className="flex size-11 items-center justify-center rounded-xl border border-gh-border bg-gh-subtle transition-colors duration-300 group-hover:bg-gh-canvas">
                <Icon src={feature.icon} size={22} className={feature.color} />
              </span>
              <h3 className="mt-5 text-base font-bold text-gh-fg">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-gh-muted">
                {feature.description}
              </p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

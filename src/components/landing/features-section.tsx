import { Reveal } from "@/components/common/motion";
import { Icon } from "@/components/common/icon";
import { SectionHeading } from "./section-heading";

const FEATURES = [
  {
    icon: "/icons/code.svg",
    title: "AI code review",
    description:
      "Catch bugs, code smells and risky patterns early, with a plain-English explanation for every suggestion.",
  },
  {
    icon: "/icons/shield.svg",
    title: "Verified mentors",
    description:
      "Every mentor's experience and profile is checked by our admin team before they can review your code.",
  },
  {
    icon: "/icons/clock.svg",
    title: "Fast turnaround",
    description:
      "AI feedback arrives in seconds, so you keep your momentum while a mentor takes a deeper look.",
  },
  {
    icon: "/icons/user.svg",
    title: "Matched to your stack",
    description:
      "Mentors list the technologies they know best, so your code is reviewed by someone who uses the same tools.",
  },
  {
    icon: "/icons/document.svg",
    title: "Actionable reports",
    description:
      "Clear, structured feedback you can come back to any time and turn into your next commit.",
  },
  {
    icon: "/icons/github.svg",
    title: "GitHub friendly",
    description:
      "Sign up with GitHub and share code straight from the repositories you already work in.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8 lg:py-28"
    >
      <SectionHeading
        eyebrow="Why DevMentor"
        title="Built for learning, feedback and better code"
        description="Everything you need to turn code reviews into real progress, in one place."
      />

      <ul className="mx-auto mt-14 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, index) => (
          <li key={feature.title}>
            <Reveal delay={(index % 3) * 0.1} className="h-full">
              <div className="group h-full rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_24px_48px_-28px_rgb(18_34_84/0.45)]">
                <span className="flex size-12 items-center justify-center rounded-xl bg-brand/10 transition-colors duration-300 group-hover:bg-brand">
                  <Icon
                    src={feature.icon}
                    size={24}
                    className="text-brand transition-colors duration-300 group-hover:text-white"
                  />
                </span>
                <h3 className="mt-5 text-base font-bold text-navy">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {feature.description}
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

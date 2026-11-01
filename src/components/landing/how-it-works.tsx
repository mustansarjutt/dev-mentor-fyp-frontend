import { Reveal } from "@/components/common/motion";
import { Icon } from "@/components/common/icon";
import { SectionHeading } from "./section-heading";

const STEPS = [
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

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8 lg:py-28"
    >
      <SectionHeading
        eyebrow="How it works"
        title="From first commit to confident developer"
        description="Three simple steps between writing code and knowing exactly how to make it better."
      />

      <ol className="mx-auto mt-14 grid max-w-6xl gap-6 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <Reveal delay={index * 0.12} className="h-full">
              <div className="group h-full rounded-2xl border-2 border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_24px_48px_-28px_rgb(18_34_84/0.45)]">
                <div className="flex items-start justify-between">
                  <span className="flex size-13 items-center justify-center rounded-2xl bg-brand/10 transition-colors duration-300 group-hover:bg-brand">
                    <Icon
                      src={step.icon}
                      size={24}
                      className="text-brand transition-colors duration-300 group-hover:text-white"
                    />
                  </span>
                  <span className="text-5xl leading-none font-extrabold tracking-tight text-slate-100 transition-colors duration-300 group-hover:text-brand/15">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-navy">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {step.description}
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

import { Reveal } from "@/components/ui/motion";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "./section-heading";
import { STEPS } from "@/constants/landing";

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8 lg:py-32"
    >
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            align="left"
            eyebrow="How it works"
            title="From first commit to"
            highlight="confident developer"
            description="Three simple steps between writing code and knowing exactly how to make it better."
          />
        </div>

        <ol className="relative">
          <span
            aria-hidden
            className="absolute top-5 bottom-5 left-5 w-0.5 -translate-x-1/2 bg-linear-to-b from-gh-accent via-gh-done to-[#8957e5] opacity-50"
          />
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <Reveal delay={index * 0.12} className="relative pb-8 pl-16">
                <span className="absolute top-0 left-0 flex size-10 items-center justify-center rounded-full border border-gh-border bg-gh-subtle text-gh-accent">
                  <Icon src={step.icon} size={18} />
                </span>
                <div className="group overflow-hidden rounded-xl border border-gh-border bg-gh-canvas transition duration-300 hover:-translate-y-1 hover:border-gh-accent/50 hover:shadow-[0_24px_48px_-28px_rgb(9_105_218/0.45)]">
                  <div className="border-b border-gh-border bg-gh-subtle px-5 py-2.5 font-mono text-xs text-gh-muted">
                    step {String(index + 1).padStart(2, "0")}
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gh-fg">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-gh-muted">
                      {step.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
          <li>
            <Reveal
              delay={STEPS.length * 0.12}
              className="relative flex min-h-10 items-center pl-16"
            >
              <span className="absolute top-0 left-0 flex size-10 items-center justify-center rounded-full bg-[#8957e5] text-white">
                <Icon src="/icons/git-pull-request.svg" size={18} />
              </span>
              <p className="text-sm text-gh-muted">
                <strong className="font-semibold text-gh-fg">
                  Ready to merge.
                </strong>{" "}
                Your code is better than when you started.
              </p>
            </Reveal>
          </li>
        </ol>
      </div>
    </section>
  );
}

import { Reveal } from "@/components/common/motion";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold tracking-[0.12em] text-brand uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] font-extrabold tracking-tight text-navy">
        {title}
      </h2>
      <p className="mt-4 text-base leading-7 text-slate-500 sm:text-lg">
        {description}
      </p>
    </Reveal>
  );
}

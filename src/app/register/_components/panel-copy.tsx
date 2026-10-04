"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useSelectedLayoutSegment } from "next/navigation";
import type { RegistrationStep } from "@/lib/registration-flow";

const PANEL_COPY: Record<
  RegistrationStep,
  { headline: string[]; description: string }
> = {
  role: {
    headline: ["Build Better Code", "Grow Together"],
    description:
      "Choose your developer path and join a community built for learning, feedback, and better code.",
  },
  account: {
    headline: ["Start Your Developer", "Journey"],
    description:
      "Create your account with a few basic details and get ready to connect, learn, and grow.",
  },
  "verify-email": {
    headline: ["Verify Your Email", "Secure Your Account"],
    description:
      "Confirm your email address to keep your account secure and continue your developer journey.",
  },
  "mentor-details": {
    headline: ["Share Your Skills", "Guide Others"],
    description:
      "Tell us about your experience and expertise so we can understand your mentor profile.",
  },
};

function isRegistrationStep(
  segment: string | null,
): segment is RegistrationStep {
  return segment !== null && segment in PANEL_COPY;
}

export function RegistrationPanelCopy() {
  const segment = useSelectedLayoutSegment();
  const step = isRegistrationStep(segment) ? segment : "role";
  const { headline, description } = PANEL_COPY[step];

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="flex flex-col gap-5"
      >
        <p className="text-[clamp(2rem,min(3.34vw,5.5vh),3rem)] leading-none font-extrabold tracking-tight text-white">
          {headline.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        <p className="text-lg leading-7 text-[#f4f4f4]">{description}</p>
      </motion.div>
    </AnimatePresence>
  );
}

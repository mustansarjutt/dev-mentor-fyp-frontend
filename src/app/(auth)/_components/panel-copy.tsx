"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";

type PanelContent = { headline: string[]; description: string };

const PANEL_COPY: Record<string, PanelContent> = {
  "/login": {
    headline: ["Welcome Back", "Keep Building"],
    description:
      "Log in to continue your journey, review code, share knowledge, and grow with the community.",
  },
  "/forgot-password": {
    headline: ["Get Back Into", "Your Account"],
    description:
      "Enter your email and we'll help you securely reset your password and regain access.",
  },
  "/reset-password": {
    headline: ["Create a New", "Secure Password"],
    description:
      "Choose a strong new password to protect your account and continue using the platform.",
  },
  "/reset-password/success": {
    headline: ["Password Updated", "Successfully"],
    description:
      "Your new password is ready. You can now log in and continue where you left off.",
  },
  "/register": {
    headline: ["Build Better Code", "Grow Together"],
    description:
      "Choose your developer path and join a community built for learning, feedback, and better code.",
  },
  "/register/account": {
    headline: ["Start Your Developer", "Journey"],
    description:
      "Create your account with a few basic details and get ready to connect, learn, and grow.",
  },
  "/register/verify-email": {
    headline: ["Verify Your Email", "Secure Your Account"],
    description:
      "Confirm your email address to keep your account secure and continue your developer journey.",
  },
  "/register/mentor-details": {
    headline: ["Share Your Skills", "Guide Others"],
    description:
      "Tell us about your experience and expertise so we can understand your mentor profile.",
  },
  "/register/success": {
    headline: ["Welcome to the", "Developer Community"],
    description:
      "Your account is ready. Start exploring, share your code, and grow with other developers.",
  },
  "/register/pending-approval": {
    headline: ["Your Application", "Is Under Review"],
    description:
      "Our admin team is reviewing your mentor profile. We'll let you know once your application is verified.",
  },
};

/** The brand panel's headline for the current auth page, animated on change. */
export function PanelCopy() {
  const pathname = usePathname();
  const path = pathname in PANEL_COPY ? pathname : "/login";
  const { headline, description } = PANEL_COPY[path];

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={path}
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

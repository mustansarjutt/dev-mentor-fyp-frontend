import type { RegistrationStep, Role, PanelContent } from "@/types/auth";

export const STEP_PATHS: Record<RegistrationStep, string> = {
  role: "/register",
  account: "/register/account",
  "verify-email": "/register/verify-email",
  "mentor-details": "/register/mentor-details",
  success: "/register/success",
};

export const ROLE_OPTIONS: ReadonlyArray<{
  value: Role;
  title: string;
  description: string;
  iconSrc: string;
}> = [
  {
    value: "junior",
    title: "Junior Developer",
    description: "Get your code reviewed by AI and experienced developers.",
    iconSrc: "/icons/code.svg",
  },
  {
    value: "mentor",
    title: "Senior Mentor",
    description: "Guide junior developers. Requires admin verification.",
    iconSrc: "/icons/shield.svg",
  },
];

export const PANEL_COPY: Record<string, PanelContent> = {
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

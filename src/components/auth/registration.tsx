"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Role = "junior" | "mentor";
export type RegistrationStep =
  | "role"
  | "account"
  | "verify-email"
  | "mentor-details";

export const STEP_PATHS: Record<RegistrationStep, string> = {
  role: "/register",
  account: "/register/account",
  "verify-email": "/register/verify-email",
  "mentor-details": "/register/mentor-details",
};

export const SIGNUP_COMPLETE_PATHS: Record<Role, string> = {
  junior: "/register/success",
  mentor: "/register/pending-approval",
};

export const OTP_LENGTH = 6;
export const OTP_TTL_SECONDS = 10 * 60;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

type RegistrationState = {
  role: Role | null;
  fullName: string;
  email: string;
  password: string;
  otpSentAt: number | null;
  emailVerified: boolean;
};

const STORAGE_KEY = "devmentor:registration";
const INITIAL_STATE: RegistrationState = {
  role: null,
  fullName: "",
  email: "",
  password: "",
  otpSentAt: null,
  emailVerified: false,
};

type RegistrationContextValue = RegistrationState & {
  updateRegistration: (patch: Partial<RegistrationState>) => void;
  startRegistration: (role: Role) => void;
  completeRegistration: () => void;
};

const RegistrationContext = createContext<RegistrationContextValue | null>(
  null,
);

function readSavedState(): RegistrationState {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved || (saved.role !== "junior" && saved.role !== "mentor")) {
      return INITIAL_STATE;
    }
    return { ...INITIAL_STATE, ...saved, password: "" };
  } catch {
    return INITIAL_STATE;
  }
}

const subscribeToNothing = () => () => {};

export function RegistrationProvider({ children }: { children: ReactNode }) {
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  return hydrated ? (
    <RegistrationStateProvider>{children}</RegistrationStateProvider>
  ) : null;
}

function RegistrationStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(readSavedState);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    try {
      if (completed) {
        sessionStorage.removeItem(STORAGE_KEY);
      } else {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...state, password: undefined }),
        );
      }
    } catch {
    }
  }, [state, completed]);

  return (
    <RegistrationContext
      value={{
        ...state,
        updateRegistration: (patch) =>
          setState((current) => ({ ...current, ...patch })),
        startRegistration: (role) => {
          setCompleted(false);
          setState({ ...INITIAL_STATE, role });
        },
        completeRegistration: () => setCompleted(true),
      }}
    >
      {children}
    </RegistrationContext>
  );
}

export function useRegistration() {
  const registration = useContext(RegistrationContext);
  if (!registration) {
    throw new Error("Registration forms must be inside RegistrationProvider.");
  }
  return registration;
}

export function useRegistrationGuard(step: RegistrationStep) {
  const registration = useRegistration();
  const router = useRouter();
  let redirectPath: string | null = null;

  if (step !== "role") {
    if (!registration.role) redirectPath = STEP_PATHS.role;
    else if (step !== "account" && !registration.email) {
      redirectPath = STEP_PATHS.account;
    } else if (step === "mentor-details") {
      if (registration.role !== "mentor") redirectPath = STEP_PATHS.role;
      else if (!registration.emailVerified)
        redirectPath = STEP_PATHS["verify-email"];
    }
  }

  useEffect(() => {
    if (redirectPath) router.replace(redirectPath);
  }, [redirectPath, router]);

  return registration;
}

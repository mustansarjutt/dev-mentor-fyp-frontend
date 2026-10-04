import { useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";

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

export const SIGNUP_COMPLETE_PATH = "/";

export const OTP_LENGTH = 6;
export const OTP_TTL_SECONDS = 10 * 60;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

type RegistrationState = {
  role: Role | null;
  fullName: string;
  email: string;
  /**
   * Held in memory only, never in storage, so "Resend code" can repeat the
   * register request. Cleared once the email is verified.
   */
  password: string;
  /** When the latest code was sent, in ms. Persisted so a refresh keeps the timers. */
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

let snapshot: RegistrationState | null = null;
const listeners = new Set<() => void>();

function readSavedState(): RegistrationState {
  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    return saved
      ? { ...INITIAL_STATE, ...JSON.parse(saved), password: "" }
      : INITIAL_STATE;
  } catch {
    return INITIAL_STATE;
  }
}

const withoutPassword = (key: string, value: unknown) =>
  key === "password" ? undefined : value;

function getSnapshot(): RegistrationState {
  snapshot ??= readSavedState();
  return snapshot;
}

function getServerSnapshot(): RegistrationState {
  return INITIAL_STATE;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function updateRegistration(patch: Partial<RegistrationState>) {
  snapshot = { ...getSnapshot(), ...patch };
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(snapshot, withoutPassword),
    );
  } catch {
  }
  listeners.forEach((listener) => listener());
}

export function resetRegistration() {
  snapshot = INITIAL_STATE;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
  }
  listeners.forEach((listener) => listener());
}

/**
 * Returns a function that marks sign-up as finished. The saved state is
 * cleared once the step unmounts, not right away, so the guard doesn't
 * redirect and the page doesn't re-render while navigating away.
 */
export function useCompleteRegistration() {
  const isComplete = useRef(false);

  useEffect(
    () => () => {
      if (isComplete.current) resetRegistration();
    },
    [],
  );

  return () => {
    isComplete.current = true;
  };
}

export function useRegistration() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const subscribeToNothing = () => () => {};

export function useIsHydrated() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

function getStepRedirect(
  step: RegistrationStep,
  state: RegistrationState,
): string | null {
  if (step === "role") return null;
  if (!state.role) return STEP_PATHS.role;
  if (step === "account") return null;
  if (!state.email) return STEP_PATHS.account;
  if (step === "verify-email") return null;
  if (state.role !== "mentor") return STEP_PATHS.role;
  if (!state.emailVerified) return STEP_PATHS["verify-email"];
  return null;
}

export function useRegistrationGuard(step: RegistrationStep) {
  const registration = useRegistration();
  const isHydrated = useIsHydrated();
  const router = useRouter();
  const redirectPath = isHydrated ? getStepRedirect(step, registration) : null;

  useEffect(() => {
    if (redirectPath) router.replace(redirectPath);
  }, [redirectPath, router]);

  return registration;
}

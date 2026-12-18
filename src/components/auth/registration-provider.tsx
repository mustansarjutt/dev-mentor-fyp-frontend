"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type {
  RegistrationContextValue,
  RegistrationState,
  Role,
} from "@/types/auth";

const INITIAL_STATE: RegistrationState = {
  role: null,
  email: null,
  verified: false,
};

const RegistrationContext = createContext<RegistrationContextValue | null>(
  null,
);

export function useRegistration() {
  const context = useContext(RegistrationContext);
  if (!context) {
    throw new Error(
      "useRegistration must be used within RegistrationProvider",
    );
  }
  return context;
}

export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RegistrationState>(INITIAL_STATE);

  const setRole = useCallback((role: Role) => {
    setState({ role, email: null, verified: false });
  }, []);

  const setEmail = useCallback((email: string) => {
    setState((current) => ({ ...current, email }));
  }, []);

  const clearEmail = useCallback((email: string) => {
    setState((current) =>
      current.email === email ? { ...current, email: null } : current,
    );
  }, []);

  const markVerified = useCallback(() => {
    setState((current) => ({ ...current, verified: true }));
  }, []);

  const clearState = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  return (
    <RegistrationContext.Provider
      value={{
        role: state.role,
        email: state.email,
        verified: state.verified,
        setRole,
        setEmail,
        clearEmail,
        markVerified,
        clearState,
      }}
    >
      {children}
    </RegistrationContext.Provider>
  );
}

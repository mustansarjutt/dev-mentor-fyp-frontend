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
    setState({ role, email: null });
  }, []);

  const setEmail = useCallback((email: string) => {
    setState((current) => ({ ...current, email }));
  }, []);

  const clearEmail = useCallback((email: string) => {
    setState((current) =>
      current.email === email ? { ...current, email: null } : current,
    );
  }, []);

  const clearState = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  return (
    <RegistrationContext.Provider
      value={{
        role: state.role,
        email: state.email,
        setRole,
        setEmail,
        clearEmail,
        clearState,
      }}
    >
      {children}
    </RegistrationContext.Provider>
  );
}

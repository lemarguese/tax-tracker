import { createContext, useContext } from "react";
import type { AuthUser } from "../pages/AuthorizationPage/utils/authorization.ts";
import type { Credentials } from "../pages/AuthorizationPage/AuthorizationPage.tsx";

export interface AuthState {
  user: AuthUser | null;
  /** true while the existing session is being checked on first load */
  loading: boolean;
  signIn: (credentials: Credentials) => Promise<void>;
  signOut: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth (): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

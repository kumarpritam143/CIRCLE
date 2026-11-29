import { createContext } from "react";
import type { ApiUser } from "../services/api";

export type AuthStatus = "loading" | "signedOut" | "ready" | "error";

export interface AuthContextValue {
  status: AuthStatus;
  user: ApiUser | null;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  retry: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

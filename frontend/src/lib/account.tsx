import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { LoadState } from "@/components/LoadState";
import { api, messageOf } from "./api";
import { rememberWorkspace } from "./lastWorkspace";

export interface User {
  id: string;
  name: string;
  email: string;
}

interface AccountValue {
  user: User | null;
  signUp: (input: { name: string; email: string; password: string }) => Promise<void>;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  /** Call when the server says the session is over. */
  expire: () => void;
}

const AccountContext = createContext<AccountValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    api<{ user: User | null }>("/auth/me").then(
      (r) => setUser(r.user),
      (e) => setError(messageOf(e)),
    );
  }, []);
  useEffect(load, [load]);

  const value = useMemo<AccountValue>(
    () => ({
      user: user ?? null,
      signUp: async (input) => {
        const r = await api<{ user: User }>("/auth/signup", "POST", input);
        rememberWorkspace(null);
        setUser(r.user);
      },
      signIn: async (input) => setUser((await api<{ user: User }>("/auth/login", "POST", input)).user),
      signOut: async () => {
        await api("/auth/logout", "POST");
        rememberWorkspace(null);
        setUser(null);
      },
      expire: () => setUser(null),
    }),
    [user],
  );

  if (user === undefined) return <LoadState error={error} onRetry={load} />;
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used within AccountProvider");
  return ctx;
}

/** Sends signed-out visitors to sign in, then back to where they were going. */
export function RequireAccount({ children }: { children: ReactNode }) {
  const { user } = useAccount();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

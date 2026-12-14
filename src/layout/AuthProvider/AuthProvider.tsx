import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type AuthUser,
  fetchMe,
  login,
  logout,
  requestPasswordReset
} from "../../pages/AuthorizationPage/utils/authorization.ts";
import { AuthContext, type AuthState } from "../../hooks/auth.ts";
import type { Credentials } from "../../pages/AuthorizationPage/AuthorizationPage.tsx";

export function AuthProvider ({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore the session (cookie) on first load
  useEffect(() => {
    let alive = true;
    fetchMe()
      .then((u) => alive && setUser(u))
      .catch(() => alive && setUser(null))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const signIn = useCallback(async ({ email, password, remember }: Credentials) => {
    const response = await login(email, password, remember);
    setUser(response.user);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, loading, signIn, signOut, forgotPassword: requestPasswordReset }),
    [user, loading, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

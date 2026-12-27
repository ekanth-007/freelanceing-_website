import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { apiClient, refreshAccessToken, setAccessToken } from "../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [ready, setReady] = useState(false);
  const authAttemptedRef = useRef(false);

  const checkAuth = useCallback(async () => {
    authAttemptedRef.current = true;
    try {
      const session = await refreshAccessToken();
      setAdmin(session.admin);
      return session.admin;
    } catch {
      setAdmin(null);
      return null;
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    const isAdminPath = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
    if (isAdminPath) {
      checkAuth();
    } else {
      setReady(true);
    }
  }, [checkAuth]);

  const login = useCallback(async (credentials) => {
    const { data } = await apiClient.post("/auth/login", credentials, {
      _skipAuthRefresh: true,
    });
    setAccessToken(data.data.accessToken);
    setAdmin(data.data.admin);
    setReady(true);
    return data.data.admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/auth/logout", {}, { _skipAuthRefresh: true });
    } finally {
      setAccessToken(null);
      setAdmin(null);
    }
  }, []);

  const updateSession = useCallback((session) => {
    setAccessToken(session.accessToken);
    setAdmin(session.admin);
  }, []);

  const value = useMemo(
    () => ({ admin, ready, login, logout, updateSession, checkAuth }),
    [admin, ready, login, logout, updateSession, checkAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}

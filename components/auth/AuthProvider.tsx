"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type AuthUser = { email: string; id?: string } | null;

type AuthContextValue = {
  token: string | null;
  user: AuthUser;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const TOKEN_KEY = "securevault_token";
const EMAIL_KEY = "securevault_email";

const AuthContext = createContext<AuthContextValue | null>(null);

function safeJsonParse<T>(value: string): T | null {
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Initialize from localStorage early to avoid slow loading
  const getInitialState = () => {
    if (typeof window === "undefined") return { token: null, user: null };
    try {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      const storedEmail = localStorage.getItem(EMAIL_KEY);
      return {
        token: storedToken,
        user: storedEmail ? { email: storedEmail } : null,
      };
    } catch {
      return { token: null, user: null };
    }
  };

  const initialState = getInitialState();
  const [token, setToken] = useState<string | null>(initialState.token);
  const [user, setUser] = useState<AuthUser>(initialState.user);
  const [isLoading, setIsLoading] = useState(!initialState.token);

  useEffect(() => {
    // Double-check localStorage in case of race conditions
    // Set a timeout to prevent infinite loading state
    const timer = setTimeout(() => {
      try {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedEmail = localStorage.getItem(EMAIL_KEY);
        if (storedToken && storedToken !== token) {
          setToken(storedToken);
        }
        if (storedEmail && storedEmail !== user?.email) {
          setUser({ email: storedEmail });
        }
      } catch {
        // Silently fail
      }
      setIsLoading(false);
    }, 100); // Small delay to allow hydration

    return () => clearTimeout(timer);
  }, []);

  const persist = (nextToken: string, email: string) => {
    setToken(nextToken);
    setUser({ email });
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(EMAIL_KEY, email);
  };

  const login = async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || "Login failed");
    }
    persist(data.token, data.user?.email ?? email);
  };

  const signup = async (email: string, password: string) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || "Signup failed");
    }
    persist(data.token, data.user?.email ?? email);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: !!token,
      isLoading,
      login,
      signup,
      logout,
    }),
    [token, user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}


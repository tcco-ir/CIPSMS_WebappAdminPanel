"use client";

import { authApi } from "@/lib/api/client";
import { getAccessToken } from "@/lib/api/token-storage";
import type { CurrentUser, TokenRequest } from "@/lib/api/types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface AuthContextValue {
  user: CurrentUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: TokenRequest) => Promise<CurrentUser>;
  logout: () => void;
  refreshUser: () => Promise<CurrentUser | null>;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<CurrentUser | null> => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      return null;
    }

    try {
      const me = await authApi.me();
      setUser(me);
      return me;
    } catch {
      authApi.logout();
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = getAccessToken();

    if (!token) {
      queueMicrotask(() => {
        if (active) setIsLoading(false);
      });
      return () => {
        active = false;
      };
    }

    authApi
      .me()
      .then((me) => {
        if (active) setUser(me);
      })
      .catch(() => {
        authApi.logout();
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials: TokenRequest): Promise<CurrentUser> => {
    await authApi.login(credentials);
    const me = await authApi.me();
    setUser(me);
    return me;
  }, []);

  const logout = useCallback(() => {
    authApi.logout();
    setUser(null);
  }, []);

  const permissionSet = useMemo(
    () => new Set(user?.permissions ?? []),
    [user?.permissions],
  );

  const roleSet = useMemo(() => new Set(user?.roles ?? []), [user?.roles]);

  const hasPermission = useCallback(
    (permission: string) => {
      if (!user) return false;
      if (permissionSet.has("FullAccess")) return true;
      return permissionSet.has(permission);
    },
    [user, permissionSet],
  );

  const hasRole = useCallback(
    (role: string) => {
      if (!user) return false;
      return roleSet.has(role);
    },
    [user, roleSet],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      refreshUser,
      hasPermission,
      hasRole,
    }),
    [user, isLoading, login, logout, refreshUser, hasPermission, hasRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

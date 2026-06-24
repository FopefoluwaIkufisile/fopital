"use client";
import { createContext, useContext, useState } from "react";
import { setAxiosToken } from "@/lib/axios";

interface User {
  userId: string;
  email: string;
  username: string;
  firstname: string;
}

interface AuthContextType {
  accessToken: string | null;
  user: User | null;
  setAccessToken: (token: string | null) => void;
  isInitialized: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const decodeToken = (token: string | null): User | null => {
    if (!token) return null;
    try {
      const payloadPart = token.split(".")[1] || "";
      const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
      const json = atob(base64);
      const payload = JSON.parse(json);
      return {
        userId: payload.sub,
        email: payload.email,
        username: payload.username,
        firstname: payload.firstname,
      };
    } catch {
      return null;
    }
  };

  const setAccessToken = (token: string | null) => {
    setAccessTokenState(token);
    setAxiosToken(token);
    const decoded = decodeToken(token);
    setUser(decoded);
    setIsInitialized(true);
  };

  return (
    <AuthContext.Provider
      value={{ accessToken, setAccessToken, user, isInitialized }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

"use client";
import { useEffect } from "react";
import { useAuth } from "@/context/auth-context";
import api from "@/lib/axios";

export function useAuthInit() {
  const { accessToken, setAccessToken } = useAuth();

  useEffect(() => {
    if (!accessToken) {
      api
        .post<{ accessToken: string }>("/auth/refresh")
        .then((res) => setAccessToken(res.data.accessToken))
        .catch(() => setAccessToken(null));
    }
  }, []);
}

"use client";
import { useEffect, useRef } from "react";
import { useAuth } from "@/context/auth-context";
import api from "@/lib/axios";

export function useAuthInit() {
  const { accessToken, setAccessToken } = useAuth();
  const initialized = useRef(false);
  
  useEffect(() => {
    if (initialized.current || accessToken) return;
    initialized.current = true;

    api.post<{ accessToken: string }>("/auth/refresh")
      .then((res) => setAccessToken(res.data.accessToken))
      .catch(() => setAccessToken(null));
  }, []);
}
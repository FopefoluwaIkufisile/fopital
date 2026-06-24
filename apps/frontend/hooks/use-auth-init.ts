"use client";
import { useEffect, useRef } from "react";
import { useAuth } from "@/context/auth-context";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";

export function useAuthInit() {
  const { accessToken, setAccessToken } = useAuth();
  const initialized = useRef(false);
  const router = useRouter();

  useEffect(() => {
    if (initialized.current || accessToken) return;
    initialized.current = true;

    api.post<{ accessToken: string }>("/auth/refresh")
      .then((res) => setAccessToken(res.data.accessToken))
      .catch(() => {
        setAccessToken(null);
        router.push("/login");
      });
  }, []);
}
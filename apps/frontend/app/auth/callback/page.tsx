"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/auth-context";

export default function AuthCallback() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setAccessToken } = useAuth();

  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      setAccessToken(token);
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  }, []);

  return (
    <Suspense>
      <div className="flex items-center justify-center min-h-screen bg-[#0A0A0A]">
        <p className="text-white">Signing you in...</p>
      </div>
    </Suspense>
  );
}

// apps/frontend/app/auth/callback/page.tsx
import { Suspense } from "react";
import AuthCallbackContent from "@/components/auth/auth-callback-context";

export default function AuthCallback() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen bg-[#0A0A0A]">
          <p className="text-white">Signing you in...</p>
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}

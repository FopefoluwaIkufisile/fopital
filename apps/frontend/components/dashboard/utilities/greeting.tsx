"use client";

import { useAuth } from "@/context/auth-context";

export const Greeting = () => {
  const { user } = useAuth();
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight">
        Good {getGreeting()}, {user?.firstname || user?.username || user?.email}
      </h1>
      <p className="text-muted-foreground text-sm mt-1">
        Here&apos;s your financial overview for{" "}
        {new Date().toLocaleString("default", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </p>
    </div>
  );
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
};

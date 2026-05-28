"use client";

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuthInit } from "@/hooks/use-auth-init";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  useAuthInit();
  return (
    <TooltipProvider>
      <SidebarProvider className="bg-[#0A0A0A]">
        <AppSidebar />
        <main className="flex-1 text-white p-6 overflow-auto">

          {children}
        </main>
      </SidebarProvider>
    </TooltipProvider>
  );
}

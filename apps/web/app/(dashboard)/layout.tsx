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
        <main className="flex-1 text-white overflow-auto">
          <div className="md:hidden flex items-center gap-3 p-4 border-b border-[#1A1A1A]">
            <SidebarTrigger />
            <span className="font-bold text-lg">
              Fop<span className="text-[#8B1515]">ital</span>
            </span>
          </div>
          <div className="p-6">{children}</div>
        </main>
      </SidebarProvider>
    </TooltipProvider>
  );
}

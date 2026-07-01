"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useAuth } from "@/context/auth-context";
import api from "@/lib/axios";
import { navItems } from "./utilities/nav-items";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { usePathname } from "next/navigation";
import { Button } from "../ui/button";
import { LogOut } from "lucide-react";
export function AppSidebar() {
  const router = useRouter();
  const { user, setAccessToken } = useAuth();

  const pathName = usePathname();
  const handleSignOut = async () => {
    try {
      await api.post("/auth/logout");
      setAccessToken(null);
      router.push("/login");
    } catch (error) {
    } finally {
      setAccessToken(null);
      window.location.href = "/login";
    }
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="w-full">
        <div className="flex items-center gap-2 px-2 py-3 w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <span className="font-bold text-lg mr-auto group-data-[collapsible=icon]:hidden">
            Fop<span className="text-[#8B1515]">ital</span>
          </span>
          <div className="flex-shrink-0">
            <SidebarTrigger />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    isActive={pathName === item.url}
                    className="h-12 group-data-[collapsible=icon]:h-10 data-[active=true]:bg-[#8b1515]! data-[active=true]:text-white!"
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 px-2 py-2 text-white h-12 w-full overflow-hidden group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
              <div className="flex-shrink-0 flex items-center justify-center">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-zinc-800 text-white font-medium text-xs">
                    {user?.email?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="flex flex-col min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-medium">
                  {user?.firstname || user?.username || "User"}
                </span>
                <span className="truncate text-xs text-zinc-400">
                  {user?.email}
                </span>
              </div>
            </div>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <div className="group-data-[collapsible=icon]:hidden pt-1">
              <Button
                onClick={handleSignOut}
                className="cursor-pointer text-left px-4 w-full py-5 bg-[#8B1515] text-sm hover:bg-[#a31a1a]"
              >
                Sign out
              </Button>
            </div>

            <div className="hidden group-data-[collapsible=icon]:block pt-1">
              <SidebarMenuButton
                onClick={handleSignOut}
                tooltip="Sign out"
                className="h-10 w-full flex justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 cursor-pointer"
              >
                <LogOut className="h-4 w-4 text-[#8B1515]" />
              </SidebarMenuButton>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

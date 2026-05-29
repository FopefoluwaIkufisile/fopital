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
import axios from "axios";
import { navItems } from "./utilities/nav-items";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { usePathname } from "next/navigation";
import { Button } from "../ui/button";

export function AppSidebar() {
  //   const [serverError, setServerError] = useState<string | null>(null);
  const router = useRouter();
  const { user, setAccessToken } = useAuth();

  const pathName = usePathname();
  const handleSignOut = async () => {
    try {
      await api.post("/auth/logout");
      setAccessToken(null);
      router.push("/login");
      console.log("hit login success");
    } catch (error) {
      console.log("hit error");
      if (axios.isAxiosError(error)) {
        // setServerError(error.response?.data?.message ?? "Something went wrong");
      } else {
        // setServerError("Set server error");
      }
    } finally {
      console.log("hit finally");
      setAccessToken(null);
      window.location.href = "/login";
    }
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="w-full">
        <div className="flex items-center gap-2 px-2 py-3 justify-between ">
          <span className="font-bold text-lg group-data-[collapsible=icon]:hidden">
            Fop<span className="text-[#8B1515]">ital</span>
          </span>
          <SidebarTrigger />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-3">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title} className="px-3">
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    isActive={pathName === item.url}
                    size={"lg"}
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
      <SidebarFooter>
        <div className="flex flex-col gap-2">
          <div className=" flex items-center gap-2 text-white">
            <div className="px-2">
              <Avatar className="">
                <AvatarFallback>
                  {user?.email.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="w-full group-data-[collapsible=icon]:hidden">
              <p>{user?.firstname}</p>
              <p>{user?.email}</p>
            </div>
          </div>
          <div className="flex py-3 group-data-[collapsible=icon]:hidden">
            <Button
              onClick={handleSignOut}
              className="cursor-pointer text-left px-4 w-full py-5 bg-[#8B1515]"
            >
              Sign out
            </Button>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

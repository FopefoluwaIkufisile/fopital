"use client";

import { getAccount } from "@/lib/api/accounts";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

function AccountDetailsCard({ id }: { id: string }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["account-details"],
    queryFn: async () => getAccount(id),
    enabled: isInitialized && !!accessToken,
  });
  return (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white ">
      <CardHeader className="flex justify-between items-center ">
        <CardTitle>Account Details</CardTitle>
        <div className="flex items-center gap-3">
          <Link
            href="/accounts"
            className="text-sm text-gray-400 hover:text-white border border-[#202020] px-3 rounded-md py-3"
          >
            Back to Accounts →
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger className="cursor-pointer">
              <Button size={"icon-lg"} className="cursor-pointer">
                <MoreHorizontal size={27} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="space-y-1 p-2">
              <DropdownMenuItem className="cursor-pointer">
                Edit Account
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-red-500 hover:text-red-500">
                Delete Account
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-2  gap-4 ">
        <Card className="w-full bg-[#111111]  border border-[#202020] text-white">
          <CardHeader className="flex justify-between items-center">
            <CardTitle>Account Name</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl">{data?.accountName}</p>
          </CardContent>
        </Card>
        <Card className="w-full bg-[#111111]  border border-[#202020] text-white">
          <CardHeader className="flex justify-between items-center">
            <CardTitle>Account Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg">${data?.balance}</p>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}

export default AccountDetailsCard;

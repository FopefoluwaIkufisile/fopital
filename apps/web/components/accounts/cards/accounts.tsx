"use client";

import { getAllAccounts } from "@/lib/api/accounts";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AccountRow from "../utilities/account-row";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import CreateAccountForm from "../forms/create-account-form";
import { ConnectBankButton } from "@/components/plaid/button";

function Accounts() {
  const [open, setOpen] = useState<false | true>(false);

  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["all-accounts"],
    queryFn: async () => getAllAccounts(),
    enabled: isInitialized && !!accessToken,
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white ">
        <CardHeader>
          <CardTitle>Accounts</CardTitle>
          <CardAction className="flex flex-col gap-3">
            <DialogTrigger asChild>
              <Button
                className="py-5 px-4 cursor-pointer bg-[#8B1515]"
                onClick={() => setOpen(true)}
              >
                Create Account
              </Button>
            </DialogTrigger>
            <ConnectBankButton />
          </CardAction>
        </CardHeader>
        <CardContent className="space-y-3">
          {data?.map((account) => (
            <AccountRow account={account} key={account.id} />
          ))}
        </CardContent>
        <DialogContent className="sm:max-w-sm ">
          <DialogHeader>
            <DialogTitle>Create Account</DialogTitle>
          </DialogHeader>
          <CreateAccountForm close={() => setOpen(false)} />
        </DialogContent>
      </Card>
    </Dialog>
  );
}

export default Accounts;

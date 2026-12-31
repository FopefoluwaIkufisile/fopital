"use client";

import { getAccount, syncAccount } from "@/lib/api/accounts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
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
import { useState } from "react";
import UpdateAccountForm from "../forms/update-account-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import DeleteAccountForm from "../forms/delete-account-form";
import AddTransactionForm from "../../transactions/forms/add-transaction-form";
import { useRouter } from "next/navigation";
import ImportTransactionForm from "@/components/transactions/forms/import-transaction-form";

function AccountDetailsCard({ id }: { id: string }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [addTransactionOpen, setAddTransactionOpen] = useState(false);
  const [importTransactionOpen, setImportTransactionOpen] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const sync = useMutation({
    mutationFn: () => syncAccount(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
    },
  });
  const { accessToken, isInitialized } = useAuth();
  const {
    data: accountData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["account-details", id],
    queryFn: async () => getAccount(id),
    enabled: isInitialized && !!accessToken,
  });
  const transactionClose = () => {
    setAddTransactionOpen(false);
    router.push("/transactions");
  };

  return (
    <>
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
              <DropdownMenuTrigger className="cursor-pointer p-2 rounded-md hover:bg-[#1A1A1A] border border-[#202020]">
                <MoreHorizontal size={20} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="space-y-1 p-2 w-fit">
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => setEditOpen(true)}
                >
                  Edit Account
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer text-red-500 hover:text-red-500"
                  onClick={() => setDeleteOpen(true)}
                >
                  Delete Account
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer text-blue-500"
                  onClick={() => setAddTransactionOpen(true)}
                >
                  Add Transaction
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer text-blue-500"
                  onClick={() => setImportTransactionOpen(true)}
                >
                  Import Transaction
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
              <p className="text-xl">{accountData?.accountName}</p>
            </CardContent>
          </Card>
          <Card className="w-full bg-[#111111]  border border-[#202020] text-white">
            <CardHeader className="flex justify-between items-center">
              <CardTitle>Account Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg">${accountData?.balance}</p>
            </CardContent>
          </Card>
          {accountData?.isLinked && (
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              <Button
                className="bg-[#8B1515] cursor-pointer"
                disabled={sync.isPending}
                onClick={() => sync.mutate()}
              >
                {sync.isPending ? "Syncing transactions..." : "Sync transactions"}
              </Button>
              {sync.isSuccess && (
                <p role="status" className="text-sm text-gray-300">
                  Synced: {sync.data.added} added, {sync.data.modified} updated, {sync.data.removed} removed.
                </p>
              )}
              {sync.isError && (
                <p role="alert" className="text-sm text-red-400">
                  Could not sync transactions. Please try again.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Account</DialogTitle>
          </DialogHeader>
          <UpdateAccountForm
            close={() => setEditOpen(false)}
            id={id}
            data={accountData}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Account</DialogTitle>
            <DialogDescription>
              This action cannot be undone. All transactions in this account
              will also be affected.
            </DialogDescription>
          </DialogHeader>
          <DeleteAccountForm id={id} close={() => setDeleteOpen(false)} />
        </DialogContent>
      </Dialog>
      <Dialog open={addTransactionOpen} onOpenChange={setAddTransactionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Transaction</DialogTitle>
            <DialogDescription>
              Make sure details are corrected, Transactions cannot be deleted
              once added
            </DialogDescription>
          </DialogHeader>
          <AddTransactionForm
            close={transactionClose}
            id={id}
            data={accountData}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={importTransactionOpen}
        onOpenChange={setImportTransactionOpen}
      >
        <DialogContent className="w-full max-w-2xl">
          <DialogHeader>
            <DialogTitle>Import Transactions</DialogTitle>
          </DialogHeader>
          <ImportTransactionForm
            id={id}
            close={() => setImportTransactionOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

export default AccountDetailsCard;

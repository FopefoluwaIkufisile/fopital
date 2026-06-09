"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { getAllTransactions } from "@/lib/api/transactions";
import { DataTable } from "@/components/transactions/data-table";
import { columns } from "@/components/transactions/columns";
import { PaginationComponent } from "@/components/transactions/pagination";
import { SearchFilter } from "@/components/transactions/filters/search";
import { TransactionType } from "@/components/transactions/filters/transaction-type";
import { Accounts } from "@/components/transactions/filters/account";
import { Category } from "@/components/transactions/filters/category";
import { DateRange } from "@/components/transactions/filters/date-range";
import { ClearAllFilters } from "@/components/transactions/filters/clear-all";
import { ActiveFilters } from "@/components/transactions/filters/active-filters";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Transaction } from "@/lib/types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getAccount } from "@/lib/api/accounts";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import AddTransactionForm from "./forms/add-transaction-form";
import ImportTransactionForm from "./forms/import-transaction-form";

export default function Transactions() {
  const searchParams = useSearchParams();
  const { accessToken, isInitialized } = useAuth();
  const [exporting, setExporting] = useState(false);
  const [addTransactionOpen, setAddTransactionOpen] = useState(false);
  const [importTransactionOpen, setImportTransactionOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const rawPage = parseInt(searchParams.get("page") ?? "1");
  const page = isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;
  const search = searchParams.get("search") ?? undefined;
  const transactionType =
    (searchParams.get("type") as "INCOME" | "EXPENSE" | null) ?? undefined;
  const accountId = searchParams.get("accountId") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const startDate = searchParams.get("startDate") ?? undefined;
  const endDate = searchParams.get("endDate") ?? undefined;

  const { data: accounts } = useQuery({
    queryKey: ["account", selectedTransaction?.accountId],
    queryFn: () => getAccount(selectedTransaction!.accountId),
    enabled: isInitialized && !!accessToken && !!selectedTransaction,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: [
      "transactions",
      page,
      search,
      transactionType,
      accountId,
      category,
      startDate,
      endDate,
    ],
    queryFn: () =>
      getAllTransactions({
        page,
        search,
        transactionType,
        accountId,
        category,
        startDate,
        endDate,
        limit: 20,
      }),
    enabled: isInitialized && !!accessToken,
  });

  const exportCSV = async () => {
    const allData = await getAllTransactions({
      page: 1,
      limit: 9999,
      search,
      transactionType,
      accountId,
      category,
      startDate,
      endDate,
    });
    try {
      setExporting(true);
      const headers = ["Description", "Amount", "Type", "Category", "Date"];
      const rows = allData.transactions.map((t) => [
        t.description,
        t.amount,
        t.transactionType,
        t.category,
        new Date(t.createdAt).toLocaleDateString("en-CA"),
      ]);

      const csv = [headers, ...(rows ?? [])]
        .map((row) => row.join(","))
        .join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "transactions.csv";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const emptyMessage =
    search || transactionType || accountId || category || startDate
      ? "No transactions match your current filters"
      : "No transactions yet";

  return (
    <Dialog open={addTransactionOpen} onOpenChange={setAddTransactionOpen}>
      <Dialog
        open={importTransactionOpen}
        onOpenChange={setImportTransactionOpen}
      >
        <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
          <CardHeader className="space-y-5">
            <CardTitle>Transactions</CardTitle>
            <CardAction>
              <div className="flex flex-col gap-3">
                <Button
                  className="py-5 px-4 cursor-pointer bg-[#8B1515]"
                  onClick={() => setAddTransactionOpen(true)}
                >
                  Add Transaction
                </Button>
                <Button
                  className="py-5 px-4 cursor-pointer bg-[#8B1515]"
                  onClick={() => setImportTransactionOpen(true)}
                >
                  Import Transaction
                </Button>
              </div>
            </CardAction>
            <CardDescription>
              <div className="flex gap-4 items-center text-white">
                <SearchFilter />
                <DateRange />
                <TransactionType />
                <Accounts />
                <Category />
                <ClearAllFilters />
                <Button
                  className="cursor-pointer border border-white bg-transparent"
                  onClick={() => exportCSV()}
                  disabled={exporting}
                >
                  {exporting ? "Exporting..." : "Export CSV"}
                </Button>
              </div>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-5">
              <div className="space-y-4">
                <ActiveFilters />

                <DataTable
                  data={data?.transactions ?? []}
                  columns={columns}
                  onRowClick={(transaction) =>
                    setSelectedTransaction(transaction)
                  }
                  emptyMessage={emptyMessage}
                />
                <PaginationComponent
                  currentPage={data?.page ?? 1}
                  totalPages={data?.totalPages ?? 1}
                />
              </div>
            </div>
          </CardContent>

          <Dialog
            open={addTransactionOpen}
            onOpenChange={setAddTransactionOpen}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Transaction</DialogTitle>
              </DialogHeader>
              <AddTransactionForm close={() => setAddTransactionOpen(false)} />
            </DialogContent>
          </Dialog>

          <Dialog
            open={importTransactionOpen}
            onOpenChange={setImportTransactionOpen}
          >
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Import Transactions</DialogTitle>
              </DialogHeader>
              <ImportTransactionForm
                close={() => setImportTransactionOpen(false)}
              />
            </DialogContent>
          </Dialog>

          <Sheet
            open={!!selectedTransaction}
            onOpenChange={(open) => !open && setSelectedTransaction(null)}
          >
            <SheetContent className="text-white">
              <SheetHeader className="border-b">
                <SheetTitle className="text-white">
                  Transaction Details
                </SheetTitle>
              </SheetHeader>
              <div className="p-6 space-y-5 border-b">
                <Badge
                  className={cn(
                    selectedTransaction?.transactionType === "INCOME"
                      ? "bg-green-900 text-green-400"
                      : "bg-red-900 text-red-400",
                    "h-7",
                  )}
                >
                  {selectedTransaction?.transactionType}
                </Badge>
                <p className="text-2xl">{selectedTransaction?.description}</p>
                <p>
                  <span
                    className={
                      selectedTransaction?.transactionType === "INCOME"
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  >
                    {selectedTransaction?.transactionType === "INCOME"
                      ? "+"
                      : "-"}
                    $
                    {selectedTransaction &&
                      parseFloat(selectedTransaction?.amount).toLocaleString(
                        "en-CA",
                        {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        },
                      )}
                  </span>
                </p>
              </div>
              <div className="p-6 space-y-5 border-b">
                <div className="w-full flex justify-between items-center">
                  <p className="text-lg">Category</p>
                  <p className="text-lg">{selectedTransaction?.category}</p>
                </div>
                <div className="w-full flex justify-between items-center">
                  <p className="text-lg">Account</p>
                  <p className="text-lg">{accounts?.accountName}</p>
                </div>
                <div className="w-full flex justify-between items-center">
                  <p className="text-lg">Date</p>
                  <p className="text-lg">
                    {selectedTransaction &&
                      new Date(selectedTransaction?.createdAt).toLocaleString(
                        "en-CA",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        },
                      )}
                  </p>
                </div>
                <div className="w-full flex justify-between items-center">
                  <p className="text-lg">Time</p>
                  <p className="text-lg">
                    {selectedTransaction &&
                      new Date(selectedTransaction?.createdAt).toLocaleString(
                        "en-CA",
                        {
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                        },
                      )}
                  </p>
                </div>
              </div>
              <div className="p-6 space-y-5 border-b">
                <p className="text-lg"> Transaction Id</p>
                <p className="text-lg">{selectedTransaction?.id}</p>
              </div>
            </SheetContent>
          </Sheet>
        </Card>
      </Dialog>
    </Dialog>
  );
}

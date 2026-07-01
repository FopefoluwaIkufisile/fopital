"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import {
  getAllTransactions,
  getCategories,
  updateTransactionCategory,
} from "@/lib/api/transactions";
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
import { useEffect, useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "../ui/input";

export default function Transactions() {
  const searchParams = useSearchParams();
  const { accessToken, isInitialized } = useAuth();
  const [exporting, setExporting] = useState(false);
  const [addTransactionOpen, setAddTransactionOpen] = useState(false);
  const [importTransactionOpen, setImportTransactionOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [editingCategory, setEditingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  const rawPage = parseInt(searchParams.get("page") ?? "1");
  const page = isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;
  const search = searchParams.get("search") ?? undefined;
  const transactionType =
    (searchParams.get("type") as "INCOME" | "EXPENSE" | null) ?? undefined;
  const accountId = searchParams.get("accountId") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const startDate = searchParams.get("startDate") ?? undefined;
  const endDate = searchParams.get("endDate") ?? undefined;
  const [customCategory, setCustomCategory] = useState(false);

  const { data: accounts } = useQuery({
    queryKey: ["account", selectedTransaction?.accountId],
    queryFn: () => getAccount(selectedTransaction!.accountId),
    enabled: isInitialized && !!accessToken && !!selectedTransaction,
  });

  // 1. Current visible paginated page items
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

  // 2. NEW: Fetch ALL filtered items for this specific query to calculate true aggregates
  const { data: queryTotals } = useQuery({
    queryKey: [
      "transactions-totals",
      search,
      transactionType,
      accountId,
      category,
      startDate,
      endDate,
    ],
    queryFn: () =>
      getAllTransactions({
        page: 1,
        limit: 9999, // Pull everything matching current active filters
        search,
        transactionType,
        accountId,
        category,
        startDate,
        endDate,
      }),
    enabled: isInitialized && !!accessToken && !isLoading,
  });

  const { data: categories } = useQuery({
    queryKey: ["category"],
    queryFn: () => getCategories(),
    enabled: isInitialized && !!accessToken,
  });

  const queryClient = useQueryClient();

  // --- Calculate Totals ---
  // Page Metrics (Current 20 rows)
  const pageMetrics = (data?.transactions ?? []).reduce(
    (acc, t) => {
      const amt = parseFloat(t.amount) || 0;
      if (t.transactionType === "INCOME") acc.income += amt;
      if (t.transactionType === "EXPENSE") acc.expense += amt;
      return acc;
    },
    { income: 0, expense: 0 },
  );

  // Query Metrics (All matching rows across all pages)
  const queryMetrics = (queryTotals?.transactions ?? []).reduce(
    (acc, t) => {
      const amt = parseFloat(t.amount) || 0;
      if (t.transactionType === "INCOME") acc.income += amt;
      if (t.transactionType === "EXPENSE") acc.expense += amt;
      return acc;
    },
    { income: 0, expense: 0 },
  );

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

  useEffect(() => {
    setEditingCategory(false);
    setNewCategory("");
    setCustomCategory(false);
  }, [selectedTransaction]);

  return (
    <Dialog open={addTransactionOpen} onOpenChange={setAddTransactionOpen}>
      <Dialog
        open={importTransactionOpen}
        onOpenChange={setImportTransactionOpen}
      >
        <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
          <CardHeader className="space-y-5">
            <CardTitle>Transactions</CardTitle>
            <div className="flex flex-col sm:flex-row gap-3">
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
            <CardDescription>
              <div className="flex flex-wrap gap-3 items-center text-white">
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

                {/* --- AGGREGATE SUMMARY FOOTER SECTION --- */}
                {data?.transactions && data.transactions.length > 0 && (
                  <div className="mt-4 p-4 rounded-md border border-[#1A1A1A] bg-[#141414]/50 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    {/* Left side: This Page view totals */}
                    <div className="space-y-1.5">
                      <p className="text-gray-400 font-semibold border-b border-[#1A1A1A] pb-1">
                        Page Statistics
                      </p>
                      <div className="flex justify-between">
                        <span>Income:</span>
                        <span className="text-green-400">
                          +${pageMetrics.income.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Expenses:</span>
                        <span className="text-red-400">
                          -${pageMetrics.expense.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold border-t border-[#1A1A1A]/50 pt-1">
                        <span>Net Flow:</span>
                        <span
                          className={
                            pageMetrics.income - pageMetrics.expense >= 0
                              ? "text-green-400"
                              : "text-red-400"
                          }
                        >
                          $
                          {(pageMetrics.income - pageMetrics.expense).toFixed(
                            2,
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Right side: Overall query totals across all pages */}
                    <div className="space-y-1.5">
                      <p className="text-gray-400 font-semibold border-b border-[#1A1A1A] pb-1">
                        Query Totals (All Pages)
                      </p>
                      <div className="flex justify-between">
                        <span>Total Income:</span>
                        <span className="text-green-400">
                          +${queryMetrics.income.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Expenses:</span>
                        <span className="text-red-400">
                          -${queryMetrics.expense.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold border-t border-[#1A1A1A]/50 pt-1">
                        <span>Total Net Flow:</span>
                        <span
                          className={
                            queryMetrics.income - queryMetrics.expense >= 0
                              ? "text-green-400"
                              : "text-red-400"
                          }
                        >
                          $
                          {(queryMetrics.income - queryMetrics.expense).toFixed(
                            2,
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <PaginationComponent
                  currentPage={data?.page ?? 1}
                  totalPages={data?.totalPages ?? 1}
                />
              </div>
            </div>
          </CardContent>

          {/* ... Keep all existing Dialog, Sheet, and internal markup forms exactly as they were ... */}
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
                        { minimumFractionDigits: 2, maximumFractionDigits: 2 },
                      )}
                  </span>
                </p>
              </div>
              <div className="p-6 space-y-5 border-b">
                <div className="w-full flex justify-between items-center">
                  <p className="text-lg">Category</p>
                  {editingCategory ? (
                    <div className="flex flex-col gap-2 items-center">
                      <div className="flex gap-2 items-center">
                        <Select
                          value={customCategory ? "other" : newCategory}
                          onValueChange={(value) => {
                            if (value === "other") {
                              setCustomCategory(true);
                              setNewCategory("");
                            } else {
                              setCustomCategory(false);
                              setNewCategory(value);
                            }
                          }}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories?.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                            <SelectItem value="other">
                              Other (type your own)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          size="sm"
                          onClick={async () => {
                            await updateTransactionCategory(
                              selectedTransaction!.id,
                              newCategory,
                            );
                            setSelectedTransaction(null);
                            setEditingCategory(false);
                            queryClient.invalidateQueries({
                              queryKey: ["transactions"],
                            });
                            queryClient.invalidateQueries({
                              queryKey: ["category"],
                            });
                          }}
                        >
                          Save
                        </Button>
                      </div>
                      {customCategory && (
                        <Input
                          placeholder="Enter category"
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value)}
                          className="w-40"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="flex gap-2 items-center">
                      <p className="text-lg">{selectedTransaction?.category}</p>
                      <Button
                        className="cursor-pointer border"
                        onClick={() => {
                          setNewCategory(selectedTransaction?.category ?? "");
                          setEditingCategory(true);
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  )}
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
                        { month: "short", day: "numeric", year: "numeric" },
                      )}
                  </p>
                </div>
                <div className="w-full flex justify-between items-center">
                  <p className="text-lg">Time</p>
                  <p className="text-lg">
                    {selectedTransaction &&
                      new Date(selectedTransaction?.createdAt).toLocaleString(
                        "en-CA",
                        { hour: "numeric", minute: "2-digit", hour12: true },
                      )}
                  </p>
                </div>
              </div>
              <div className="p-6 space-y-5 border-b">
                <p className="text-lg">Transaction Id</p>
                <p className="text-lg">{selectedTransaction?.id}</p>
              </div>
            </SheetContent>
          </Sheet>
        </Card>
      </Dialog>
    </Dialog>
  );
}

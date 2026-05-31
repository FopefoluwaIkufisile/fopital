"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { getAllTransactions } from "@/lib/api/transactions";
import { DataTable } from "@/components/transactions/data-table";
import { columns } from "@/components/transactions/columns";
import { PaginationComponent } from "@/components/transactions/pagination";
import { SearchFilter } from "@/components/transactions/search";
import { TransactionType } from "@/components/transactions/filters/transaction-type";
import { Accounts } from "@/components/transactions/filters/account";

export default function TransactionsPage() {
  const searchParams = useSearchParams();
  const { accessToken, isInitialized } = useAuth();

  const rawPage = parseInt(searchParams.get("page") ?? "1");
  const page = isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;
  const search = searchParams.get("search") ?? undefined;
  const transactionType =
    (searchParams.get("type") as "INCOME" | "EXPENSE" | null) ?? undefined;
  const accountId = searchParams.get("accountId") ?? undefined;
  const category = searchParams.get("category") ?? undefined;

  const { data, isLoading, error } = useQuery({
    queryKey: [
      "transactions",
      page,
      search,
      transactionType,
      accountId,
      category,
    ],
    queryFn: () =>
      getAllTransactions({
        page,
        search,
        transactionType,
        accountId,
        category,
        limit: 20,
      }),
    enabled: isInitialized && !!accessToken,
  });

  return (
    <div className="space-y-5">
      <p className="text-xl">Transactions</p>
      <div className="space-y-4">
        <div className="flex gap-4 items-center">
          <SearchFilter />
          <TransactionType />
          <Accounts/>
        </div>

        <DataTable data={data?.transactions ?? []} columns={columns} />
        <PaginationComponent
          currentPage={data?.page ?? 1}
          totalPages={data?.totalPages ?? 1}
        />
      </div>
    </div>
  );
}

"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";
import {
  getAccountTransactions,
  getAllTransactions,
} from "@/lib/api/transactions";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorText } from "@/components/ui/error-text";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import Link from "next/link";
import TransactionRow from "../dashboard/utilities/transaction-row";
function RecentTransactions({ accountId }: { accountId?: string }) {
  const { accessToken, isInitialized } = useAuth();

  const queryFn = accountId
    ? () => getAccountTransactions(accountId)
    : () => getAllTransactions();
  const { data, isLoading, error } = useQuery({
    queryKey: accountId
      ? ["recent-transactions", accountId]
      : ["recent-transactions"],
    queryFn,
    enabled: isInitialized && !!accessToken,
  });
  const chartData = data
    ?.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )

    .slice(0, 7);
  return isLoading ? (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardHeader>
        <Skeleton className="h-10 w-full" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-50 w-full" />
      </CardContent>
    </Card>
  ) : (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Transactions</CardTitle>
        <Link
          href="/transactions"
          className="text-sm text-gray-400 hover:text-white"
        >
          View all →
        </Link>
      </CardHeader>
      <CardContent>
        <div className=" divide-y divide-[#1A1A1A]">
          {error ? (
            <ErrorText error={error.message} />
          ) : chartData?.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle className="text-lg">
                  No Transactions on this account yet
                </EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            chartData?.map((transaction) => (
              <TransactionRow
                transaction={transaction}
                key={transaction.id}
                accountId={accountId}
              />
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default RecentTransactions;

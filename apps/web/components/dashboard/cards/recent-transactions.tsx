"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";
import { getAllTransactions } from "@/lib/api/transactions";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorText } from "@/components/ui/error-text";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import Link from "next/link";
function RecentTransactions() {
  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["recent-transactions"],
    queryFn: async () => getAllTransactions(),
    enabled: isInitialized && !!accessToken,
  });

  const chartData = data?.slice(0, 7);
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
          {chartData?.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle className="text-lg">
                  No Transactions on this account yet
                </EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            chartData?.map((transaction) => (
              <div
                className="flex justify-between items-center py-3"
                key={transaction.id}
              >
                <div>
                  <p className="font-medium text-lg">
                    {transaction.description ??
                      transaction.category ??
                      "Transaction"}
                  </p>
                  <p>{new Date(transaction.createdAt).toLocaleDateString()}</p>
                </div>
                <p
                  className={
                    transaction.transactionType === "INCOME"
                      ? "text-green-400"
                      : "text-red-400"
                  }
                >
                  {transaction.transactionType === "INCOME" ? "+" : "-"}$
                  {transaction.amount}
                </p>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default RecentTransactions;

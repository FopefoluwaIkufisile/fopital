"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { getAccountTransactions } from "@/lib/api/transactions";
import { ErrorText } from "@/components/ui/error-text";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

function AccountRecentTransactionsCard({ id }: { id: string }) {
  const { accessToken, isInitialized } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ["account-recent-transactions-card", id],
    queryFn: async () => {
      const result = await getAccountTransactions(id);
      console.log("transactions result:", result);
      return result;
    },
    enabled: isInitialized && !!accessToken,
  });
  return (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardHeader className="flex justify-between items-center">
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
          ) : !data || data?.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle className="text-lg">
                  No Transactions on this account yet
                </EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            data
              .sort(
                (a, b) =>
                  new Date(b.createdAt).getTime() -
                  new Date(a.createdAt).getTime(),
              )

              .slice(0, 7)
              .map((transaction) => (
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
                    <p>
                      {new Date(transaction.createdAt).toLocaleString("en-CA", {
                        month: "long",
                        weekday: "long",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "numeric",
                        hour12: true,
                      })}
                    </p>
                  </div>
                  <p
                    className={
                      transaction.transactionType === "INCOME"
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  >
                    {transaction.transactionType === "INCOME" ? "+" : "-"}$
                    {Number(transaction.amount).toLocaleString("en-CA", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
              ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default AccountRecentTransactionsCard;

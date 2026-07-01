"use client";

import { getIncomeAndExpenses } from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorText } from "@/components/ui/error-text";

export default function TotalExpense({ accountId }: { accountId?: string }) {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["total-expense", accountId],
    queryFn: () =>
      getIncomeAndExpenses(currentMonth.toString(), currentYear.toString(), {
        accountId,
      }),
    enabled: isInitialized && !!accessToken,
  });

  return isLoading ? (
    <Card className="w-full bg-card/30 border-border/50 backdrop-blur-xs">
      <CardHeader className="p-3 pb-0">
        <Skeleton className="h-4 w-1/3" />
      </CardHeader>
      <CardContent className="p-3 pt-1">
        <Skeleton className="h-7 w-2/3" />
      </CardContent>
    </Card>
  ) : (
    <Card className="w-full bg-card/30 border-border/50 backdrop-blur-xs shadow-xs">
      <CardHeader className="p-3 pb-2">
        <CardTitle className="text-sm font-semibold tracking-tight text-muted-foreground">
          {accountId ? "Account" : "Total"} Expense
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-1">
        {error ? (
          <ErrorText error={error.message} className="text-xs" />
        ) : (
          <p className="text-xl font-bold tracking-tight font-sans text-red-500">
            ${Number(data?.expenseSum._sum.amount).toFixed(2) ?? 0}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

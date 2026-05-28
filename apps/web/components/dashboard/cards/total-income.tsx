"use client";

import { getAllIncomeAndExpenses, getNetWorth } from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorText } from "@/components/ui/error-text";

export default function TotalIncome() {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["total-income"],
    queryFn: async () =>
      getAllIncomeAndExpenses(currentMonth.toString(), currentYear.toString()),
    enabled: isInitialized && !!accessToken,
  });

  return isLoading ? (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardHeader>
        <Skeleton className="h-6 w-2/3" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-10 w-full" />
      </CardContent>
    </Card>
  ) : (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardHeader>
        <CardTitle>Total Income</CardTitle>
      </CardHeader>
      <CardContent>
        {error ? (
          <ErrorText error={error.message} />
        ) : (
          <p className="text-2xl font-bold">${data?.incomeSum._sum.amount ?? 0}</p>
        )}
      </CardContent>
    </Card>
  );
}

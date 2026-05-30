"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAccountIncomeAndExpenses } from "@/lib/api/analytics";

function AccountExpenseCard({ id }: { id: string }) {
  const { accessToken, isInitialized } = useAuth();
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const { data, isLoading, error } = useQuery({
    queryKey: ["account-income-expense", id],
    queryFn: async () =>
      getAccountIncomeAndExpenses(
        currentMonth.toString(),
        currentYear.toString(),
        id,
      ),
    enabled: isInitialized && !!accessToken,
  });
  return (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardHeader className="flex justify-between items-center">
        <CardTitle>Account Expense</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xl">${data?.expenseSum._sum.amount ?? 0}</p>
      </CardContent>
    </Card>
  );
}

export default AccountExpenseCard;

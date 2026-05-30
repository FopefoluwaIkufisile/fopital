"use client";

import { useAuth } from "@/context/auth-context";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorText } from "@/components/ui/error-text";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import BudgetProgressRow from "../utilities/budget-progress-row";
import { getAllSavingsGoals } from "@/lib/api/savings-goals";
import SavingsGoalsOverviewRow from "../utilities/savings-goals-overview-row";

export const SavingsGoalsOverview = () => {
  const { accessToken, isInitialized } = useAuth();
  const { data, error, isLoading } = useQuery({
    queryKey: ["savings-goals"],
    queryFn: async () => getAllSavingsGoals(),
    enabled: isInitialized && !!accessToken,
  });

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
        <CardTitle>Savings Goals Overview</CardTitle>
      </CardHeader>
      <CardContent>
        {error ? (
          <ErrorText error={error.message} />
        ) : data?.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle className="text-lg">
                No Savings Goals on this account yet
              </EmptyTitle>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="space-y-4">
            {data?.map((savingsGoal, id) => (
              <SavingsGoalsOverviewRow savingsGoal={savingsGoal} key={id} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

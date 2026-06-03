import { useSearchParams } from "next/navigation";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Accounts } from "./filters/account";
import IncomeAndExpenses from "./income-and-expenses";
import SpendingByCategory from "../charts/spending-by-category";
import MonthlySpending from "../charts/monthly-spending";

function Analytics() {
  const searchParams = useSearchParams();
  const accountId = searchParams.get("accountId") ?? undefined;
  return (
    <div className="flex flex-col gap-3">
      <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white ">
        <CardHeader className="space-y-5">
          <CardTitle>Analytics</CardTitle>
        </CardHeader>
        <CardContent className="justify-items-end">
          <Accounts />
        </CardContent>
      </Card>

      <IncomeAndExpenses accountId={accountId} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SpendingByCategory accountId={accountId} />
        <MonthlySpending accountId={accountId} />
      </div>
    </div>
  );
}

export default Analytics;

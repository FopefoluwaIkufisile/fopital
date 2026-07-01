"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { getPastMonthsIncomeAndExpense } from "@/lib/api/analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  CartesianGrid,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Skeleton } from "../ui/skeleton";
import { BarChartCustomTooltip } from "../shared/custom-tooltip";
import { useState } from "react";
import { ChartEmptyState } from "../ui/empty-chart";

export function IncomeAndExpenses({
  accountId,
  showYearFilter = false,
}: {
  accountId?: string;
  showYearFilter?: boolean;
}) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) =>
    (currentYear - i).toString(),
  );

  const [selectedYear, setSelectedYear] = useState("default");
  const { isInitialized, accessToken } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["pastMonthIncomeAndExpense", accountId, selectedYear],
    queryFn: () =>
      getPastMonthsIncomeAndExpense({
        accountId,
        year: selectedYear === "default" ? undefined : selectedYear,
      }),
    enabled: isInitialized && !!accessToken,
  });

  const chartData =
    data?.map((item) => ({
      name: `${item.month}/${item.year}`,
      income: item.income,
      expense: item.expense,
    })) ?? [];

  return isLoading ? (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardContent>
        <Skeleton className="h-50 w-full" />
      </CardContent>
    </Card>
  ) : (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-center">Income vs Expense</CardTitle>
        {showYearFilter && (
          <Select onValueChange={setSelectedYear} value={selectedYear}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Default (Past six months)</SelectItem>
              {years.map((y) => (
                <SelectItem key={y} value={y}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </CardHeader>
      <CardContent className="w-full h-75 flex justify-center items-center">
        {error ? (
          <ChartEmptyState title="Failed to Load Bar Chart" />
        ) : chartData.length === 0 ? (
          <ChartEmptyState
            title="Not enough data to view Chart"
            minRecordsRequired={1}
            currentRecordsCount={0}
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              className="cursor-pointer"
              barCategoryGap="25%"
              barGap={6}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1A1A1A"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                tick={{ fill: "#9CA3AF" }}
                axisLine={{ stroke: "#1A1A1A" }}
                tickLine={false}
                dy={10}
              />
              <YAxis
                tick={{ fill: "#9CA3AF" }}
                width={80}
                axisLine={{ stroke: "#1A1A1A" }}
                tickLine={false}
                tickFormatter={(val) => `$${val}`}
              />

              <Tooltip
                cursor={{ fill: "transparent" }}
                content={<BarChartCustomTooltip />}
              />

              <Bar
                dataKey="income"
                fill="#22c55e"
                radius={[4, 4, 0, 0]}
                style={{ transition: "all 0.2s ease-in-out" }}
                activeBar={{
                  fill: "#22c55e",
                  opacity: 0.8,
                }}
                name="Income"
              />
              <Bar
                dataKey="expense"
                fill="#8B1515"
                radius={[4, 4, 0, 0]}
                style={{ transition: "all 0.2s ease-in-out" }}
                activeBar={{
                  fill: "#8B1515",
                  opacity: 0.8,
                }}
                name="Expense"
              />
              <Legend
                verticalAlign="bottom"
                height={40}
                iconType="circle"
                iconSize={8}
                wrapperStyle={{
                  fontSize: "12px",
                  color: "#9CA3AF",
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default IncomeAndExpenses;

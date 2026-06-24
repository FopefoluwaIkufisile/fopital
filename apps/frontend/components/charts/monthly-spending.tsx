"use client";

import {
  getAccountMonthlySpending,
  getAllMonthlySpending,
} from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useAuth } from "@/context/auth-context";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorText } from "@/components/ui/error-text";
import { LineChartCustomTooltip } from "../shared/custom-tooltip";

function MonthlySpending({ accountId }: { accountId?: string }) {
  const { accessToken, isInitialized } = useAuth();
  const queryFn = accountId
    ? () => getAccountMonthlySpending(accountId)
    : () => getAllMonthlySpending();
  const { data, isLoading, error } = useQuery({
    queryKey: accountId
      ? ["monthly-spending", accountId]
      : ["monthly-spending"],
    queryFn,
    enabled: isInitialized && !!accessToken,
  });

  const chartData =
    data?.map((item) => ({
      name: `${item.month}/${item.year}`,
      value: parseFloat(item.expenses.toString()),
    })) ?? [];
  return isLoading ? (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardContent>
        <Skeleton className="h-50 w-full" />
      </CardContent>
    </Card>
  ) : (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white flex items-center">
      <CardHeader className="w-full">
        <CardTitle className="text-center ">Monthly Spending</CardTitle>
      </CardHeader>
      <CardContent className="w-full h-125 ">
        {error ? (
          <ErrorText error="Failed to Load Line Chart" />
        ) : data === null ||
          data?.length === 0 ||
          !data?.some((item) => parseFloat(item.expenses.toString()) > 0) ? (
          <ErrorText error="Not enough data to view Chart" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              className="cursor-pointer"
              style={{ cursor: "pointer" }}
            >
              <XAxis
                dataKey="name"
                tick={{ fill: "#9CA3AF" }}
                axisLine={{ stroke: "#1A1A1A" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#9CA3AF" }}
                axisLine={{ stroke: "#1A1A1A" }}
                tickLine={false}
              />
              <Tooltip cursor={false} content={<LineChartCustomTooltip />} />
              <Line
                dataKey="value"
                stroke="#8B1515"
                type="monotone"
                activeDot={{
                  r: 6,
                  fill: "#8B1515",
                  stroke: "#111111",
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default MonthlySpending;

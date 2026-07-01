"use client";

import { getMonthlySpending } from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useAuth } from "@/context/auth-context";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChartCustomTooltip } from "../shared/custom-tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useState } from "react";
import { ChartEmptyState } from "../ui/empty-chart";

function MonthlySpending({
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
  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["monthly-spending", accountId, selectedYear],
    queryFn: () =>
      getMonthlySpending({
        accountId,
        year: selectedYear === "all" ? undefined : selectedYear,
      }),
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
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-center">Monthly Spending</CardTitle>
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
      <CardContent className="w-full h-125 flex justify-center items-center relative">
        {error ? (
          <ChartEmptyState title="Failed to Load Line Chart" />
        ) : data === null ||
          data?.length === 0 ||
          !data?.some((item) => parseFloat(item.expenses.toString()) > 0) ? (
          <ChartEmptyState
            title="Not enough data to view Chart"
            minRecordsRequired={1}
            currentRecordsCount={0}
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              className="cursor-pointer"
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="spendingGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#8B1515" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8B1515" stopOpacity={0} />
                </linearGradient>
              </defs>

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
                axisLine={{ stroke: "#1A1A1A" }}
                tickLine={false}
                tickFormatter={(val) => `$${val}`}
                width={70}
              />
              <Tooltip cursor={false} content={<LineChartCustomTooltip />} />

              <Area
                type="monotone"
                dataKey="value"
                stroke="#8B1515"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#spendingGradient)"
                dot={true}
                activeDot={{
                  r: 5,
                  fill: "#8B1515",
                  stroke: "#111111",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default MonthlySpending;

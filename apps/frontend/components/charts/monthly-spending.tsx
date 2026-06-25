"use client";

import { getMonthlySpending } from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart, // Changed from LineChart to AreaChart for the premium gradient feel
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useAuth } from "@/context/auth-context";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorText } from "@/components/ui/error-text";
import { LineChartCustomTooltip } from "../shared/custom-tooltip";

function MonthlySpending({ accountId }: { accountId?: string }) {
  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["monthly-spending", accountId],
    queryFn: () => getMonthlySpending({ accountId }),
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
      <CardHeader className="w-full">
        <CardTitle className="text-center">Monthly Spending</CardTitle>
      </CardHeader>
      <CardContent className="w-full h-125 flex justify-center items-center">
        {error ? (
          <ErrorText error="Failed to Load Line Chart" />
        ) : data === null ||
          data?.length === 0 ||
          !data?.some((item) => parseFloat(item.expenses.toString()) > 0) ? (
          <ErrorText error="Not enough data to view Chart" />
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

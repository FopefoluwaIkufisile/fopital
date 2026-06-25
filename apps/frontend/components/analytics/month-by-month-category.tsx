import { useAuth } from "@/context/auth-context";
import { getMonthOverMonthCategoryComparison } from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Bar,
  Legend,
  BarChart,
  Tooltip,
  Cell,
} from "recharts";
import { BarChartCustomTooltip } from "../shared/custom-tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { ErrorText } from "../ui/error-text";
import { Skeleton } from "../ui/skeleton";
import { COLORS } from "../charts/spending-by-category";

function MonthByMonthCategory({ accountId }: { accountId?: string }) {
  const { isInitialized, accessToken } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["monthByMonthCategory", accountId],
    queryFn: () => getMonthOverMonthCategoryComparison({ accountId }),
    enabled: isInitialized && !!accessToken,
  });

  const chartData = data?.map((item) => {
    return {
      name: `${item.category}`,
      thisMonth: item.thisMonth,
      lastMonth: item.lastMonth,
      change: item.change,
    };
  });
  return isLoading ? (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardContent>
        <Skeleton className="h-50 w-full" />
      </CardContent>
    </Card>
  ) : (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardHeader>
        <CardTitle>Month Over Month Category Spending</CardTitle>
      </CardHeader>
      <CardContent>
        {error ? (
          <ErrorText error="Failed to Load Line Chart" />
        ) : chartData === null || chartData?.length === 0 ? (
          <ErrorText error="Not enough data to view Chart" />
        ) : (
          <ResponsiveContainer
            width="100%"
            height={Math.max((chartData?.length ?? 0) * 70, 300)}
          >
            <BarChart
              data={chartData}
              layout="vertical"
              barCategoryGap="25%"
              barGap={4}
              barSize={25}
              className="cursor-pointer"
            >
              <XAxis
                type="number"
                tick={{ fill: "#9CA3AF" }}
                axisLine={{ stroke: "#1A1A1A" }}
                tickLine={false}
                tickFormatter={(value) => `$${value}`}
              />
              <YAxis
                type="category"
                dataKey={"name"}
                width={100}
                tick={{ fill: "#9CA3AF" }}
                axisLine={{ stroke: "#1A1A1A" }}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(255, 255, 255, 0.03)" }}
                content={<BarChartCustomTooltip />}
              />
              <Bar
                name="Last Month"
                dataKey="lastMonth"
                fill="#374151" // Smooth Muted Gray/Slate
                radius={[0, 4, 4, 0]}
                style={{ transition: "all 0.2s ease-in-out" }}
                activeBar={{
                  opacity: 0.8,
                }}
              />
              <Bar
                name="This Month"
                dataKey="thisMonth"
                fill="#8B1515" // Crimson Accent
                radius={[0, 4, 4, 0]}
                style={{ transition: "all 0.2s ease-in-out" }}
                activeBar={{
                  opacity: 0.8,
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                wrapperStyle={{ paddingTop: "20px" }}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default MonthByMonthCategory;

"use client";

import { getSpendingByCategory } from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  Legend,
  Sector,
  ResponsiveContainer,
} from "recharts";
import { useAuth } from "@/context/auth-context";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorText } from "@/components/ui/error-text";
import {
  SliceShapeProps,
  PieChartCustomTooltip,
} from "../shared/custom-tooltip";

export const COLORS = [
  "#3B82F6", // blue
  "#10B981", // emerald
  "#F59E0B", // amber
  "#EF4444", // red
  "#8B5CF6", // violet
  "#06B6D4", // cyan
];

function SpendingByCategory({ accountId }: { accountId?: string }) {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["spending-by-category", accountId, currentMonth, currentYear],
    queryFn: () =>
      getSpendingByCategory(currentMonth.toString(), currentYear.toString(), {
        accountId,
      }),
    enabled: isInitialized && !!accessToken,
  });

  const chartData =
    data?.map((item) => ({
      name: item.category ?? "Unknown",
      value: parseFloat(item._sum.amount),
    })) ?? [];

  const renderSliceShape = (props: SliceShapeProps) => {
    const { isActive, outerRadius, ...rest } = props;

    return (
      <Sector
        {...rest}
        style={{
          transition: "all 0.3s ease-in-out",
          outline: "none",
        }}
        outerRadius={isActive ? outerRadius + 8 : outerRadius}
      />
    );
  };
  return isLoading ? (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardContent>
        <Skeleton className="h-50 w-full" />
      </CardContent>
    </Card>
  ) : (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white flex items-center">
      <CardHeader className="w-full">
        <CardTitle className="text-center ">
          This months Spending by Category
        </CardTitle>
      </CardHeader>
      <CardContent className="w-full h-125 flex justify-center items-center">
        {error ? (
          <ErrorText error="Failed to Load Pie Chart" />
        ) : data === null || data?.length === 0 ? (
          <ErrorText error="Not enough data to view Chart" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart className="cursor-pointer" >
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={180}
                isAnimationActive={true}
                style={{ cursor: "pointer" }}
                shape={renderSliceShape as any}
              >
                {data?.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip cursor={false} content={<PieChartCustomTooltip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default SpendingByCategory;

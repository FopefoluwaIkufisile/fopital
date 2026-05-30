"use client";

import { getAccountSpendingByCategory } from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Tooltip, Cell, Legend } from "recharts";
import { useAuth } from "@/context/auth-context";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorText } from "@/components/ui/error-text";

const COLORS = [
  "#3B82F6", // blue
  "#10B981", // emerald
  "#F59E0B", // amber
  "#EF4444", // red
  "#8B5CF6", // violet
  "#06B6D4", // cyan
];

function AccountSpendingByCategoryCard({ id }: { id: string }) {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["account-spending-by-category"],
    queryFn: async () =>
      getAccountSpendingByCategory(
        currentMonth.toString(),
        currentYear.toString(),
        id,
      ),
    enabled: isInitialized && !!accessToken,
  });

  const chartData =
    data?.map((item) => ({
      name: item.category ?? "Unknown",
      value: parseFloat(item._sum.amount),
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
        <CardTitle className="text-center ">Spending by Category</CardTitle>
      </CardHeader>
      <CardContent>
        {error ? (
          <ErrorText error="Failed to Load Pie Chart" />
        ) : data === null || data?.length === 0 ? (
          <ErrorText error="Not enough data to view Chart" />
        ) : (
          <PieChart width={500} height={500} className="cursor-pointer">
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={180}
              isAnimationActive={true}
              activeShape={false}
              style={{ cursor: "pointer" }}
            >
              {data?.map((entry, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        )}
      </CardContent>
    </Card>
  );
}

export default AccountSpendingByCategoryCard;

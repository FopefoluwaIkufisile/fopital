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
import {
  SliceShapeProps,
  PieChartCustomTooltip,
} from "../shared/custom-tooltip";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { ChartEmptyState } from "../ui/empty-chart";

export const COLORS = [
  "#3B82F6", // blue
  "#10B981", // emerald
  "#F59E0B", // amber
  "#EF4444", // red
  "#8B5CF6", // violet
  "#06B6D4", // cyan
];

const months = [
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

function SpendingByCategory({
  accountId,
  showYearAndMonthFilter = false,
}: {
  accountId?: string;
  showYearAndMonthFilter?: boolean;
}) {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const years = Array.from({ length: 5 }, (_, i) =>
    (currentYear - i).toString(),
  );
  const [selectedYear, setSelectedYear] = useState("default");
  const [selectedMonth, setSelectedMonth] = useState("default");
  const { accessToken, isInitialized } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["spending-by-category", accountId, selectedMonth, selectedYear],
    queryFn: () =>
      getSpendingByCategory(
        selectedMonth === "default" ? currentMonth.toString() : selectedMonth,
        selectedYear === "default" ? currentYear.toString() : selectedYear,
        { accountId },
      ),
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
        outerRadius={isActive ? outerRadius + 6 : outerRadius}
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
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-center">
          This Month's Spending by Category
        </CardTitle>
        {showYearAndMonthFilter && (
          <div className="space-y-4">
            <Select onValueChange={setSelectedYear} value={selectedYear}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default (current Year)</SelectItem>
                {years.map((y) => (
                  <SelectItem key={y} value={y}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select onValueChange={setSelectedMonth} value={selectedMonth}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default (current Month)</SelectItem>
                {months.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </CardHeader>
      <CardContent className="w-full h-125 flex justify-center items-center">
        {error ? (
          <ChartEmptyState title="Failed to Load Pie Chart" />
        ) : chartData.length === 0 ? (
          <ChartEmptyState
            title="Not enough data to view Chart"
            minRecordsRequired={1}
            currentRecordsCount={0}
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart className="cursor-pointer">
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={85}
                outerRadius={120}
                paddingAngle={3}
                isAnimationActive={true}
                style={{ cursor: "pointer" }}
                shape={renderSliceShape as any}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                    stroke="#111111"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip cursor={false} content={<PieChartCustomTooltip />} />
              <Legend
                height={40}
                iconType="circle"
                iconSize={8}
                wrapperStyle={{
                  fontSize: "12px",
                  color: "#9CA3AF",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default SpendingByCategory;

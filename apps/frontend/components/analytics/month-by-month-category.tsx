import { useAuth } from "@/context/auth-context";
import { getMonthOverMonthCategoryComparison } from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Bar,
  Legend,
  BarChart,
  Tooltip,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { BarChartCustomTooltip } from "../shared/custom-tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import { ChartEmptyState } from "../ui/empty-chart";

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
function MonthByMonthCategory({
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
  const { isInitialized, accessToken } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["monthByMonthCategory", accountId, selectedMonth, selectedYear],
    queryFn: () =>
      getMonthOverMonthCategoryComparison({
        accountId,
        month: selectedMonth === "default" ? undefined : selectedMonth,
        year: selectedYear === "default" ? undefined : selectedYear,
      }),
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
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Month Over Month Category Spending</CardTitle>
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
      <CardContent>
        {error ? (
         <ChartEmptyState title="Failed to Load Line Chart" />
        ) : chartData === null || chartData?.length === 0 ? (
          <ChartEmptyState
            title="Not enough data to view Chart"
            minRecordsRequired={1}
            currentRecordsCount={0}
          />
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

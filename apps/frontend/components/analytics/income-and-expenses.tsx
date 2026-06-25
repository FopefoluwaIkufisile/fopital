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
} from "recharts";
import { ErrorText } from "@/components/ui/error-text";
import { Skeleton } from "../ui/skeleton";
import { BarChartCustomTooltip } from "../shared/custom-tooltip";

export function IncomeAndExpenses({ accountId }: { accountId?: string }) {
  const { isInitialized, accessToken } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["pastMonthIncomeAndExpense", accountId],
    queryFn: () => getPastMonthsIncomeAndExpense({ accountId }),
    enabled: isInitialized && !!accessToken,
  });

  const chartData = data?.map((item) => {
    return {
      name: `${item.month}/${item.year}`,
      income: item.income,
      expense: item.expense,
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
        <CardTitle>Income vs Expense</CardTitle>
      </CardHeader>
      <CardContent>
        {error ? (
          <ErrorText error="Failed to Load Line Chart" />
        ) : chartData === null || chartData?.length === 0 ? (
          <ErrorText error="Not enough data to view Chart" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                cursor={{ fill: "transparent" }}
                content={<BarChartCustomTooltip />}
              />
              <Bar
                dataKey="income"
                fill="#22c55e"
                barSize={30}
                radius={[4, 4, 0, 0]}
                style={{ transition: "all 0.2s ease-in-out" }}
                activeBar={{
                  fill: "#22c55e",
                  opacity: 0.8,
                }}
                name={"Income"}
              />
              <Bar
                dataKey="expense"
                fill="#8B1515"
                barSize={30}
                radius={[4, 4, 0, 0]}
                style={{ transition: "all 0.2s ease-in-out" }}
                activeBar={{
                  fill: "#8B1515",
                  opacity: 0.8,
                }}
                  name={"Expense"}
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

export default IncomeAndExpenses;

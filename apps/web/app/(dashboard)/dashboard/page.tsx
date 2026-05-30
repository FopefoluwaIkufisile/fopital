import NetWorth from "@/components/dashboard/cards/net-worth";
import RecentTransactions from "@/components/dashboard/cards/recent-transactions";
import TotalExpense from "@/components/dashboard/cards/total-expense";
import TotalIncome from "@/components/dashboard/cards/total-income";
import { BudgetProgress } from "@/components/dashboard/charts/budget-progress";
import MonthlySpending from "@/components/dashboard/charts/monthly-spending";
import { SavingsGoalsOverview } from "@/components/dashboard/charts/savings-goals-overview";
import SpendingByCategory from "@/components/dashboard/charts/spending-by-category";
import { Greeting } from "@/components/dashboard/utilities/greeting";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-4 ">
      <Greeting />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <NetWorth />
        <TotalIncome />
        <TotalExpense />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SpendingByCategory />
        <MonthlySpending />
      </div>
      <div>
        <RecentTransactions />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BudgetProgress />
        <SavingsGoalsOverview />
      </div>
    </div>
  );
}

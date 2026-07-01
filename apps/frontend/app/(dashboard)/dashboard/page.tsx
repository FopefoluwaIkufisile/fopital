import NetWorth from "@/components/dashboard/cards/net-worth";
import RecentTransactions from "@/components/cards/recent-transactions";
import TotalExpense from "@/components/cards/total-expense";
import TotalIncome from "@/components/cards/total-income";
import { BudgetProgress } from "@/components/dashboard/charts/budget-progress";
import MonthlySpending from "@/components/charts/monthly-spending";
import { SavingsGoalsOverview } from "@/components/dashboard/charts/savings-goals-overview";
import SpendingByCategory from "@/components/charts/spending-by-category";
import { Greeting } from "@/components/dashboard/utilities/greeting";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-4 p-4 max-w-7xl mx-auto w-full text-foreground">
      <Greeting />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <NetWorth />
        <TotalIncome />
        <TotalExpense />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <SpendingByCategory />
        <MonthlySpending />
      </div>
      <div>
        <RecentTransactions />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <BudgetProgress />
        <SavingsGoalsOverview />
      </div>
    </div>
  );
}

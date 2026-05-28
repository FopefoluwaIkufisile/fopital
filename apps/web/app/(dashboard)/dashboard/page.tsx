import NetWorth from "@/components/dashboard/cards/net-worth";
import TotalExpense from "@/components/dashboard/cards/total-expense";
import TotalIncome from "@/components/dashboard/cards/total-income";

export default function DashboardPage() {
  return (
    <div className="border-2 border-red-500">
      <div className="flex border-2 border-blue-500 gap-2">
        <NetWorth />
        <TotalIncome />
        <TotalExpense />
      </div>
      <p>Dashboard</p>
    </div>
  );
}

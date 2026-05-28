import NetWorth from "@/components/dashboard/cards/net-worth";
import TotalExpense from "@/components/dashboard/cards/total-expense";
import TotalIncome from "@/components/dashboard/cards/total-income";

export default function DashboardPage() {
  return (
    <div className="">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <NetWorth />
        <TotalIncome />
        <TotalExpense />
      </div>
      <p>Dashboard</p>
    </div>
  );
}

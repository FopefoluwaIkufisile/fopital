import AccountDetailsCard from "@/components/accounts/utilities/account-details-card";

import MonthlySpending from "@/components/charts/monthly-spending";
import SpendingByCategory from "@/components/charts/spending-by-category";
import TotalExpense from "@/components/cards/total-expense";
import TotalIncome from "@/components/cards/total-income";
import RecentTransactions from "@/components/cards/recent-transactions";

async function AccountDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="flex flex-col gap-3">
      <AccountDetailsCard id={id} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TotalIncome accountId={id} />
        <TotalExpense accountId={id} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SpendingByCategory accountId={id} />
        <MonthlySpending accountId={id} />
      </div>
      <RecentTransactions accountId={id} />
    </div>
  );
}

export default AccountDetails;

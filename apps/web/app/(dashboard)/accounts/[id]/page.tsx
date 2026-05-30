import AccountMonthlySpendingCard from "@/components/accounts/charts/account-monthly-spending-card";
import AccountSpendingByCategoryCard from "@/components/accounts/charts/account-spending-by-category-card";
import AccountDetailsCard from "@/components/accounts/utilities/account-details-card";
import AccountExpenseCard from "@/components/accounts/utilities/account-expense-card";
import AccountIncomeCard from "@/components/accounts/utilities/account-income-card";
import AccountRecentTransactionsCard from "@/components/accounts/utilities/account-recent-transactions-card";

async function AccountDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="flex flex-col gap-3">
      <AccountDetailsCard id={id} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AccountIncomeCard id={id} />
        <AccountExpenseCard id={id} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AccountSpendingByCategoryCard id={id} />
        <AccountMonthlySpendingCard id={id} />
      </div>
      <AccountRecentTransactionsCard id={id} />
    </div>
  );
}

export default AccountDetails;
